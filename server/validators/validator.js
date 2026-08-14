import { z } from "zod";

// ---------- Shared ----------
const passwordSchema = z.string().min(6, "Password must be at least 6 characters");

// Multipart/FormData always sends strings; JSON may send numbers.
// Coerce both. Empty optional fields become undefined (not NaN).
const id = z.coerce.number().int().positive();
const optionalId = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : v),
  id.optional()
);

// ---------- Auth / Users ----------
export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: passwordSchema,
});

export const registerCitizenSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: passwordSchema,
  phone: z.string().optional(),
});

export const registerLawyerSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: passwordSchema,
  phone: z.string().optional(),
  firm_name: z.string().optional(),
  bar_number: z.string().min(2, "Bar number is required"),
});

export const userUpdateSchema = z.object({
  full_name: z.string().min(2).optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
});

// Used by a Court Admin adding staff or a judge to their court
export const staffCreateSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: passwordSchema,
  phone: z.string().optional(),
  role: z.enum(["court_staff", "judge"]),
});

export const staffUpdateSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  role: z.enum(["court_staff", "judge"]),
  password: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : v),
    passwordSchema.optional()
  ),
});

export const activeStatusSchema = z.object({
  is_active: z.coerce.boolean(),
});

// Used by Super Admin adding a police officer to a station
export const officerCreateSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: passwordSchema,
  phone: z.string().optional(),
  station_id: id,
});

export const officerUpdateSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : v),
    passwordSchema.optional()
  ),
});

export const lawyerApprovalSchema = z.object({
  // pending = disapprove / send back for review
  approval_status: z.enum(["approved", "rejected", "pending"]),
});

export const lawyerCreateSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: passwordSchema,
  phone: z.string().optional(),
  firm_name: z.string().optional(),
  bar_number: z.string().min(2),
  approval_status: z.enum(["pending", "approved", "rejected"]).optional(),
});

export const lawyerUpdateSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  firm_name: z.string().optional(),
  bar_number: z.string().min(2),
  approval_status: z.enum(["pending", "approved", "rejected"]).optional(),
  password: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : v),
    passwordSchema.optional()
  ),
});

// Super Admin creating a court admin for a court
export const courtAdminCreateSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: passwordSchema,
  phone: z.string().optional(),
  court_id: id,
});

export const courtAdminUpdateSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : v),
    passwordSchema.optional()
  ),
});

// ---------- Courts ----------
export const courtCreateSchema = z.object({
  name: z.string().min(2),
  location: z.string().min(2),
  type: z.string().min(2),
});
export const courtUpdateSchema = courtCreateSchema.partial();

// ---------- Police Stations ----------
export const stationCreateSchema = z.object({
  name: z.string().min(2),
  court_id: id,
});

// ---------- Cases ----------
// One schema covers both civil (citizen/lawyer) and criminal (police)
// filings - the fields that don't apply to a given case_type are simply
// left out by the client and ignored by the controller.
export const caseCreateSchema = z.object({
  case_type: z.enum(["civil", "criminal"]),
  title: z.string().min(2),
  description: z.string().min(2),
  court_id: optionalId, // required for civil filing; police uses officer court
  defendant_name: z.string().min(2).optional(), // civil filings
  defendant_phone: z.string().optional(),
  accused_name: z.string().min(2).optional(), // criminal filings
  complainant_name: z.string().optional(),
  lawyer_id: optionalId,
  client_id: optionalId, // lawyer filing on a client's behalf
});

export const caseStatusSchema = z.object({
  status: z.enum([
    "approved",
    "rejected",
    "summons_issued",
    "hearing_scheduled",
    "in_progress",
    "judgment",
    "closed",
  ]),
});

export const addLawyerToCaseSchema = z.object({
  lawyer_id: id,
});

export const caseTransferSchema = z.object({
  court_id: id,
});

// ---------- Case Parties ----------
export const partyCreateSchema = z.object({
  case_id: id,
  role: z.enum(["plaintiff", "defendant", "accused", "complainant", "witness", "counsel"]),
  name: z.string().min(2),
  user_id: optionalId,
});

// ---------- Summons ----------
export const summonsStatusSchema = z.object({
  status: z.enum(["issued", "served", "acknowledged"]),
});

// ---------- Hearings ----------
export const hearingScheduleSchema = z.object({
  case_id: id,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use date format YYYY-MM-DD"),
  time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Use time format HH:MM"),
  judge_id: id,
});

export const hearingOutcomeSchema = z.object({
  outcome: z.string().min(2),
});

// ---------- Appointments ----------
export const appointmentCheckoutSchema = z.object({
  court_id: id,
  service_id: id,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use date format YYYY-MM-DD"),
  time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Use time format HH:MM"),
  notes: z.string().optional(),
  phone: z.string().min(7, "Enter a Waafi phone number"),
});

export const courtServiceSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.coerce.number().positive(),
  duration_min: z.coerce.number().int().positive(),
});

export const courtHoursSaveSchema = z.object({
  slot_capacity: z.coerce.number().int().min(1).max(50).optional(),
  hours: z
    .array(
      z.object({
        day_of_week: z.coerce.number().int().min(0).max(6),
        start_time: z.string().min(4),
        end_time: z.string().min(4),
        is_working: z.coerce.boolean(),
      })
    )
    .length(7),
});

export const courtClosureSchema = z.object({
  off_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().optional().nullable(),
  end_time: z.string().optional().nullable(),
  reason: z.string().optional(),
});
