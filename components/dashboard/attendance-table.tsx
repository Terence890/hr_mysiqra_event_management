import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, FilterIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AttendanceRow } from "./types";

function statusStyles(status: string) {
  switch (status) {
    case "Present": return "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    case "Late": return "bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/20";
    case "On leave": return "bg-sky-500/12 text-sky-700 dark:text-sky-400 border-sky-500/20";
    case "Missing checkout": return "bg-rose-500/12 text-rose-700 dark:text-rose-400 border-rose-500/20";
    default: return "bg-muted text-muted-foreground border-border";
  }
}

export function AttendanceTable({ rows, title = "Today's attendance", description = "Live office check-ins verified by QR and GPS." }: { rows: AttendanceRow[]; title?: string; description?: string }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="flex flex-col gap-4 border-b border-border/70 px-5 py-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="font-heading text-lg font-semibold text-foreground">{title}</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <HugeiconsIcon icon={Search01Icon} size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Filter employee..." className="h-9 w-full rounded-xl border-border bg-background/60 pl-9 text-sm sm:w-[220px]" aria-label="Filter employee" />
          </div>
          <Button variant="outline" size="icon" className="size-9 rounded-xl border-border bg-background/60" aria-label="Filter">
            <HugeiconsIcon icon={FilterIcon} size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="px-5 text-xs font-semibold tracking-wide text-muted-foreground">Employee</TableHead>
                <TableHead className="text-xs font-semibold tracking-wide text-muted-foreground">Department</TableHead>
                <TableHead className="text-xs font-semibold tracking-wide text-muted-foreground">Check in</TableHead>
                <TableHead className="text-xs font-semibold tracking-wide text-muted-foreground">Check out</TableHead>
                <TableHead className="text-xs font-semibold tracking-wide text-muted-foreground">Hours</TableHead>
                <TableHead className="px-5 text-right text-xs font-semibold tracking-wide text-muted-foreground">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="border-border/60 hover:bg-gold/[0.03]">
                  <TableCell className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9 rounded-xl after:rounded-xl"><AvatarFallback className="rounded-xl bg-muted text-[11px] font-semibold text-foreground">{row.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}</AvatarFallback></Avatar>
                      <div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{row.name}</p><p className="text-xs text-muted-foreground">{row.id}</p></div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.dept}</TableCell>
                  <TableCell className="text-sm tabular-nums text-foreground/90">{row.checkIn}</TableCell>
                  <TableCell className="text-sm tabular-nums text-foreground/90">{row.checkOut}</TableCell>
                  <TableCell className="text-sm tabular-nums text-muted-foreground">{row.hours}</TableCell>
                  <TableCell className="px-5 text-right"><span className={cn("inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-medium", statusStyles(row.status))}>{row.status}</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border/70 px-5 py-4">
          <p className="text-xs text-muted-foreground">Showing 5 of 48 employees</p>
          <button className="inline-flex items-center gap-2 text-sm font-medium text-gold-dark hover:text-gold dark:text-gold-light">Open attendance <HugeiconsIcon icon={ArrowRight01Icon} size={16} /></button>
        </div>
      </CardContent>
    </Card>
  );
}

