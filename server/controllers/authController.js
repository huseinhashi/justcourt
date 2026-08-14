import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";
import { User } from "../models/index.js";
import { logAction } from "../utils/audit.js";

const generateToken = (user) =>
  jwt.sign(
    {
      id: user.id,
      role: user.role,
      court_id: user.court_id,
      station_id: user.station_id,
      full_name: user.full_name,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

const publicUser = (user) => ({
  id: user.id,
  full_name: user.full_name,
  email: user.email,
  role: user.role,
  court_id: user.court_id,
  station_id: user.station_id,
  firm_name: user.firm_name,
  bar_number: user.bar_number,
  approval_status: user.approval_status,
  is_active: user.is_active !== false,
});

// One login for every role - the token payload carries the role,
// so there's nothing role-specific to branch on here.
export const login = async (req, res) => {
  const { email, password } = req.validatedData;

  const user = await User.findOne({ where: { email } });
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  if (!user.is_active) {
    return res.status(403).json({
      success: false,
      message: "This account has been deactivated. Contact an administrator.",
    });
  }

  res.json({
    success: true,
    message: "Login successful",
    data: { token: generateToken(user), user: publicUser(user) },
  });
};

export const registerCitizen = async (req, res) => {
  const existing = await User.findOne({ where: { email: req.validatedData.email } });
  if (existing) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }

  const user = await User.create({ ...req.validatedData, role: "citizen" });
  await logAction(user.id, "Registered as citizen", user.email);

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: { token: generateToken(user), user: publicUser(user) },
  });
};

// Lawyers can log in right away, same as a citizen - they just see a
// "pending approval" notice on the frontend until Super Admin approves
// them (checked fresh from the DB wherever it actually matters, since
// the JWT itself never carries approval_status).
export const registerLawyer = async (req, res) => {
  const existing = await User.findOne({ where: { email: req.validatedData.email } });
  if (existing) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }

  const verification_files = (req.files || []).map(
    (f) => `uploads/lawyer-verification/${f.filename}`
  );

  const user = await User.create({
    ...req.validatedData,
    role: "lawyer",
    approval_status: "pending",
    verification_files,
  });
  await logAction(user.id, "Registered as lawyer (pending approval)", user.email);

  res.status(201).json({
    success: true,
    message: "Registration submitted. You can log in now, and you'll be notified once approved.",
    data: { token: generateToken(user), user: publicUser(user) },
  });
};
