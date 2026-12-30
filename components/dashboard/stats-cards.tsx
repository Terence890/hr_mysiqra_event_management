import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { Stat } from "./types";

function toneIconWrap(tone: Stat["tone"]) {
  switch (tone) {
    case "gold": return "bg-gold/12 text-gold ring-1 ring-gold/20";
    case "success": return "bg-emerald-500/12 text-emerald-500 ring-1 ring-emerald-500/20";
    case "warn": return "bg-amber-500/12 text-amber-500 ring-1 ring-amber-500/20";
    default: return "bg-muted text-muted-foreground ring-1 ring-border";
  }
}

export function StatsCards({ items }: { items: Stat[] }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((stat) => (
        <Card key={stat.label} className="group relative overflow-hidden border-border/80 bg-card/80 py-0 shadow-none backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-gold/25">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <div className="mt-3 flex items-end gap-2">
                  <span className="font-heading text-3xl font-semibold tracking-tight text-foreground">{stat.value}</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{stat.note}</p>
              </div>
              <div className={cn("grid size-11 place-items-center rounded-2xl", toneIconWrap(stat.tone))}>
                <HugeiconsIcon icon={stat.icon} size={20} strokeWidth={1.8} />
              </div>
            </div>
            <div className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-gold/5 opacity-0 blur-2xl transition-opacity group-hover:opacity-100" />
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
