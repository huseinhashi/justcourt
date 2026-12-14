# Snapshot 5 — Chapter V (§5.2, §5.3.1, §5.4)

---

## A. §5.2 Discussion — REPLACE paragraph 4 (the appointment paragraph)

**Delete:**

> Case management forms the core path: civil filing and criminal registration create submitted cases; staff review filings; summons and hearings advance the matter; documents remain attached to the case; status history and audit support accountability. The appointment/service module runs beside litigation, so affidavits and certifications do not force users to open a full case. Lawyer approval by super admin adds a control gate before counsel can act—necessary in a public registration setting.

**Paste:**

Case management forms the core path: civil filing and criminal registration create submitted cases; staff review filings; summons and slotted hearings advance the matter; documents remain attached to the case; status history and audit support accountability. Cases may be transferred to another court, which clears the assigned judge and cancels scheduled hearings. The service module runs beside litigation: the court administrator publishes priced services and opening hours; the citizen pays with Waafi for a slot; staff complete the visit. Affidavits and similar services therefore do not require opening a full case, and they do not exist as unpaid “pending approval” rows. Lawyer approval by the super administrator remains a control gate before counsel can file; lawyers do not book those administrative services.

---

## B. §5.2 — EDIT paragraph 5 (notifications)

**Keep** the SMS/polling honesty. No change required unless you still claim “appointment updates” as staff approve/reject — then say “paid booking and completion notices”.

**If the sentence mentions appointment updates, use:**

Notifications improve coordination compared with purely manual notice practices, but they are not true real-time push in the current build. In-app records plus polling cover case status, hearings, transfers, and paid service bookings. That is weaker than Socket-based or SMS channels discussed in some e-justice literature.

---

## C. §5.2.1 Comparison — ADD after the sentence about dual-interface design

Relative to literature that treats e-payment of court fees as part of e-filing (for example Indonesian e-Court), this prototype implements **Waafi payment only for administrative services**, not for case filing fees.

---

## D. §5.3 Conclusion — REPLACE the second paragraph

**Delete:**

> The platform shows that core judicial intake and tracking—civil filing, criminal registration, staff approval, hearings/summons handling, document attachment, service requests, and audit—can be delivered with lightweight open-source technologies suited to a smartphone-first environment. Multi-tenant court management under super-admin oversight provides a path from a Mogadishu-focused pilot toward wider deployment without redesigning the data model from scratch.

**Paste:**

The platform shows that core judicial intake and tracking—civil filing, criminal registration, staff approval, summons handling, slotted hearings, document attachment, paid administrative services, case transfer, and audit—can be delivered with lightweight open-source technologies suited to a smartphone-first environment. Multi-tenant court management under super-admin oversight, including per-court hours and service catalogues, provides a path from a Mogadishu-focused pilot toward wider deployment without redesigning the data model from scratch.

---

## E. §5.3.1 Specific objective 2 — REPLACE the paragraph

**Delete:**

> Largely achieved. Service appointments, hearing records, summons-related handling, document upload/storage, and in-app notifications are implemented. Email/SMS and advanced analytics were not delivered and remain future work.

**Paste:**

Achieved for the in-scope tools. Court-service catalogue and slots, Waafi checkout (booking only when paid), hearing records on court-wide 60-minute slots, summons status handling, document upload and storage, and in-app notifications are implemented. Email/SMS and analytics dashboards were not delivered and remain future work.

---

## F. §5.4 Limitation — REPLACE the whole section body (keep the heading)

**Paste:**

Scope of justice chain: Prosecution workflow, appeals depth, and integration with all government institutions are outside the implemented scope.

Notification channel: No production SMS/email gateway; no WebSocket real-time layer—only in-app database notifications with client polling.

Analytics: No national performance dashboards.

Identity verification: No live national ID verification service.

Evaluation depth: Testing focused on functional/API and role-based UI checks; large-scale user acceptance testing across many Mogadishu courts was not completed within the project period.

Infrastructure assumptions: The system still needs reliable connectivity, hosting, backup, and training for real court adoption.

Waafi in demonstration: Checkout can be run with a test force-success flag; production must use live merchant credentials and treat failed payments as no booking.

Citizen web portal: Earlier methodology drafts implied a React citizen portal; the delivered design uses Flutter instead.

Payment scope: Waafi covers administrative services only, not civil/criminal filing fees.
