"use client";
import { useActionState } from "react";
import { updateBankDetailsAction, type BankState } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: BankState = { ok: false };
type Props = { bankName?: string | null; bankAccountName?: string | null; bankAccountNumber?: string | null; bankIfsc?: string | null };

export function BankDetailsForm({ bankName, bankAccountName, bankAccountNumber, bankIfsc }: Props) {
  const [state, action, pending] = useActionState(updateBankDetailsAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Bank details</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Add your bank account details for payroll.</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label>Bank name</Label><Input name="bankName" defaultValue={bankName ?? ""} className="h-11 rounded-xl bg-background/60" placeholder="Bank name" /></div>
          <div className="space-y-2"><Label>Account holder name</Label><Input name="bankAccountName" defaultValue={bankAccountName ?? ""} className="h-11 rounded-xl bg-background/60" placeholder="Account holder name" /></div>
          <div className="space-y-2"><Label>Account number</Label><Input name="bankAccountNumber" defaultValue={bankAccountNumber ?? ""} className="h-11 rounded-xl bg-background/60" placeholder="Account number" /></div>
          <div className="space-y-2"><Label>IFSC code</Label><Input name="bankIfsc" defaultValue={bankIfsc ?? ""} className="h-11 rounded-xl bg-background/60" placeholder="IFSC" /></div>
          <div className="sm:col-span-2"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Saving..." : "Save bank details"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
