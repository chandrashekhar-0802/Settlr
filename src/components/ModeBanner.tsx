"use client";

import Link from "next/link";
import { useSettlr } from "@/lib/store";

/** Always tells visitors where their data lives. No accounts: plans are saved in this browser. */
export function ModeBanner() {
  const { connected, ready } = useSettlr();
  if (!ready) return null;
  return (
    <div className={`px-4 py-2 text-center text-xs font-medium ${connected ? "bg-blue-soft text-navy" : "bg-sun-soft text-[#6b4f08]"}`} role="note">
      {connected ? (
        <>No sign-up needed. Your plan, checklist and saved items are kept in this browser on this device.</>
      ) : (
        <>
          <strong>Demo mode</strong> — sample listings; your plan is saved only in this browser.
        </>
      )}{" "}
      <Link href="/help#data" className="underline underline-offset-2">
        Learn more
      </Link>
    </div>
  );
}
