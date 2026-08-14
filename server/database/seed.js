import {
  User,
  Court,
  PoliceStation,
  Case,
  CaseParty,
  Hearing,
  Notification,
  CourtService,
  CourtWorkingHour,
} from "../models/index.js";

const DEFAULT_SERVICES = [
  { name: "Xaqiijinta Dukumentiga", price: 10, duration_min: 60 },
  { name: "Dhaar (Affidavit)", price: 15, duration_min: 60 },
  { name: "Xaqiijinta Walaalaha", price: 10, duration_min: 60 },
  { name: "Ansixin Sharci", price: 20, duration_min: 60 },
  { name: "Notarization", price: 12, duration_min: 60 },
  { name: "Xaqiijinta Shahaadada Guurka", price: 15, duration_min: 60 },
  { name: "Xaqiijinta Awoodda Qareenka", price: 18, duration_min: 60 },
];

const seedCourtHours = async (courtId) => {
  await CourtWorkingHour.bulkCreate(
    [0, 1, 2, 3, 4, 5, 6].map((d) => ({
      court_id: courtId,
      day_of_week: d,
      start_time: "08:00:00",
      end_time: "16:00:00",
      is_working: d >= 0 && d <= 4,
    }))
  );
};

const seedCourtServices = async (courtId) => {
  await CourtService.bulkCreate(DEFAULT_SERVICES.map((s) => ({ ...s, court_id: courtId })));
};

const seedDatabase = async () => {
  try {
    const existing = await User.count();
    if (existing > 0) {
      console.log("Database already seeded!");
      return;
    }

    // --- Courts ---
    const mogadishuCourt = await Court.create({
      name: "Mogadishu Regional Court",
      location: "Mogadishu, Banaadir",
      type: "Regional Court",
    });
    const kismayoCourt = await Court.create({
      name: "Kismayo District Court",
      location: "Kismayo, Jubaland",
      type: "District Court",
    });

    await seedCourtHours(mogadishuCourt.id);
    await seedCourtHours(kismayoCourt.id);
    await seedCourtServices(mogadishuCourt.id);
    await seedCourtServices(kismayoCourt.id);

    // --- Police Stations ---
    const hodanStation = await PoliceStation.create({
      name: "Hodan Police Station",
      court_id: mogadishuCourt.id,
    });
    await PoliceStation.create({
      name: "Kismayo Central Station",
      court_id: kismayoCourt.id,
    });

    // --- Users, one per role (password is the same for every seeded account) ---
    const DEMO_PASSWORD = "123456";

    const citizen = await User.create({
      full_name: "Faadumo Ali",
      email: "citizen1@gmail.com",
      password: DEMO_PASSWORD,
      phone: "061-555-0101",
      role: "citizen",
    });

    await User.create({
      full_name: "Warsame Nur",
      email: "citizen2@gmail.com",
      password: DEMO_PASSWORD,
      phone: "061-555-0102",
      role: "citizen",
    });

    const lawyer = await User.create({
      full_name: "Amina Yusuf",
      email: "lawyer1@gmail.com",
      password: DEMO_PASSWORD,
      phone: "061-555-0201",
      role: "lawyer",
      firm_name: "Yusuf & Co. Advocates",
      bar_number: "BAR-2201",
      approval_status: "approved",
    });

    // A second lawyer left pending, to demo the approval workflow
    await User.create({
      full_name: "Cabdi Rashiid",
      email: "lawyer2@gmail.com",
      password: DEMO_PASSWORD,
      phone: "061-555-0202",
      role: "lawyer",
      firm_name: "Independent",
      bar_number: "BAR-2450",
      approval_status: "pending",
    });

    await User.create({
      full_name: "Officer Xasan Cabdi",
      email: "police1@gmail.com",
      password: DEMO_PASSWORD,
      phone: "061-555-0301",
      role: "police",
      station_id: hodanStation.id,
      court_id: mogadishuCourt.id,
    });

    const judge = await User.create({
      full_name: "Judge Cabdullahi Nuur",
      email: "judge1@gmail.com",
      password: DEMO_PASSWORD,
      phone: "061-555-0501",
      role: "judge",
      court_id: mogadishuCourt.id,
    });

    await User.create({
      full_name: "Sahra Maxamed",
      email: "staff1@gmail.com",
      password: DEMO_PASSWORD,
      phone: "061-555-0401",
      role: "court_staff",
      court_id: mogadishuCourt.id,
    });

    await User.create({
      full_name: "Faarax Ismail",
      email: "admin1@gmail.com",
      password: DEMO_PASSWORD,
      phone: "061-555-0601",
      role: "court_admin",
      court_id: mogadishuCourt.id,
    });

    await User.create({
      full_name: "Ministry Admin",
      email: "superadmin@gmail.com",
      password: DEMO_PASSWORD,
      phone: "061-555-0001",
      role: "super_admin",
    });

    // --- One sample case, already partway through the lifecycle ---
    const sampleCase = await Case.create({
      case_number: "CASE-100231",
      case_type: "civil",
      title: "Land boundary dispute",
      description:
        "Dispute over a shared boundary wall between two residential plots in Hodan.",
      status: "hearing_scheduled",
      court_id: mogadishuCourt.id,
      judge_id: judge.id,
      filed_by: citizen.id,
      lawyer_id: lawyer.id,
    });

    await CaseParty.create({
      case_id: sampleCase.id,
      role: "plaintiff",
      name: citizen.full_name,
      user_id: citizen.id,
    });
    await CaseParty.create({
      case_id: sampleCase.id,
      role: "defendant",
      name: "Ismail Warsame", // unregistered, name only - by design
      user_id: null,
    });
    await CaseParty.create({
      case_id: sampleCase.id,
      role: "counsel",
      name: lawyer.full_name,
      user_id: lawyer.id,
    });

    const hearingDate = new Date();
    hearingDate.setDate(hearingDate.getDate() + 6);

    await Hearing.create({
      case_id: sampleCase.id,
      date: hearingDate.toISOString().slice(0, 10),
      time: "11:00",
      judge_id: judge.id,
      status: "scheduled",
    });

    await Notification.create({
      user_id: citizen.id,
      message: `Hearing scheduled for your case ${sampleCase.case_number}.`,
      type: "hearing",
      is_read: false,
    });

    console.log("Database seeded successfully!");
    console.log(`All seeded accounts use the password: ${DEMO_PASSWORD}`);
  } catch (error) {
    console.error("Error seeding database:", error);
  }
};

export const ensureBookingDefaults = async () => {
  const courts = await Court.findAll();
  for (const c of courts) {
    const hours = await CourtWorkingHour.count({ where: { court_id: c.id } });
    if (!hours) await seedCourtHours(c.id);
    const services = await CourtService.count({ where: { court_id: c.id } });
    if (!services) await seedCourtServices(c.id);
  }
};

export default seedDatabase;
