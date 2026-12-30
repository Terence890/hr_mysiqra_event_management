import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

const highlights = [
  "QR + GPS attendance verification",
  "Role-based access for Founder, HR, Manager & Employee",
  "Payroll, leave, and HR operations in one place",
];

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="brand-glow relative hidden border-r border-border/70 bg-sidebar px-8 py-8 lg:flex lg:flex-col lg:justify-between xl:px-14">
          <div>
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-2xl bg-gold text-[#1A1408] shadow-[0_0_0_1px_rgba(212,165,74,0.35),0_10px_28px_rgba(212,165,74,0.22)]">
                <span className="font-heading text-xl font-bold">M</span>
              </div>
              <div>
                <p className="font-heading text-base font-semibold tracking-[0.2em]">MYSIQRA</p>
                <p className="mt-1 text-[10px] font-medium tracking-[0.28em] text-muted-foreground">HRMS</p>
              </div>
            </div>

            <div className="mt-20 max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/8 px-3 py-1 text-[11px] font-medium tracking-wide text-gold-dark dark:text-gold-light">
                <span className="size-1.5 rounded-full bg-gold" />
                MYSIQRA Event Productions
              </p>
              <h1 className="mt-6 font-heading text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
                People operations,
                <span className="block text-gold">built for clarity.</span>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground">
                Manage attendance, payroll, leave, and employee records with a secure, role-based HR system.
              </p>

              <div className="mt-10 space-y-4">
                {highlights.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-1 grid size-5 place-items-center rounded-full bg-gold/15 text-gold ring-1 ring-gold/20">
                      <svg viewBox="0 0 20 20" fill="currentColor" className="size-3.5" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.42 0l-3-3a1 1 0 111.42-1.42l2.29 2.29 6.79-6.79a1 1 0 011.42 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <p className="text-sm leading-6 text-foreground/85">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gold/15 bg-card/40 p-5 backdrop-blur-sm">
            <p className="text-sm font-medium text-foreground">Secure by design</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Server-side authentication, role permissions, and audit-ready HR workflows.
            </p>
          </div>
        </section>

        <section className="flex items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="grid size-10 place-items-center rounded-xl bg-gold text-[#1A1408]">
                <span className="font-heading text-lg font-bold">M</span>
              </div>
              <div>
                <p className="font-heading text-sm font-semibold tracking-[0.18em]">MYSIQRA</p>
                <p className="mt-0.5 text-[10px] tracking-[0.24em] text-muted-foreground">HRMS</p>
              </div>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card/80 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.08)] backdrop-blur-sm dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-8">
              <div className="mb-7">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">
                  SECURE ACCESS
                </p>
                <h2 className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{subtitle}</p>
              </div>
              {children}
              <div className="mt-6">{footer}</div>
            </div>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              © 2026 MYSIQRA Event Productions. Authorized personnel only.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
