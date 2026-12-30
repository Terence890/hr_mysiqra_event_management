"use client";

import { useActionState } from "react";
import { uploadDocumentAction, type DocState } from "@/app/actions/documents";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Opt = { id: string; label: string };
const initial: DocState = { ok: false };
const types = ["OFFER_LETTER","ID_PROOF","CONTRACT","CERTIFICATE","POLICY","PAYSLIP","OTHER"];

export function DocumentUploadForm({ employees, canManage }: { employees: Opt[]; canManage: boolean }) {
  const [state, action, pending] = useActionState(uploadDocumentAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Upload document</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Upload employee documents to Cloudflare R2.</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          {canManage ? (
            <div className="space-y-2 sm:col-span-2">
              <Label>Employee</Label>
              <Select name="employeeId">
                <SelectTrigger className="w-full"><SelectValue placeholder="Select employee (optional for company doc)" /></SelectTrigger>
                <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={e.id}>{e.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ) : null}
          <div className="space-y-2"><Label>Title</Label><Input name="title" required placeholder="Offer letter / ID proof" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select name="type" defaultValue="OTHER">
              <SelectTrigger className="w-full"><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent>{types.map((t) => <SelectItem key={t} value={t}>{t.replaceAll("_"," ")}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2"><Label>File</Label><Input name="file" type="file" required className="h-11 rounded-xl bg-background/60 file:mr-3 file:rounded-md file:border-0 file:bg-gold/15 file:px-3 file:py-1 file:text-xs file:font-medium file:text-gold-dark dark:file:text-gold-light" /></div>
          <label className="flex items-center gap-2 text-sm text-muted-foreground sm:col-span-2"><input type="checkbox" name="isConfidential" defaultChecked className="size-4 accent-[var(--gold)]" /> Confidential (restricted access)</label>
          <div className="sm:col-span-2"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Uploading..." : "Upload document"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
