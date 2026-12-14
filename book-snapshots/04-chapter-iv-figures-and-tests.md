# Snapshot 4 — Chapter IV figures and tests

Insert new screenshots in Word, then paste the captions. Replace the listed existing captions and the testing bullets.

---

## A. §4.1 Introduction — EDIT the backend bullet

**Delete:**

> a shared modular Express REST API and MySQL database that manage authentication, cases, documents, summons, hearings, service appointments, notifications, and audit records.

**Paste:**

a shared modular Express REST API and MySQL database that manage authentication, cases, documents, summons, hearings, court services and working hours, slot generation, Waafi checkout, notifications, and audit records.

---

## B. §4.2.1 opening paragraph — EDIT the first sentence

**Delete:**

> The web desk panel provides judicial desk roles with a central interface for managing courts, police stations, lawyer approvals, court administrators, staff, case filings, case detail workflows, hearings, service requests, notifications, profiles, and audit logs.

**Paste:**

The web desk panel provides judicial desk roles with a central interface for managing courts, police stations, lawyer approvals, court administrators, staff, court services, working hours, case filings, case detail workflows, slotted hearings, paid service requests, notifications, profiles, and audit logs. Court administrators use Staff, Services, and Hours in addition to notifications and profile.

---

## C. Figure 4.4 caption — REPLACE the last two sentences

**Delete:**

> Until approval, lawyers cannot file cases or request court services. The screen prevents unverified counsel from acting on the platform while still allowing controlled onboarding.

**Paste:**

Until approval, lawyers cannot file cases. Approved lawyers file on behalf of a selected citizen; they cannot book administrative court services. The screen prevents unverified counsel from acting on the platform while still allowing controlled onboarding.

---

## D. Figure 4.5 caption — ADD one sentence at the end

**Paste after the existing paragraph:**

The court administrator can also activate or deactivate staff and judge accounts without deleting them.

---

## E. Figure 4.7 Case Details — REPLACE the whole caption paragraph

**Paste:**

This figure shows a case detail screen from the court staff (and judge) perspective. Staff review metadata, parties, documents, and summons, then generate summons after approval. Hearings are scheduled only after summons, using a date and a **generated 60-minute slot** plus a judge of that court; only one hearing may be open, and the time cannot be in the past. Two judges may share the same slot; the same judge cannot. The header shows the judge of the open hearing when one exists. Staff may transfer the case to another court (which clears the judge and cancels scheduled hearings). A judge records an outcome per hearing, issues judgment only while the case is `in_progress`, and close is offered only when status is `judgment`.

---

## F. Figure 4.8 Service Requests — REPLACE the whole caption

**Paste:**

This figure shows paid administrative bookings for the staff member’s court. Each row lists the service name, citizen, date and time, and status (`paid` or `completed`). Staff mark a paid visit complete. There is no approve/reject step: unpaid requests are not stored. Requests are independent of litigation cases.

---

## G. NEW figure captions (insert screenshots)

**Figure 4.17 Court Services Page (Court Administrator)**  
The court administrator creates and updates priced services for the assigned court (name, price, duration in minutes, active flag). Citizens can book only active services of the court they selected.

**Figure 4.18 Working Hours Page (Court Administrator)**  
Weekly open days and hours, optional closed dates, and slot capacity N (default 1). Generated slots for both citizen services and hearings use this calendar. Hearings use 60-minute steps; service occupancy uses the catalogue duration.

**Figure 4.19 Paid Service Requests Page (Court Staff)**  
Same module as Figure 4.8; use 4.19 only if you split list vs detail. Otherwise skip 4.19 and keep a single 4.8.

**Figure 4.20 Mobile Service Booking and Payment Screen**  
The citizen selects a court, then a service, then a date, then an open slot, enters a Waafi phone number, and pays. On success the request appears under My requests as `paid`.

---

## H. §4.2.1.1 Functional testing — REPLACE these bullets

**Delete:**

> document upload and retrieval for cases and service requests;  
> summons and hearing-related updates on a case;  
> service-request creation and staff status progression;

**Paste in their place:**

- document upload and retrieval for **cases**;  
- summons status progression (issued / served / acknowledged);  
- hearing slot generation, one-open-hearing rule, per-judge overlap rejection, and allowance of two judges at the same time;  
- case transfer (destination court, cleared judge, scheduled hearings removed);  
- citizen checkout: valid slot and Waafi payment create a `paid` appointment; failed payment creates no booking; a full slot (N overlapping paid bookings) is rejected;  
- lawyers cannot call service checkout;  
- staff complete a `paid` appointment only;

---

## I. §4.2.1.2 UI/UX — ADD after the web-side paragraph

On the web side, court administrators also use dedicated Services and Hours pages rather than a generic settings screen.

**Replace** the sentence “Filing and service-request forms follow a similar layout” **with:**

Filing forms and the service-booking flow differ: filing collects case parties and documents; service booking is a court-first wizard ending in payment.

---

## J. §4.2.2.1 For citizens — REPLACE the service bullets

**Delete:**

> requesting court services (for example affidavit or certification);  
> viewing service-request status;

**Paste:**

- requesting court services by choosing a court, a catalogue service, a slot, and paying with Waafi;  
- viewing paid and completed requests;

**Add** under citizens (case bullets):

- attaching or changing an approved lawyer on a civil case until the case is in judgment, closed, or rejected;

---

## K. §4.2.2.1 For lawyers — DELETE this bullet

> requesting services when approved;

**Keep** filing on behalf of a client (citizen dropdown).

---

## L. §4.3.1 Backend — REPLACE the appointment sentence

**Delete:**

> service requests create appointment records reviewed by court staff without requiring a full case;

**Paste:**

service checkout charges Waafi, then creates a payment row and a `paid` appointment bound to a court service and slot, without requiring a full case; staff later mark attendance complete;

**Add** after the hearing sentence:

hearing times are validated against court working hours and per-judge overlap;

---

## M. §4.3.2 API Development — ADD after the existing two sentences

The versioned surface includes, among others: `GET /courts/:id/services`, `GET /courts/:id/slots`, `POST /appointments/checkout`, `PUT /appointments/:id/complete`, `GET`/`PUT /courts/mine/hours`, court-service CRUD for court administrators, `PUT /cases/:id/transfer`, `GET /users/judges`, and `GET /users/citizens`. Unpaid `POST /appointments` and staff approve-appointment routes are not used.

---

## N. §4.4.2 Input Validation — REPLACE this bullet

**Delete:**

> allowed enumerated values for service types and related fields where configured;

**Paste:**

- a real `service_id` on the chosen court, a slot inside working hours that is not full, and a valid Waafi phone at checkout;
