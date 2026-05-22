# Product roadmap — suggested additions

Prioritized ideas beyond the current v1. Mix and match based on your church’s needs.

## High impact (recommended next)

1. **Document vault** — Upload visa scans, ordination certificates, insurance cards (Supabase Storage + signed URLs).
2. **Ministry assignments** — Circuit/district, church placement history, start/end dates.
3. **Emergency contacts** — ICE cards per pastor/household, printable PDF.
4. **Custom reminder rules** — Per-pastor overrides (e.g. passport alerts to church office + pastor).
5. **In-app notification center** — Bell icon + read state, not only email.
6. **Data export** — GDPR-style export; Excel/CSV for district reporting.
7. **Two-factor authentication** — Enforce for admin/secretary roles (Supabase MFA).

## Pastoral care & HR

8. **Leave & sabbatical tracking** — Balances, approvals, coverage pastor.
9. **Counseling / visit log** — Confidential notes with stricter RLS (pastor + bishop only).
10. **Performance reviews** — Annual review dates and reminders.
11. **Compensation & allowances** — Encrypted salary bands (very restricted role).
12. **Continuing education** — CE credits, conference attendance.

## Travel & compliance

13. **Visa application workflow** — Status: not started → submitted → approved.
14. **Immunization / health requirements** — Country-specific checklists.
15. **Itinerary builder** — Flights, hotels, per diem.
16. **Mission trip teams** — Group travel linking multiple pastors.

## Church operations

17. **Multi-campus / multi-church** — `organization_id` on all tables (schema is single-tenant today).
18. **District hierarchy** — Supervisors see only their district’s pastors.
19. **Integration: Google Calendar** — Sync birthdays/anniversaries to shared church calendar.
20. **Integration: WhatsApp / Telegram** — Alternative to SMS for international staff.

## UX & admin

21. **Bulk import** — CSV template for pastors + families.
22. **Photo management** — Crop/upload headshots.
23. **Dashboard widgets** — Configurable cards per role.
24. **Mobile PWA** — Offline read-only directory for events.
25. **Audit triggers** — Postgres triggers auto-call `log_audit()` on UPDATE/DELETE.

## Analytics

26. **Aging passport report** — All expiring in next 6/12 months.
27. **Demographics** — Family size, dependents, geographic distribution.
28. **Reminder delivery analytics** — Open/bounce rates via Resend webhooks.
