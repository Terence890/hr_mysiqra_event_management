"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ReportsPanel({ employeeCount, leaveCount, payrollRunCount }: { employeeCount: number; leaveCount: number; payrollRunCount: number }) {
  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year, setYear] = useState(String(now.getFullYear()));
  const q = `month=${encodeURIComponent(month)}&year=${encodeURIComponent(year)}`;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/80 bg-card/80 py-0 shadow-none"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Active employees</p><p className="mt-2 font-heading text-2xl font-semibold text-foreground">{employeeCount}</p></CardContent></Card>
        <Card className="border-border/80 bg-card/80 py-0 shadow-none"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Leave requests</p><p className="mt-2 font-heading text-2xl font-semibold text-foreground">{leaveCount}</p></CardContent></Card>
        <Card className="border-border/80 bg-card/80 py-0 shadow-none"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Payroll runs</p><p className="mt-2 font-heading text-2xl font-semibold text-foreground">{payrollRunCount}</p></CardContent></Card>
      </div>

      <Card className="border-border/80 bg-card/80 py-0 shadow-none">
        <CardHeader className="border-b border-border/70 px-5 py-5">
          <CardTitle className="font-heading text-lg font-semibold">Export CSV</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Choose month/year and download reports.</p>
        </CardHeader>
        <CardContent className="p-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 max-w-md">
            <div className="space-y-2"><Label>Month</Label><Input type="number" min={1} max={12} value={month} onChange={(e) => setMonth(e.target.value)} className="h-11 rounded-xl bg-background/60" /></div>
            <div className="space-y-2"><Label>Year</Label><Input type="number" min={2024} value={year} onChange={(e) => setYear(e.target.value)} className="h-11 rounded-xl bg-background/60" /></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Button asChild className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark"><Link href={`/api/reports/attendance?${q}`} target="_blank">Download Attendance CSV</Link></Button>
            <Button asChild variant="outline" className="h-11 rounded-xl"><Link href={`/api/reports/leave?year=${encodeURIComponent(year)}`} target="_blank">Download Leave CSV</Link></Button>
            <Button asChild variant="outline" className="h-11 rounded-xl"><Link href={`/api/reports/payroll?${q}`} target="_blank">Download Payroll CSV</Link></Button>
          </div>
          <p className="text-xs text-muted-foreground">Reports are role-protected (Admin/HR/Founder). Payroll export uses the selected month’s generated run.</p>
        </CardContent>
      </Card>
    </div>
  );
}
