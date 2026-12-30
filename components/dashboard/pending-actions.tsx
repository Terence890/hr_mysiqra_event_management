import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Calendar03Icon, Clock01Icon, Money01Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PendingAction } from "./types";

function tagStyles(tone: PendingAction["tagTone"]) {
  switch (tone) {
    case "gold": return "bg-gold/12 text-gold-dark dark:text-gold-light border-gold/20";
    case "danger": return "bg-rose-500/12 text-rose-700 dark:text-rose-400 border-rose-500/20";
    case "warn": return "bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/20";
    default: return "bg-muted text-muted-foreground border-border";
  }
}

function iconFor(tag: string) {
  if (tag === "Leave") return Calendar03Icon;
  if (tag === "Attendance") return Clock01Icon;
  if (tag === "Incentive") return Money01Icon;
  return Wallet01Icon;
}

export function PendingActions({ items, title = "Pending actions", description = "Items that need your review" }: { items: PendingAction[]; title?: string; description?: string }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-border/70 px-5 py-5">
        <div>
          <CardTitle className="font-heading text-lg font-semibold text-foreground">{title}</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <span className="grid size-8 place-items-center rounded-lg bg-gold/10 text-sm font-semibold text-gold-dark ring-1 ring-gold/20 dark:text-gold-light">{items.length}</span>
      </CardHeader>
      <CardContent className="p-0">
        <ul className="divide-y divide-border/70">
          {items.map((item) => (
            <li key={item.title + item.meta} className="flex items-start gap-3 px-5 py-4">
              <div className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-muted/80 text-muted-foreground ring-1 ring-border/70">
                <HugeiconsIcon icon={iconFor(item.tag)} size={17} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <span className={cn("shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-medium", tagStyles(item.tagTone))}>{item.tag}</span>
                </div>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.meta}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="border-t border-border/70 p-4">
          <button className="inline-flex items-center gap-2 text-sm font-medium text-gold-dark hover:text-gold dark:text-gold-light">
            View all approvals <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

