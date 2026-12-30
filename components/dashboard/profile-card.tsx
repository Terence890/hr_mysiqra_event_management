"use client";

import { useActionState } from "react";
import { uploadAvatarAction, type AvatarState } from "@/app/actions/profile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { DashboardUser } from "./types";

type EmployeeProfile = {
  employeeCode: string; firstName: string; lastName: string; personalEmail: string | null; workEmail: string | null;
  phone: string | null; department: string | null; designation: string | null; manager: string | null; status: string; dateOfJoining: string;
} | null;

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="min-w-0 rounded-xl border border-border/70 bg-background/40 p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1.5 break-words text-sm font-medium text-foreground">{value || "—"}</p>
    </div>
  );
}

const initial: AvatarState = { ok: false };

export function ProfileCard({ user, employee }: { user: DashboardUser; employee: EmployeeProfile }) {
  const [state, action, pending] = useActionState(uploadAvatarAction, initial);

  return (
    <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
      <Card className="border-border/80 bg-card/80 py-0 shadow-none">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col items-center text-center">
            <Avatar className="size-24 rounded-3xl after:rounded-3xl ring-1 ring-gold/20">
              {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.name} className="rounded-3xl object-cover" /> : null}
              <AvatarFallback className="rounded-3xl bg-gold/15 text-2xl font-semibold text-gold-dark dark:text-gold-light">{user.initials}</AvatarFallback>
            </Avatar>
            <h2 className="mt-4 font-heading text-xl font-semibold text-foreground">{user.name}</h2>
            <p className="mt-1 max-w-full break-all text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Badge className="rounded-lg border border-gold/20 bg-gold/10 text-gold-dark dark:text-gold-light">{user.roleLabel}</Badge>
              {employee ? <Badge className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">{employee.status}</Badge> : null}
            </div>
          </div>

          <form action={action} className="mt-6 space-y-3 border-t border-border/70 pt-5">
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Profile photo</p>
              <Input name="avatar" type="file" accept="image/*" className="h-10 rounded-xl bg-background/60 file:mr-3 file:rounded-md file:border-0 file:bg-gold/10 file:px-2 file:py-1 file:text-xs file:font-medium file:text-gold-dark dark:file:text-gold-light" />
              <p className="text-xs text-muted-foreground">JPG/PNG, max 2MB.</p>
            </div>
            {state.message ? <p className={`text-xs ${state.ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>{state.message}</p> : null}
            <Button type="submit" disabled={pending} variant="outline" className="w-full rounded-xl border-border bg-background/60">
              {pending ? "Uploading..." : "Upload photo"}
            </Button>
          </form>

          <div className="mt-6 space-y-3 border-t border-border/70 pt-5 text-sm">
            <div className="flex items-center justify-between gap-4"><span className="text-muted-foreground">Employee code</span><span className="font-medium text-foreground">{employee?.employeeCode ?? "—"}</span></div>
            <div className="flex items-center justify-between gap-4"><span className="text-muted-foreground">Department</span><span className="text-right font-medium text-foreground">{employee?.department ?? "—"}</span></div>
            <div className="flex items-center justify-between gap-4"><span className="text-muted-foreground">Designation</span><span className="text-right font-medium text-foreground">{employee?.designation ?? "—"}</span></div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card/80 py-0 shadow-none">
        <CardHeader className="border-b border-border/70 px-5 py-5">
          <CardTitle className="font-heading text-lg font-semibold">Personal & work details</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Information managed by Admin/HR. You can upload your profile photo here.</p>
        </CardHeader>
        <CardContent className="p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="First name" value={employee?.firstName} />
            <Row label="Last name" value={employee?.lastName} />
            <Row label="Work email" value={employee?.workEmail ?? user.email} />
            <Row label="Personal email" value={employee?.personalEmail} />
            <Row label="Phone" value={employee?.phone} />
            <Row label="Date of joining" value={employee?.dateOfJoining} />
            <Row label="Reporting manager" value={employee?.manager} />
            <Row label="Role" value={user.roleLabel} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
