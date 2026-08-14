import {
  Appointment,
  User,
  Court,
  CourtService,
  Payment,
  sequelize,
} from "../models/index.js";
import { notify } from "../utils/notify.js";
import { logAction } from "../utils/audit.js";
import { assertServiceSlot } from "../utils/slots.js";
import { waafiPurchase } from "../utils/waafi.js";

const requesterInclude = {
  model: User,
  as: "requester",
  attributes: ["id", "full_name", "email", "phone", "role"],
};

const courtInclude = { model: Court, attributes: ["id", "name", "location"] };
const serviceInclude = { model: CourtService };
const paymentInclude = { model: Payment };

export const checkout = async (req, res) => {
  const { court_id, service_id, date, time, notes, phone } = req.validatedData;

  const service = await CourtService.findOne({
    where: { id: service_id, court_id, is_active: true },
  });
  if (!service) {
    return res.status(404).json({ success: false, message: "Service not found at this court" });
  }

  const amount = Number(service.price);
  if (!(amount > 0)) {
    return res.status(400).json({ success: false, message: "Service has no price" });
  }

  try {
    await assertServiceSlot({
      courtId: court_id,
      date,
      time,
      durationMin: service.duration_min,
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  const payPhone = phone || req.user.phone;
  const reference = `COURT-${req.user.id}-${Date.now()}`;
  const pay = await waafiPurchase(payPhone, amount, reference, service.name);
  if (!pay.ok) {
    await Payment.create({
      user_id: req.user.id,
      amount,
      method: "waafi",
      status: "failed",
      phone: payPhone,
      reference,
      notes: pay.message,
    });
    return res.status(400).json({ success: false, message: pay.message });
  }

  const t = await sequelize.transaction();
  try {
    await assertServiceSlot({
      courtId: court_id,
      date,
      time,
      durationMin: service.duration_min,
    });

    const payment = await Payment.create(
      {
        user_id: req.user.id,
        amount,
        method: "waafi",
        status: "completed",
        phone: payPhone,
        gateway_txn_id: pay.transaction_id || null,
        reference,
        notes: pay.forced ? pay.message : null,
      },
      { transaction: t }
    );

    const appointment = await Appointment.create(
      {
        requested_by: req.user.id,
        court_id,
        service_id: service.id,
        payment_id: payment.id,
        type: service.name,
        notes: notes || null,
        date,
        time: String(time).slice(0, 5),
        duration_min: service.duration_min,
        status: "paid",
      },
      { transaction: t }
    );

    await t.commit();

    const staff = await User.findAll({
      where: { court_id, role: "court_staff", is_active: true },
    });
    await Promise.all(
      staff.map((s) =>
        notify(s.id, `Paid service booked: ${service.name} on ${date} ${time}.`, "appointment")
      )
    );
    await logAction(req.user.id, "Paid for court service", service.name);

    res.status(201).json({
      success: true,
      message: "Service booked and paid",
      data: appointment,
    });
  } catch (err) {
    await t.rollback();
    return res.status(400).json({ success: false, message: err.message || "Booking failed after payment" });
  }
};

export const listMine = async (req, res) => {
  const appointments = await Appointment.findAll({
    where: { requested_by: req.user.id },
    include: [courtInclude, serviceInclude, paymentInclude],
    order: [["createdAt", "DESC"]],
  });
  res.json({ success: true, data: appointments });
};

export const listForCourt = async (req, res) => {
  const appointments = await Appointment.findAll({
    where: { court_id: req.user.court_id },
    include: [courtInclude, requesterInclude, serviceInclude, paymentInclude],
    order: [["date", "DESC"], ["time", "ASC"]],
  });
  res.json({ success: true, data: appointments });
};

export const getOne = async (req, res) => {
  const appointment = await Appointment.findOne({
    where: { id: req.params.id, court_id: req.user.court_id },
    include: [courtInclude, requesterInclude, serviceInclude, paymentInclude],
  });
  if (!appointment) {
    return res.status(404).json({ success: false, message: "Request not found" });
  }
  res.json({ success: true, data: appointment });
};

export const complete = async (req, res) => {
  const appointment = await Appointment.findOne({
    where: { id: req.params.id, court_id: req.user.court_id, status: "paid" },
  });
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Request not found or not paid",
    });
  }

  await appointment.update({ status: "completed" });
  await notify(
    appointment.requested_by,
    `Your service request (${appointment.type}) is complete.`,
    "appointment"
  );
  await logAction(req.user.id, "Completed service request", appointment.type);

  res.json({ success: true, message: "Request marked complete", data: appointment });
};
