"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const KEY = "mysiqra_cookie_consent";

function getCookie(name: string) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((c) => c.startsWith(name + "="));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

function setCookie(name: string, value: string, days = 180) {
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax`;
}

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const accepted = getCookie(KEY) || localStorage.getItem(KEY);
    if (!accepted) setShow(true);
  }, []);

  const accept = () => {
    setCookie(KEY, "accepted");
    localStorage.setItem(KEY, "accepted");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[100] p-3 sm:p-4">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 rounded-2xl border border-border/80 bg-card/95 p-4 shadow-[0_12px_40px_rgba(0,0,0,0.18)] backdrop-blur supports-[backdrop-filter]:bg-card/90 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="pr-2">
          <p className="text-sm font-medium text-foreground">Cookie notice</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">MYSIQRA HRMS uses essential cookies for secure sign-in and session management. By continuing, you accept these cookies.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={accept} className="h-10 rounded-xl bg-gold px-5 text-[#1A1408] hover:bg-gold-dark">Accept cookies</Button>
        </div>
      </div>
    </div>
  );
}
