"use client";
import { Button } from "@/components/ui/button";

export function PrintButton() {
  return <Button onClick={() => window.print()} className="rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">Print / Save PDF</Button>;
}
