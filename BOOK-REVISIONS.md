# Full Book.docx — section actions vs current system

Use this as an edit checklist. Page numbers follow the book’s own TOC (front matter uses roman numerals). Action: **rewrite** = replace the section’s claims; **edit** = keep structure, fix sentences; **add** = new paragraphs/figures; **remove** = delete the claim or subsection.

Do **not** rewrite Chapter II literature (except the one optional sentence in 2.10).

---

## Front matter

| Location | Action | What |
|---|---|---|
| **ABSTRACT** (p. viii) | **Rewrite** the feature list (para 2–3) | Replace “independent court service requests (affidavits…)” and “service-request handling” with: court catalogue + slots + **Waafi pay-then-book**; hearings on **court-wide 60-min slots**; case **transfer**; activate/deactivate. Keep Node/React/Flutter/JWT/RBAC. |
| **Keywords** | **Edit** | Add: Waafi; time slots; court services catalogue. |
| **Table of contents** | **Edit** | Book has **five** chapters, not seven. Add new figure entries after you insert Ch IV screenshots (Services, Hours, paid request, mobile pay flow). |
| **LIST OF FIGURES** (p. vii) | **Add** | Fig 4.x Court Services (court admin); Fig 4.x Working Hours; Fig 4.x Paid service requests (staff); Fig 4.x Mobile: court → service → slot → pay. **Edit** Fig 4.7–4.8 captions when those pages change. |

---

## Chapter I — Introduction

| Location | Action | What |
|---|---|---|
| **1.2 Problem Statement** last para (p. 3–4) | **Edit** | “Service appointments” → paid, slotted administrative services (not a free queue). |
| **1.3.2 Specific objective 2** (p. 5) | **Edit** | Mention catalogue, slots, and payment for court services, plus hearings/summons/documents/notifications. |
| **1.4 Research question 2** (p. 5) | **Edit** | Same as objective 2. |
| **1.6 Significance** (p. 6) | **Edit** | Citizens **pay and book a slot**; they do not only “request” and wait for approval. |
| **1.7 Scope** (p. 6–7) | **Edit** the function list | Add: court services catalogue, working hours, slot capacity (N, default 1), Waafi payment, case transfer, account/court/station activate-deactivate, change lawyer. Keep: users, courts, cases, parties, documents, hearings, summons, notifications, audit. |
| **1.8 Organization** (p. 7) | **Rewrite** opening sentence | Says “seven chapters”. Change to **five** chapters (I–V + references). |

---

## Chapter II — Literature review

| Location | Action | What |
|---|---|---|
| **2.1–2.9** | **Leave** | Still valid. |
| **2.10 Contribution** (p. 27) | **Edit** (1–2 sentences) | Appointment module is no longer “request + staff approve”. It is **paid slotted services**. Optional: one line that the study now includes mobile-money payment for administrative services (not full e-filing court fees). |

---

## Chapter III — Methodology (largest rewrite)

| Location | Action | What |
|---|---|---|
| **3.2 System Description** (p. 28–29) | **Edit** | Delete leftover “responsive **web** interface for citizens”. Field channel is **Flutter only**. Court admin: not only staff — also **services and hours**. Super admin: no “case statistics / reports” dashboards (not built). |
| **3.3 System Overview** (p. 29) | **Edit** | API also: slots, court-services, checkout, transfer. “Each court has its own configurations” = hours + services + `slot_capacity`, not a generic settings page. |
| **3.4 #1 User Management** (p. 30) | **Edit** | Add `is_active`. Lawyers: no service requests. Lawyer files for a **selected citizen**. Police: `station_id` (court from station). |
| **3.4 #2 Court Management** (p. 30) | **Edit** | Add activate/deactivate court. Court admin pages: Staff, **Services**, **Hours** (N bookings per slot). |
| **3.4 #3 Case Management** (p. 30) | **Edit** | Add **rejected** after submitted. Add **transfer** (new court, clear judge, drop scheduled hearings). Judge assigned at hearing schedule (and updated on later hearings). |
| **3.4 #6 Summons** (p. 31) | **Edit** | Status issued → served → acknowledged. **Remove** “proof of service” as a stored file unless you add it (not in code). |
| **3.4 #7 Hearing Management** (p. 31) | **Rewrite** | Court-wide hours; **60-minute** slots; **one open** hearing; no past datetime; schedule only after summons; follow-up after completed; **two judges may share the same slot**; same judge cannot overlap; outcome = completed + text (not adjourned/cancelled enums). **Remove** “linking documents to hearings”. |
| **3.4 #8 Appointment Module** (p. 31) | **Rewrite entire bullet** | Independent of cases. Court admin defines services (name, price, duration). Citizen: **choose court first**, then service, date, generated slot, Waafi phone, **pay**. Booking **created only if paid**. Capacity **N per slot** (default **1**). Staff **complete** paid visits. **Lawyers cannot** book services. **Remove** staff approve/reject and hardcoded type list as the product design. |
| **3.4 #9 Notifications** (p. 31) | **Edit** | Add: paid booking, hearing scheduled, transfer, lawyer attach/change. Still in-app only. |
| **3.5 #2 Frontend** (p. 32) | **Edit** | React = **desk only**. Flutter = field. Remove implication that React is the citizen portal. |
| **3.5 #4 Additional APIs** (p. 32) | **Rewrite** | **Waafi is implemented** for service checkout. SMS/email stay future. |
| **3.5 #6 Chart.js / Recharts** (p. 33) | **Remove** | No analytics dashboards. |
| **3.5 React Hook Form / Formik** (p. 33) | **Edit or remove** | Desk uses ordinary forms, not those libraries as a core stack claim. |
| **3.6.2 Client Software** (p. 34) | **Rewrite** last mobile line | **Remove** “no native app required initially (optional Flutter)”. Flutter **is** the field client. |
| **3.6.2 Security JWT refresh** (p. 35) | **Remove** | No refresh-token flow. |
| **3.6.2 XAMPP** (p. 34) | **Edit** | Local stack is Node + MySQL, not XAMPP as a requirement. |
| **3.7.1 Technical Feasibility** (p. 35) | **Edit** | React is **not** the citizen UI. Mention Waafi + slot engine. |
| **3.7.2 Operational Feasibility** (p. 36) | **Edit** | Appointments = pay and attend a slot, not “tracking appointments” after free submit. |
| **3.8 Component Breakdown** (p. 37) | **Edit** | Desk: add Services, Hours. Mobile: pay flow; lawyers do not request services. API: checkout, slots, transfer. “Hearing conflict detection” = **per judge**, not global courtroom lock. |
| **3.8 File Storage** (p. 37) | **Edit** | Local `uploads/` created on first upload. Documents are **case** files, not appointment files. |
| **Figure 3.1** | **Edit** caption / diagram if it shows a citizen React portal or “approve service request”. |
| **3.9 Database Design + Figure 3.2** (p. 38–40) | **Rewrite “Key Tables”** | **Remove** from Users: national ID, last_login, organization-as-generic. **Remove** from Courts: region, district, email, civil/criminal/family types as DB fields (you store `name`, `location`, `type` string, `is_active`, `slot_capacity`). **Remove** from Cases: assigned staff, judgment_date columns. **Remove** documents-on-appointments. **Remove** hearing statuses adjourned/cancelled; hearing `status` is scheduled/completed + `outcome` text. **Rewrite Appointments**: `service_id`, `date`, `time`, `duration_min`, `payment_id`, status **paid/completed/cancelled** (legacy pending/approved unused). **Add tables:** `court_services`, `court_working_hours`, `court_closures`, `payments`. |
| **3.10 Conclusion** (p. 41) | **Edit** | One sentence on paid slotted services. |

---

## Chapter IV — Implementation

| Location | Action | What |
|---|---|---|
| **4.1** (p. 42) | **Edit** | API also payments/slots/services. |
| **4.2.1 intro** (p. 43) | **Edit** | Court admin menu: Staff, **Services**, **Hours**. |
| **Fig 4.4 Lawyers** (p. 45) | **Edit** caption | Approved lawyers **file for a citizen**; they **do not** request court services. |
| **Fig 4.5 Staff** (p. 45) | **Edit** | Mention activate/deactivate. |
| **Fig 4.7 Case Details** (p. 46) | **Rewrite** description | After summons: schedule using **slot list** + judge select. One open hearing. Close **only** when status is judgment. Judgment **only** in progress. **Transfer**. Header judge = open hearing’s judge. |
| **Fig 4.8 Service Requests** (p. 47) | **Rewrite** | **Paid** queue: date/time/service/amount. Staff **Complete** only. **Remove** approve/reject. |
| **4.2.1.1 Functional testing** (p. 49) | **Edit** bullet “service-request creation and staff status progression” | Replace with checkout/pay tests. **Add:** slot full (N); past slot rejected; no unpaid appointment row; two judges same time OK; same judge overlap rejected; transfer drops scheduled hearings; lawyer blocked from `/appointments/checkout`. **Remove** “document upload for service requests”. |
| **4.2.1.2 UI/UX** (p. 50) | **Edit** | Court admin extra pages. Mobile request is a **wizard**, not a type+notes form. |
| **4.2.2 + 4.2.2.1 Mobile** (p. 51–54) | **Rewrite** citizen service bullets | Court first → services for that court → date → slots → Waafi phone → pay. **Remove** lawyer “requesting services when approved”. **Add** change lawyer on case detail. |
| **Fig 4.13–4.16** | **Add** figures | New request / pay screens. Optional: case detail with lawyer change. |
| **4.3.1 Backend** (p. 55) | **Rewrite** appointment paragraph | Pay → insert payment + appointment `paid`. Hours/slots helpers. Hearing `assertHearingSlot`. |
| **4.3.2 API** (p. 56) | **Add** endpoints in prose | `GET /courts/:id/services`, `GET /courts/:id/slots`, `POST /appointments/checkout`, `PUT /appointments/:id/complete`, `GET/PUT /courts/mine/hours`, CRUD `/court-services`, `PUT /cases/:id/transfer`, `GET /users/judges`, `GET /users/citizens`. **Remove** `POST /appointments` (unpaid create) and approve route. |
| **4.4.1** (p. 56) | **Edit** | Court admin: services/hours. Super admin: activate courts/stations/lawyers. |
| **4.4.2** (p. 57) | **Edit** | Enumerated service **types** are gone; validate `service_id` + slot + phone. |

---

## Chapter V — Discussion and conclusion

| Location | Action | What |
|---|---|---|
| **5.2 Discussion** (p. 58) | **Edit** | Appointment path is **pay-then-exist**, not “reviewed by court staff” as the creation step. Mention slots and Waafi. Staff complete attendance. |
| **5.2.1 Comparison** (p. 59) | **Edit** | You **do** have a limited e-payment (services only), unlike the earlier draft. Still **no** video hearings, SMS, or clearance-rate dashboards. |
| **5.3 Conclusion** (p. 60) | **Edit** | Include paid slotted services and hearing slot rules in the “what we built” sentence. |
| **5.3.1 Objective 2** (p. 61) | **Edit** | Stronger than “largely achieved”: slots + payment are in. Gap remains SMS/email/analytics only. |
| **5.4 Limitation** (p. 62) | **Remove** any leftover “no payment”. **Keep** SMS, dashboards, national ID, UAT, connectivity. **Keep** “no second citizen React portal”. |
| **5.5 Recommendations** (p. 62–63) | **Edit** | Do not recommend building a citizen React portal. Dashboards/SMS still valid. Optional: production Waafi (`WAAFI_FORCE_SUCCESS=false`). |

---

## Do not add (still not in the system)

- SMS/email, WebSockets, Chart.js dashboards  
- JWT refresh tokens  
- Video/e-trials  
- Appointment-attached documents  
- Proof-of-service file on summons  
- Hearing statuses adjourned / cancelled  
- Staff “approve” on new paid service bookings  
- Lawyer court-service booking  

---

## Suggested edit order

1. TOC + 1.8 (seven → five chapters)  
2. 3.4 #7–#8 and 3.9 ER (stops the worst contradictions)  
3. Abstract + 1.7  
4. Chapter IV figures and tests  
5. Chapter V (5.2, 5.3.1, 5.4)  
6. Small 2.10 sentence  
