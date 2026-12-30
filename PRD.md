# MYSIQRA HRMS
## Master Product Requirements Document (PRD)
**Version:** 2.0  
**Date:** 27 December 2026  
**Product:** MYSIQRA Human Resource Management System  
**Primary domain:** `hr.mysiqra.com`  
**Company:** MYSIQRA Event Productions  
**Timezone:** Asia/Kolkata  
**Currency:** INR (₹)

---

# 1. PRODUCT OVERVIEW

MYSIQRA HRMS is an internal human resource and workforce management platform designed to manage the complete employee lifecycle.

The platform will provide centralized management of:

- Employee information and profiles.
- Employee onboarding and offboarding.
- Office QR-code and GPS-based attendance.
- Working hours and attendance exceptions.
- Attendance-based salary calculations.
- Employee incentives and performance rewards.
- Monthly payroll and payslips.
- Leave requests and approvals.
- Resignation and notice-period management.
- Employee documents and company assets.
- Announcements and internal notifications.
- HR analytics, reports and audit logs.

The system must be responsive and accessible through desktop, tablet and mobile browsers, with Progressive Web App (PWA) support.

## 1.1 Main objectives

1. Digitize MYSIQRA employee administration.
2. Make daily attendance transparent and verifiable.
3. Calculate attendance-linked earnings using actual verified working hours.
4. Allow authorized Admin and HR users to manage employee incentives.
5. Automate monthly payroll preparation.
6. Provide employees with transparent salary and attendance information.
7. Maintain complete records of approvals, corrections and salary changes.
8. Reduce manual HR work and spreadsheet dependency.

# 2. USER ROLES AND ACCESS CONTROL

The system will have four primary roles.

1. Founder / Super Admin
2. HR Manager
3. Team Manager
4. Employee

Role permissions must be enforced on the server. Hiding a button in the interface is not sufficient authorization.

## 2.1 Founder / Super Admin

The Founder/Super Admin has full company-level control.

### Dashboard

- Total employees.
- Active employees.
- Employees on leave.
- Employees absent today.
- Employees present today.
- Late arrivals.
- Missing check-outs.
- Four-consecutive-day missing-checkout alerts.
- Monthly attendance summary.
- Monthly payroll expenditure.
- Incentive expenditure.
- Upcoming birthdays and work anniversaries.
- Pending leave approvals.
- Pending payroll approvals.
- Pending resignation approvals.
- Recent HR activities.

### Employee management

- Create employee accounts.
- Edit employee profiles.
- Activate and deactivate employee accounts.
- Assign departments and designations.
- Assign reporting managers.
- Assign employee IDs.
- Upload and review documents.
- View complete employment history.
- Change employee status.
- Manage joining and exit dates.
- View employee attendance and leave history.
- Configure salary structures.
- View salary history.

### Attendance management

- View company-wide attendance.
- View daily and monthly attendance.
- View QR scan records.
- View GPS verification results.
- View working hours.
- View late arrivals and early departures.
- Review missing check-outs.
- Review attendance correction requests.
- Approve or reject attendance adjustments.
- View attendance exception history.
- Export attendance reports.

### Salary and payroll management

- Create and modify salary structures.
- Configure attendance-linked salary.
- Configure hourly calculation policies.
- View employee salary history.
- View monthly payroll.
- Prepare and approve payroll.
- Approve payroll adjustments.
- Review statutory deductions.
- Review incentive amounts.
- Lock approved payroll.
- Record payments.
- Generate and download payslips.
- Export payroll records.

### Incentive management

- Add incentives for any employee.
- Edit pending incentives.
- Approve or reject incentives.
- View employee incentive history.
- View project-wise incentive expenditure.
- View monthly incentive reports.
- Configure incentive categories.

### Leave management

- View all employee leave requests.
- Approve or reject leave requests.
- Configure leave types.
- Configure leave balances.
- Configure leave policies.
- View department leave calendars.
- View leave history.

### Resignation and exit management

- View resignation requests.
- Approve or reject resignations.
- Configure notice periods.
- Track employee notice periods.
- Assign exit checklists.
- Verify company asset returns.
- Approve employee clearance.
- Deactivate accounts after authorized exit processing.

### Company settings

- Company details.
- Office locations.
- QR attendance configuration.
- GPS geofence radius.
- Office timings.
- Working-day calendar.
- Holidays.
- Break rules.
- Grace periods.
- Attendance thresholds.
- Payroll settings.
- Leave settings.
- Notice-period defaults.
- User roles and permissions.
- Notification settings.
- Audit logs.

## 2.2 HR Manager

The HR Manager handles employee administration and daily HR operations.

### HR dashboard

- Employee count.
- New joiners.
- Employees present and absent.
- Employees on leave.
- Missing check-out alerts.
- Attendance exceptions.
- Pending leave approvals.
- Pending attendance corrections.
- Pending incentive approvals, if authorized.
- Payroll preparation status.
- Upcoming resignations.
- Probation and confirmation reminders.

### Employee operations

- Add new employees.
- Edit employee information.
- Upload employee documents.
- Maintain employee records.
- Assign departments and designations.
- Update reporting managers.
- Manage employee onboarding.
- Maintain employee status.
- View employee history.

Salary editing, bank information and payroll approval must require explicit permissions granted by the Founder/Admin.

### Attendance operations

- View all employee attendance.
- Monitor QR check-in and check-out.
- Review GPS verification.
- View daily working hours.
- Review late arrivals.
- Review half-day and absent classifications.
- Identify missing check-outs.
- Review four-day missing-checkout alerts.
- Process employee correction requests.
- Approve or reject attendance corrections.
- Export attendance reports.

### Incentive operations

- Add employee incentives.
- Select incentive categories.
- Enter incentive amounts.
- Add event or project references.
- Enter incentive descriptions.
- Submit incentives for approval.
- Approve or reject incentives if authorized.
- View incentive history.
- Track incentives included in payroll.

### Leave operations

- Review manager-approved leave applications.
- Provide final HR approval.
- Reject leave requests with reasons.
- Update leave balances when authorized.
- Maintain holiday calendars.
- Monitor department leave schedules.
- Review leave history.

**Leave approval order:** Team Manager first, HR final approval. If the employee has no assigned manager, route the application to HR according to company policy.

### Payroll operations

- Review attendance data.
- Resolve attendance exceptions.
- Review payable working hours.
- Add and verify incentives.
- Prepare monthly payroll.
- Review salary calculations.
- Review authorized deductions.
- Generate draft payslips.
- Submit payroll for Founder/Admin approval.
- Record payroll payment details if authorized.

HR must not independently approve its own restricted payroll actions unless the Founder/Admin explicitly grants that permission.

### Resignation operations

- Receive resignation requests.
- Verify employee information.
- Track notice-period dates.
- Coordinate manager feedback.
- Maintain exit checklists.
- Track asset return.
- Prepare employee clearance.
- Complete HR exit formalities.

## 2.3 Team Manager

A Team Manager is responsible for the assigned employees or department.

### Manager dashboard

- Assigned employee count.
- Team attendance.
- Employees absent today.
- Employees on leave.
- Late arrivals.
- Missing check-outs.
- Pending leave approvals.
- Team attendance summary.
- Upcoming employee events.

### Team management

- View assigned employee profiles.
- View employee attendance.
- View working-hour summaries.
- View team leave calendar.
- View assigned employee documents where permitted.
- View employee task or project allocation if enabled.

Managers cannot view restricted bank information, unrestricted salary records or company-wide payroll.

### Attendance management

- View assigned team attendance.
- Identify missing check-outs.
- Receive team attendance alerts.
- Review attendance correction requests.
- Recommend or reject corrections at the manager stage.
- Add comments to attendance exceptions.
- Escalate issues to HR.

Managers cannot modify original attendance events or independently overwrite verified working hours.

### Leave management

- Receive leave requests from assigned employees.
- Review leave dates and reasons.
- Check team availability.
- Approve or reject the first approval stage.
- Add comments.
- Forward approved requests to HR for final approval.
- View leave decisions.

### Incentive and performance support

- Recommend employee incentives.
- Add performance comments.
- Submit project-based incentive recommendations to HR/Admin.
- View approved incentive status only if authorized.

Managers cannot independently create payable incentives unless explicitly authorized.

### Resignation

- Receive resignation notifications for assigned employees.
- Provide handover feedback.
- Recommend transition dates.
- Coordinate work handover.
- Submit manager clearance comments to HR.

## 2.4 Employee

Every employee receives an individual dashboard.

### Employee dashboard

- Today's attendance status.
- Check-in time.
- Check-out time.
- Working hours today.
- Monthly working hours.
- Monthly attendance summary.
- Full-day count.
- Half-day count.
- Absent count.
- Leave balance.
- Upcoming holidays.
- Pending leave requests.
- Approved incentives.
- Estimated monthly earnings.
- Final payslip when released.
- Company announcements.

### Employee profile

Employees can:

- View their employee ID.
- View personal information.
- View contact details.
- View emergency contact.
- View department and designation.
- View reporting manager.
- Update permitted profile fields.
- Submit profile correction requests.
- View joining date.
- View employment status.
- Upload requested documents.

Changes to sensitive information must be approved by HR.

### Attendance

- Log in securely.
- Open attendance scanner.
- Scan office QR code.
- Grant camera permission.
- Grant location permission during the scan.
- Check in.
- Check out using the same QR code.
- View scan confirmation.
- View daily attendance.
- View monthly attendance.
- View working hours.
- Receive missing-checkout alerts.
- Submit attendance correction requests.

### Leave

- View leave balances.
- Apply for leave.
- Select leave type.
- Select leave dates.
- Add reason.
- Upload supporting documents if required.
- View manager approval.
- View HR final approval.
- Cancel eligible pending leave applications.
- View leave history.

### Salary and incentives

- View their salary structure where permitted.
- View monthly attendance-linked earnings.
- View working-hour calculations.
- View approved incentives.
- View deductions.
- View estimated salary.
- View final net salary.
- Download payslips.
- View payroll payment status.

Employees cannot edit their salary, incentives, payroll or attendance records.

### Resignation

- Submit resignation request.
- Enter proposed last working date.
- Add resignation reason.
- Upload resignation document if required.
- View manager comments.
- View HR decision.
- Track notice period.
- View exit checklist status.
- View clearance status.

### Documents

- View personal employment documents.
- Download permitted documents.
- Upload requested documents.
- View document verification status.
- View company policies and employee handbook.

# 3. AUTHENTICATION AND SECURITY

## 3.1 Authentication features

- Secure employee login.
- Email or username login.
- Password reset.
- Session management.
- Account activation and deactivation.
- Secure logout.
- Admin MFA.
- Optional employee MFA.
- Login history.
- Failed login monitoring.
- Rate limiting.
- Session expiry.

## 3.2 Employee ID format

Use automatically generated employee IDs:

`MYS-EMP-001`

The sequence must be unique and transaction-safe.

## 3.3 Permission architecture

Implement role-based access control (RBAC) with granular permissions.

Examples:

- `employees.create`
- `employees.update`
- `employees.view_all`
- `attendance.view_all`
- `attendance.correct`
- `incentives.create`
- `incentives.approve`
- `payroll.prepare`
- `payroll.approve`
- `payroll.lock`
- `salary.view`
- `salary.edit`
- `bank.view`
- `leave.approve_manager`
- `leave.approve_hr`
- `resignation.approve`
- `settings.manage`
- `audit.view`

Permission checks must be implemented in every protected API and server-side mutation.

# 4. OFFICE QR AND GPS ATTENDANCE

## 4.1 Office configuration

Default MYSIQRA settings:

- Opening time: 09:30 AM.
- Closing time: 06:30 PM.
- Working days: Monday to Saturday.
- Weekly off: Sunday.
- Unpaid break: 60 minutes.
- Standard net working time: 8 hours.
- GPS radius: 100 metres.
- GPS tracking: Scan-only.
- Timezone: Asia/Kolkata.

All values must be configurable by authorized Admin users.

## 4.2 QR attendance flow

The office will have one permanent QR code displayed at the front office.

Both check-in and check-out use the same QR code.

Flow:

1. Employee logs in.
2. Employee opens `/attendance/scan`.
3. Browser requests camera permission.
4. Employee scans the office QR code.
5. Browser requests location permission.
6. System collects current GPS coordinates and accuracy.
7. Server validates QR challenge and location.
8. Server records the attendance event.
9. System confirms check-in or check-out.

The permanent QR code must not directly create an attendance event. It should identify the office and initiate a short-lived server-issued challenge.

## 4.3 GPS validation

- Validate office coordinates.
- Apply 100-metre geofence.
- Calculate distance using the Haversine formula.
- Validate GPS accuracy.
- Reject invalid or expired challenges.
- Prevent QR replay.
- Rate-limit repeated scans.
- Record device and verification metadata.

Do not implement continuous/background location tracking.

## 4.4 Attendance events

Record:

- Employee ID.
- Office ID.
- Event type.
- Timestamp.
- Latitude.
- Longitude.
- GPS accuracy.
- Calculated distance.
- Device metadata.
- IP metadata where appropriate.
- Verification status.
- QR challenge ID.

Original attendance events must be immutable.

## 4.5 Daily attendance session

Default policy: one attendance session per employee per scheduled workday.

- First valid scan: Check-in.
- Second valid scan: Check-out.
- Duplicate scans: Reject or flag.
- Missing checkout: Create an exception.
- Corrections: Separate approved adjustment records.

Support future configurable multiple-session and break handling without losing original events.

# 5. WORKING HOURS AND ATTENDANCE POLICY

## 5.1 Working-hours formula

Net working minutes = Verified time between check-in and check-out minus recorded unpaid breaks.

The system must not assume that an employee worked the complete shift when a checkout is missing.

## 5.2 Attendance classification

| Verified net hours | Classification |
|---|---|
| 7 hours or more | Full day |
| 6h 50m to below 7h | Full day through 10-minute grace |
| 3.5 hours to below 6h 50m | Half day |
| 3h 20m to below 3.5h | Half day through 10-minute grace |
| Below 3h 20m | Absent |

Grace is applied to classification only. It does not add payable working minutes.

## 5.3 Attendance exception handling

Create exceptions for:

- Missing check-in.
- Missing check-out.
- GPS failure.
- Duplicate QR scans.
- Unusual attendance.
- Working-hour disputes.
- Manual corrections.

Employees can request correction. HR/Admin must review and approve or reject.

## 5.4 Four consecutive missing check-outs

When four consecutive scheduled working days have missing check-outs:

- Generate a high-priority HR alert.
- Notify the employee.
- Mark all affected dates for review.
- Block automatic finalization of those attendance records.
- Require verification of working hours.
- Record the review decision and supporting evidence.

Do not automatically deduct four days' salary solely because four check-outs are missing.

# 6. SALARY STRUCTURE AND PAYROLL

## 6.1 Confirmed salary configuration

Initial example for an employee:

| Component | Amount |
|---|---:|
| Offered monthly salary | ₹25,000 |
| Attendance-linked monthly base | ₹23,000 |
| Incentives | Variable |
| Other earnings | Configurable |
| Statutory deductions | As applicable |
| Net payable | Calculated |

The offered amount and attendance-linked base must be represented transparently in the employee's approved compensation structure. The ₹2,000 difference must not become an unexplained automatic deduction.

## 6.2 Hourly salary formula

Hourly rate = Attendance-linked monthly base / (Scheduled working days × Standard daily working hours).

Example with 26 scheduled working days:

₹23,000 / (26 × 8) = ₹110.5769 per hour.

The actual scheduled working days must be calculated for each employee and payroll month.

## 6.3 Attendance-linked earnings

Attendance earnings = Hourly rate × Approved payable working hours.

Actual verified working hours must be retained for payroll, including on days classified as half-day or absent.

The exact policy for paying hours on a day classified as absent must be configurable and approved before production. Do not automatically erase verified work hours.

## 6.4 Incentive management

Admin and authorized HR users can create incentives.

Fields:

- Employee.
- Incentive category.
- Event/project reference.
- Amount.
- Description.
- Created by.
- Approval status.
- Approved by.
- Payroll month.
- Payment status.

Default categories:

- Corporate event.
- Wedding event.
- Social event.
- Sales incentive.
- Performance incentive.
- Special incentive.

Only approved incentives enter payroll.

## 6.5 Payroll formula

Gross pay = Attendance earnings + Approved incentives + Other approved earnings.

Net pay = Gross pay - Applicable statutory deductions - Authorized other deductions.

All deductions must be lawful, supported by policy and recorded transparently.

## 6.6 Payroll workflow

1. HR selects payroll month.
2. System retrieves employee salary versions.
3. System retrieves scheduled working days.
4. System collects attendance summaries.
5. System identifies unresolved exceptions.
6. HR resolves or escalates attendance exceptions.
7. System calculates hourly rate.
8. System calculates payable hours and attendance earnings.
9. System adds approved incentives.
10. System calculates applicable deductions.
11. HR reviews payroll.
12. HR submits payroll for approval.
13. Authorized Admin approves payroll.
14. Payroll is locked.
15. Payslips are generated.
16. Payment is recorded.

Approved payroll must not be directly edited. Post-approval corrections must use separate adjustment or supplementary payroll records.

## 6.7 Payslip contents

- Company name and logo.
- Employee name.
- Employee ID.
- Department and designation.
- Payroll month.
- Offered salary.
- Attendance-linked salary base.
- Scheduled working days.
- Full-day count.
- Half-day count.
- Absent count.
- Verified working hours.
- Payable working hours.
- Hourly rate.
- Attendance earnings.
- Incentives.
- Other earnings.
- Statutory deductions.
- Other authorized deductions.
- Gross pay.
- Net payable.
- Payment date.
- Payslip reference number.

Payslips must be downloadable as PDF.

# 7. LEAVE MANAGEMENT

## 7.1 Leave categories

Configurable defaults:

- Casual Leave.
- Sick Leave.
- Earned Leave.
- Unpaid Leave.
- Emergency Leave.
- Compensatory Off.

Leave balances and accrual rules must be configurable.

## 7.2 Employee workflow

1. Employee selects leave type.
2. Selects start and end dates.
3. Enters reason.
4. Uploads supporting documents if required.
5. Submits request.
6. Manager receives notification.
7. Manager approves or rejects.
8. Approved manager requests move to HR.
9. HR gives final approval or rejection.
10. Employee receives final status.

## 7.3 Leave validations

- Prevent overlapping leave requests.
- Validate leave balance.
- Support half-day leave.
- Support cancellation.
- Record approval history.
- Notify relevant manager and HR.
- Link approved leave to payroll policy.

# 8. EMPLOYEE MANAGEMENT

## 8.1 Employee profile fields

- Employee ID.
- First and last name.
- Profile photograph.
- Date of birth.
- Contact number.
- Email.
- Emergency contact.
- Residential address.
- Joining date.
- Department.
- Designation.
- Reporting manager.
- Employment type.
- Probation status.
- Employment status.
- Salary structure reference.
- Document references.

## 8.2 Employee lifecycle

Support:

- Candidate/onboarding record.
- New employee.
- Active employee.
- Probation.
- Confirmed employee.
- Notice period.
- Resigned.
- Relieved.
- Terminated.
- Inactive.

All status transitions must be recorded.

## 8.3 Employee documents

Support secure upload and storage of:

- Resume.
- Identity documents.
- Address proof.
- Employment agreement.
- Appointment letter.
- Salary revision letter.
- Bank details documentation where required.
- Resignation letter.
- Experience or relieving letter.
- Other HR documents.

Use private Cloudflare R2 storage and signed, short-lived download URLs.

# 9. RESIGNATION AND NOTICE PERIOD

## 9.1 Employee resignation

Employees can submit:

- Resignation date.
- Proposed last working day.
- Reason.
- Supporting document.
- Comments.

## 9.2 Notice period

Default notice period: 30 calendar days.

Individual employment agreements may override the default.

## 9.3 Approval workflow

1. Employee submits resignation.
2. Manager receives notification.
3. Manager provides handover feedback.
4. HR reviews resignation.
5. Authorized Admin approves or rejects.
6. System calculates proposed notice-period dates.
7. HR tracks handover and clearance.
8. Assets are returned.
9. Final settlement is processed through the approved payroll process.
10. Employee account is deactivated on the authorized exit date.

## 9.4 Exit checklist

- Project handover.
- Client handover.
- Company assets returned.
- Access and credentials revoked.
- Pending expenses reviewed.
- Final attendance verified.
- Leave balances reviewed.
- Final payroll reviewed.
- Experience/relieving letter status.

# 10. DEPARTMENT AND DESIGNATION MANAGEMENT

Admin can create and manage:

- Departments.
- Designations.
- Reporting structures.
- Teams.
- Office locations.
- Employment types.

Example departments:

- Management.
- Human Resources.
- Business Development.
- Event Operations.
- Event Production.
- Creative and Design.
- Accounts and Finance.
- Marketing.

Department access must follow RBAC and assigned reporting relationships.

# 11. COMPANY ANNOUNCEMENTS AND NOTIFICATIONS

## 11.1 Announcements

Admin/authorized HR can publish:

- Company announcements.
- Holiday announcements.
- Office notices.
- Policy updates.
- Employee events.
- Internal instructions.

Support target audiences such as all employees, specific departments or selected employees.

## 11.2 Notifications

Support in-app and email notifications for:

- Successful attendance scans.
- Missing checkout.
- Four-day attendance alert.
- Leave submission.
- Leave approval/rejection.
- Incentive approval/rejection.
- Payroll release.
- Payslip availability.
- Resignation submission.
- Notice-period reminders.
- Document requests.
- Announcements.

Notifications must be retryable and logged.

# 12. COMPANY ASSET MANAGEMENT

Track company-issued assets.

Examples:

- Laptop.
- Mobile phone.
- SIM card.
- ID card.
- Office equipment.
- Production equipment.
- Access card.

Fields:

- Asset ID.
- Asset category.
- Asset name.
- Serial number.
- Assigned employee.
- Issue date.
- Return date.
- Condition.
- Status.
- Notes.

Maintain complete assignment and return history.

# 13. HOLIDAY AND SHIFT MANAGEMENT

Admin can configure:

- Office working days.
- Weekly off.
- Public holidays.
- Company holidays.
- Special working days.
- Employee shifts.
- Shift start and end.
- Break duration.
- Effective dates.

The payroll engine must use each employee's applicable calendar and shift, not assume every month has 26 working days.

# 14. HR REPORTS AND ANALYTICS

Provide:

### Employee reports
- Employee directory.
- Department-wise employee count.
- Joining report.
- Exit report.
- Probation report.
- Employee status report.

### Attendance reports
- Daily attendance.
- Monthly attendance.
- Working hours.
- Late arrivals.
- Early departures.
- Missing check-outs.
- Attendance exceptions.
- Correction history.

### Leave reports
- Leave balances.
- Leave utilization.
- Department leave calendar.
- Leave approvals and rejections.

### Payroll reports
- Monthly payroll.
- Employee-wise salary.
- Incentive reports.
- Attendance-linked earnings.
- Deduction reports.
- Payment status.
- Payroll adjustments.

### Resignation reports
- Resignation history.
- Notice-period tracker.
- Exit checklist status.
- Clearance status.

Reports should support date filters, employee filters, department filters and CSV/Excel/PDF export where appropriate.

# 15. DATABASE ARCHITECTURE

Use PostgreSQL with Prisma.

All primary keys should use UUIDs. Monetary values must use DECIMAL types. Use foreign keys, database constraints, indexes and transactions.

## 15.1 Core tables

- users
- employees
- departments
- designations
- teams
- roles
- permissions
- role_permissions
- user_roles
- employee_reporting_managers
- company_settings
- office_locations

## 15.2 Attendance tables

- work_shifts
- holidays
- qr_sessions
- attendance_sessions
- attendance_events
- attendance_daily_summaries
- attendance_adjustments
- attendance_exceptions
- break_records

Original attendance events must remain immutable.

## 15.3 Leave tables

- leave_types
- leave_balances
- leave_applications
- leave_approvals
- leave_balance_transactions

## 15.4 Salary and payroll tables

- employee_salary_structures
- salary_components
- salary_structure_items
- payroll_policies
- employee_incentives
- payroll_runs
- payroll_items
- payroll_adjustments
- employee_bank_accounts
- payslips
- payroll_payments

Salary structures and policies must retain historical versions.

## 15.5 Resignation tables

- resignations
- notice_periods
- exit_checklists
- exit_checklist_items
- employee_clearances

## 15.6 Document and asset tables

- employee_documents
- document_categories
- company_assets
- asset_assignments

## 15.7 Notifications and auditing

- notifications
- notification_templates
- audit_logs
- login_history
- background_job_logs

## 15.8 Database integrity

- Unique employee IDs.
- Unique daily attendance summaries per employee/date.
- Foreign-key integrity.
- Valid salary effective-date ranges.
- No overlapping active salary versions.
- Immutable attendance events.
- Transaction-safe payroll calculations.
- Idempotent payment and approval operations.
- Audit history for sensitive changes.

# 16. API ARCHITECTURE

All REST APIs use `/api/v1`.

## Authentication
- POST `/auth/login`
- POST `/auth/logout`
- POST `/auth/forgot-password`
- POST `/auth/reset-password`
- GET `/auth/me`
- POST `/auth/mfa/verify`

## Employees
- GET `/employees`
- POST `/employees`
- GET `/employees/:id`
- PATCH `/employees/:id`
- POST `/employees/:id/activate`
- POST `/employees/:id/deactivate`
- GET `/employees/:id/documents`
- POST `/employees/:id/documents`

## Attendance
- POST `/attendance/qr/challenge`
- POST `/attendance/qr/verify`
- POST `/attendance/check-in`
- POST `/attendance/check-out`
- GET `/attendance/daily`
- GET `/attendance/monthly`
- GET `/attendance/exceptions`
- POST `/attendance/corrections`
- POST `/attendance/exceptions/:id/review`
- GET `/attendance/four-day-alerts`

## Leave
- POST `/leave/applications`
- GET `/leave/applications`
- GET `/leave/applications/:id`
- POST `/leave/applications/:id/manager-decision`
- POST `/leave/applications/:id/hr-decision`
- GET `/leave/balances`
- GET `/leave/calendar`

## Salary and incentives
- GET `/employees/:id/salary`
- POST `/employees/:id/salary`
- GET `/employees/:id/salary/history`
- POST `/incentives`
- GET `/incentives`
- POST `/incentives/:id/approve`
- POST `/incentives/:id/reject`

## Payroll
- POST `/payroll/runs`
- GET `/payroll/runs`
- GET `/payroll/runs/:id`
- POST `/payroll/runs/:id/calculate`
- POST `/payroll/runs/:id/validate`
- POST `/payroll/runs/:id/approve`
- POST `/payroll/runs/:id/lock`
- POST `/payroll/runs/:id/mark-paid`
- GET `/payroll/employee/:id`
- GET `/payroll/employee/:id/payslips`

## Resignation
- POST `/resignations`
- GET `/resignations`
- GET `/resignations/:id`
- POST `/resignations/:id/decision`
- GET `/resignations/:id/exit-checklist`

## Administration
- GET `/settings`
- PATCH `/settings`
- GET `/audit-logs`
- GET `/reports/attendance`
- GET `/reports/payroll`
- GET `/reports/employees`

Every endpoint must enforce server-side permissions, input validation and audit logging as appropriate.

# 17. NEXT.JS APPLICATION ARCHITECTURE

Use one Next.js application for the frontend and backend.

**Technology:**

- Next.js App Router.
- TypeScript.
- React.
- Tailwind CSS.
- PostgreSQL.
- Prisma ORM.
- Secure authentication/session library.
- Zod validation.
- Cloudflare R2 SDK.
- PDF generation library.
- PWA support.

Do not create a separate NestJS backend.

## 17.1 Suggested folder structure

```text
mysiqra-hrms/
├── public/
│   ├── logo/
│   └── icons/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── forgot-password/
│   │   ├── (dashboard)/
│   │   │   ├── admin/
│   │   │   ├── hr/
│   │   │   ├── manager/
│   │   │   └── employee/
│   │   ├── attendance/
│   │   │   └── scan/
│   │   ├── api/
│   │   │   └── v1/
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── dashboard/
│   │   ├── attendance/
│   │   ├── payroll/
│   │   └── forms/
│   ├── services/
│   │   ├── employee.service.ts
│   │   ├── attendance.service.ts
│   │   ├── payroll.service.ts
│   │   ├── incentive.service.ts
│   │   ├── leave.service.ts
│   │   └── resignation.service.ts
│   ├── lib/
│   │   ├── auth/
│   │   ├── prisma/
│   │   ├── r2/
│   │   ├── permissions/
│   │   ├── validation/
│   │   └── security/
│   ├── hooks/
│   ├── types/
│   └── middleware.ts
├── Dockerfile
├── docker-compose.yml
├── next.config.ts
├── package.json
└── tsconfig.json
```

## 17.2 Development principles

- Use Server Components by default.
- Use Client Components for QR camera, GPS and interactive forms.
- Use Route Handlers for REST APIs.
- Use Server Actions for suitable internal mutations.
- Keep Prisma on the server.
- Centralize business logic in services.
- Keep payroll calculations outside UI components.
- Enforce permissions on every sensitive server operation.
- Use database transactions for payroll and attendance updates.

# 18. CLOUDFLARE R2 STORAGE

Use a private R2 bucket for:

- Employee documents.
- Payslips.
- Appointment letters.
- Resignation documents.
- Supporting leave documents.
- Company policies.
- Other HR files.

Requirements:

- Private bucket.
- Short-lived signed URLs.
- File type validation.
- File size limits.
- Access permissions.
- File metadata in PostgreSQL.
- Audit logs for sensitive downloads.
- Secure deletion and retention policies.

# 19. ORACLE CLOUD DEPLOYMENT

## 19.1 Server environment

Use Oracle Cloud Infrastructure Ampere A1 ARM64 where eligible capacity and quotas are available.

Operating system: Ubuntu ARM64.

Deployment components:

- Docker.
- Docker Compose.
- Next.js application.
- PostgreSQL.
- Nginx.
- HTTPS.
- Cloudflare DNS.
- Cloudflare security services.
- Cloudflare R2.

## 19.2 Domain

Primary application:

`https://hr.mysiqra.com`

## 19.3 Deployment requirements

- Production Docker image.
- ARM64-compatible dependencies.
- Nginx reverse proxy.
- HTTPS.
- PostgreSQL not publicly exposed.
- Environment variables stored securely.
- Database migrations.
- Database backup automation.
- Restore testing.
- Application health checks.
- Resource monitoring.
- Error logging.
- Secure deployment process.

Oracle free-tier availability and quotas must be checked during deployment. Backups must not rely only on the same VM.

# 20. SECURITY AND DATA PRIVACY

Requirements:

- Password hashing using Argon2id.
- HTTPS everywhere.
- Secure session cookies.
- Admin MFA.
- Role-based access control.
- Server-side authorization.
- Encrypted sensitive bank data.
- Masked bank account numbers.
- Private document storage.
- Short-lived file links.
- Rate limiting.
- CSRF protection.
- XSS prevention.
- SQL injection prevention.
- QR replay protection.
- Immutable attendance events.
- Audit logs.
- Secure account deactivation.
- Data retention policies.
- Privacy notice and employee consent where required.

Never store banking PINs, OTPs or online banking passwords.

GPS must be accessed only during an attendance scan. No background or continuous tracking.

# 21. INDIAN PAYROLL AND EMPLOYMENT COMPLIANCE

The system must support configurable calculations and records for applicable:

- Provident Fund (PF).
- Employee State Insurance (ESI).
- Professional Tax.
- Tax Deducted at Source (TDS).
- Gratuity.
- Applicable wage and leave rules.
- Karnataka employment and establishment requirements.
- Applicable data protection and privacy requirements.

Rates, thresholds, eligibility and effective dates must be configurable and maintained through reviewed payroll policy versions.

Do not hardcode statutory percentages or assume every employee has the same eligibility.

The final salary structure, minimum wage compliance, deductions, working-hour policies and leave policies must be reviewed by a qualified Indian payroll professional before production payroll activation.

# 22. BRAND AND USER INTERFACE

MYSIQRA brand direction: modern luxury with timeless elegance.

## Brand colours

- Primary gold: `#D4A54A`
- Matte black: `#151515`
- Ivory: `#FDF8F0`
- Light background: `#F7F7F5`
- Primary text: `#222222`
- Secondary text: `#777777`

## Interface

- Light mode as default.
- Optional dark mode.
- Clean dashboard layout.
- Responsive desktop sidebar.
- Mobile-friendly navigation.
- Consistent typography.
- Accessible colour contrast.
- Clear status indicators.
- Professional tables and reports.
- MYSIQRA branding and logo.

The interface should be professional and operational rather than overly decorative.

# 23. TESTING AND ACCEPTANCE CRITERIA

## Authentication
- Correct login.
- Incorrect password rejection.
- Password reset.
- Role-based access.
- Session expiry.
- Unauthorized access prevention.

## Employee management
- Create employee.
- Generate unique employee ID.
- Assign manager.
- Upload documents.
- Change employment status.
- Preserve history.

## Attendance
- Valid QR check-in.
- Valid QR check-out.
- GPS within 100 metres.
- GPS outside permitted radius.
- GPS accuracy validation.
- Expired QR challenge.
- Duplicate scan.
- Missing checkout.
- Four consecutive missing check-outs.
- HR attendance correction.
- Immutable original events.

## Salary and incentives
- Correct salary version.
- Correct scheduled working days.
- Correct hourly rate.
- Correct payable hours.
- Full-day threshold.
- Half-day threshold.
- Grace-period classification.
- Incentive pending status.
- Incentive approval.
- No duplicate deduction.
- Payroll adjustment audit.

## Leave
- Employee leave submission.
- Manager approval.
- HR final approval.
- Rejection.
- Leave balance updates.
- Overlapping request validation.

## Payroll
- Monthly payroll calculation.
- Attendance-linked earnings.
- Approved incentives.
- Applicable statutory deductions.
- Payroll review.
- Payroll approval.
- Payroll lock.
- Payslip generation.
- Payment recording.
- Post-approval correction.

## Resignation
- Employee submission.
- Manager feedback.
- HR review.
- Admin decision.
- Notice-period calculation.
- Exit checklist.
- Account deactivation.

## Security
- RBAC tests.
- Bank data access restrictions.
- Document access restrictions.
- API validation.
- Rate limiting.
- QR replay prevention.
- Audit-log verification.

# 24. DEVELOPMENT PHASES

## Phase 1 — Foundation
- Next.js setup.
- PostgreSQL setup.
- Prisma setup.
- Authentication.
- RBAC.
- Company settings.
- Dashboard layouts.

## Phase 2 — Employee Management
- Employee directory.
- Employee profiles.
- Departments.
- Designations.
- Reporting managers.
- Employee documents.

## Phase 3 — QR/GPS Attendance
- Office QR setup.
- QR challenge validation.
- GPS validation.
- Check-in and checkout.
- Attendance events.
- Attendance summaries.

## Phase 4 — Working Hours and Exceptions
- Working-hour calculation.
- Grace rules.
- Full-day and half-day classification.
- Missing checkout alerts.
- Four-day exception workflow.
- Attendance corrections.

## Phase 5 — Leave Management
- Leave types.
- Leave balances.
- Employee leave requests.
- Manager approval.
- HR approval.
- Leave reports.

## Phase 6 — Incentives and Salary
- Salary structures.
- Salary history.
- Hourly rate engine.
- Incentive management.
- Incentive approval.
- Salary calculation tests.

## Phase 7 — Payroll
- Monthly payroll.
- Attendance-linked earnings.
- Statutory calculations.
- Payroll approvals.
- Payroll locking.
- Payslips.
- Payment records.

## Phase 8 — Resignation and Assets
- Resignation workflow.
- Notice period.
- Exit checklists.
- Asset allocation.
- Asset returns.
- Employee clearance.

## Phase 9 — Notifications and Reports
- Email and in-app notifications.
- Attendance alerts.
- Leave reminders.
- Payroll notifications.
- HR reports.
- Export functionality.

## Phase 10 — Security and Production
- Security audit.
- Permission testing.
- Backup verification.
- Performance testing.
- Docker deployment.
- Oracle Cloud deployment.
- Production domain.
- Documentation and handover.

# 25. DEVELOPER HANDOVER REQUIREMENTS

The development team must deliver:

1. Complete Next.js source code.
2. PostgreSQL database schema.
3. Prisma migrations.
4. Seed data and role setup.
5. Authentication and RBAC.
6. Admin dashboard.
7. HR dashboard.
8. Team Manager dashboard.
9. Employee dashboard.
10. QR/GPS attendance system.
11. Working-hours and attendance engine.
12. Salary and incentive engine.
13. Payroll management.
14. Payslip generation.
15. Leave management.
16. Resignation and exit management.
17. Employee document management.
18. Company asset management.
19. Notification system.
20. Reports and exports.
21. API documentation.
22. Unit and integration tests.
23. Docker deployment configuration.
24. Oracle Cloud deployment.
25. Cloudflare R2 configuration.
26. Backup and recovery documentation.
27. Admin and HR user manuals.
28. Production handover documentation.

# 26. DEFINITION OF DONE

The MYSIQRA HRMS is considered ready for production when:

- All four roles function correctly.
- All protected operations enforce server-side permissions.
- Employees can complete secure QR/GPS attendance.
- Working hours are calculated correctly.
- Attendance exceptions are reviewable.
- The four-day missing-checkout alert works.
- HR and Admin can manage authorized incentives.
- Salary is calculated using the configured hourly formula.
- Payroll has a review and approval workflow.
- Payslips are secure and accessible to the correct employees.
- Leave approvals follow Manager → HR.
- Resignation and exit workflows function.
- All sensitive operations are audited.
- Backups and restoration are tested.
- The application is deployed securely on the production environment.
- User and developer documentation is handed over.

---

**END OF MYSIQRA HRMS MASTER PRD — VERSION 2.0**
