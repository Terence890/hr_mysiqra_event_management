# MYSIQRA HRMS Deployment (Oracle / Docker)

## 1. Prerequisites
- Node.js 20+ (for local build) or Docker
- PostgreSQL database
- Cloudflare R2 bucket (for avatars/documents/payslips)
- SMTP (Brevo recommended)
- Domain + HTTPS (Nginx/Caddy/Oracle LB)

## 2. Environment
Copy `.env.example` to `.env` and set real values:

- `APP_URL=https://hr.mysiqra.com`
- `NEXT_PUBLIC_APP_URL=https://hr.mysiqra.com`
- `DATABASE_URL=postgresql://...`
- `AUTH_SECRET=<long-random-secret>`
- `CRON_SECRET=<long-random-secret>`
- `R2_*` (Cloudflare R2)
- `SMTP_*` (Brevo: `smtp-relay.brevo.com`, port `587`)

## 3. Database
```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed   # optional (creates founder/employee demo accounts)
```

## 4. Docker (recommended)
```bash
docker compose up -d --build
```
The app runs with Next.js standalone output (`next.config.ts` -> `output: "standalone"`).

## 5. Nginx (example)
Proxy `hr.mysiqra.com` to `http://127.0.0.1:3000` and enable HTTPS (Let's Encrypt).

## 6. Cron (attendance automation)
Schedule daily after office hours:
```bash
30 18 * * * curl -H "Authorization: Bearer $CRON_SECRET" https://hr.mysiqra.com/api/cron/attendance
```
This marks absences/on-leave and flags missing checkouts (skips weekends/holidays).

## 7. Health check
- `GET /api/health` -> `{ ok: true }`

## 8. Backups / Monitoring
- Enable daily PostgreSQL backups (managed DB snapshots or `pg_dump`)
- Back up R2 bucket lifecycle/policy as needed
- Monitor `/api/health`, container logs, and cron job success
- Rotate `AUTH_SECRET`/SMTP/R2 secrets carefully (rotating AUTH_SECRET invalidates sessions)

## 9. Post-deploy checklist
- Login as Founder/Admin
- Configure Office Location (`/dashboard/settings/attendance`)
- Configure Attendance Rules/Holidays (`/dashboard/settings/rules`)
- Configure Leave Types (`/dashboard/settings/leave`)
- Configure Payroll Rules (`/dashboard/settings/payroll`)
- Test employee creation email, password reset, QR check-in, payroll PDF download
