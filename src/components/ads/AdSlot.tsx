import { useEffect, useRef } from "react";

export const ADSENSE_CLIENT = "ca-pub-4001661802618301";
// Ad unit IDs from AdSense → Ads → By ad unit. Empty = the unit stays hidden.
export const AD_SLOTS = { top: "9742741491", bottom: "3121492827" } as const;

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

export function AdSlot({ slot, className }: { slot: string; className?: string }) {
  const ref = useRef<HTMLModElement>(null);
  useEffect(() => {
    if (!slot || !ref.current || ref.current.dataset["adsbygoogleStatus"]) return;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* ad blocked */ }
  }, [slot]);
  if (!slot) return null;
  return (
    <div className={`mx-auto w-full max-w-6xl overflow-hidden px-4 ${className ?? ""}`} aria-label="Publicidade">
      <ins ref={ref} className="adsbygoogle block w-full" style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
    </div>
  );
}
