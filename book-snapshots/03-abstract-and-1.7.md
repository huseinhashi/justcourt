# Snapshot 3 — Abstract + §1.7 Scope

---

## A. ABSTRACT — REPLACE paragraphs 2 and 3 only

**Keep** paragraph 1 (paper files / Somalia / literature). **Keep** keywords line but **edit** it as in B.

**Delete paragraphs 2–3 starting with** “This study designed and implemented…” **through** “…inter-agency integration.”

**Paste:**

This study designed and implemented a Digital Court Case and Legal Service Platform for the Somali judiciary. The platform uses a modular Node.js/Express REST API with MySQL and Sequelize, a React web desk panel for court staff, judges, court administrators, and super administrators, and a Flutter mobile application for citizens, lawyers, and police officers. Authentication and access control are based on JWT and RBAC. The prototype supports civil case filing, criminal case registration, document upload, summons tracking, hearing scheduling on court-wide time slots, case transfer between courts, and activate/deactivate controls for users, courts, and stations. Administrative court services are offered from a per-court catalogue: the citizen selects a court, a priced service, and an open slot, then pays with Waafi; the booking is stored only after payment. Court administrators maintain services, weekly hours, and slot capacity. An in-app notification channel, lawyer approval, and an audit trail operate under multi-tenant court oversight.

Functional walkthroughs, role-based interface checks, and manual security testing confirmed that core workflows—including filing and registration, staff approval of cases, paid service checkout, hearing slot rules, and role restrictions—behaved as intended. The findings show that a lightweight dual-client platform can improve coordination, record keeping, remote access to selected court services, and collection of service fees in a Mogadishu-focused pilot setting, while leaving room for future SMS/email alerts, analytics dashboards, and deeper inter-agency integration.

---

## B. Keywords — REPLACE the keywords line

**Delete:**

> Keywords Digital Court; Case Management; Legal Services; Flutter; React; Node.js/Express; MySQL; Mogadishu; Somalia; Access to Justice

**Paste:**

Keywords: Digital Court; Case Management; Legal Services; Time Slots; Waafi; Flutter; React; Node.js/Express; MySQL; Mogadishu; Somalia; Access to Justice

---

## C. §1.7 Scope of The Study — REPLACE the first paragraph only

**Keep** Geographical Scope, Time Scope, and Limitations paragraphs.

**Delete:**

> This study focuses on the design and implementation of a Digital Court Case and Legal Service Platform for the Somali judiciary. The system will support major functions such as user management, court management, civil and criminal case handling, case parties, legal documents, hearings, summons, service appointments, notifications, and audit history. The study targets the interaction of citizens, lawyers, judges, police officers, court staff, court administrators, and super administrators within one platform.

**Paste:**

This study focuses on the design and implementation of a Digital Court Case and Legal Service Platform for the Somali judiciary. The system supports user management (including activate/deactivate and lawyer approval), court and police-station management, civil and criminal case handling, case parties, legal documents, summons, hearings on court-wide slots, case transfer, a per-court service catalogue, working hours and slot capacity, Waafi payment for administrative services, in-app notifications, and audit history. The study targets citizens, lawyers, judges, police officers, court staff, court administrators, and super administrators on one platform, with field roles on Flutter and desk roles on React.
