"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, BellRing, Heart, X } from "lucide-react";
import { useAlerts } from "@/lib/alerts";
import { timeAgo } from "@/lib/market/format";

/**
 * Navbar alerts center: badge with unseen count, panel listing real
 * sale/offer/price-change/listing events for watched items, watched collections (incl. floor drops) or owned items.
 * Browser notifications are opt-in and only fire while the site is open —
 * there is no push server, and the panel says so.
 */
export function AlertsButton({ account }: { account: string | null }) {
  const { alerts, unseenCount, markAllSeen, notifyPermission, requestNotifications } = useAlerts(account);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Every close path marks alerts seen: toggle, close button, Escape,
  // outside click, and following any link out of the panel.
  function closePanel(restoreFocus = false) {
    markAllSeen();
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }
  const closePanelRef = useRef(closePanel);
  useEffect(() => { closePanelRef.current = closePanel; });

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closePanelRef.current(true);
    }
    function onClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        // Non-modal popover: no focus trap, but closing must not drop
        // keyboard focus to <body> when it was inside the panel.
        const focusInside = ref.current.contains(document.activeElement);
        closePanelRef.current(focusInside);
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={unseenCount > 0 ? `Alerts, ${unseenCount} unseen` : "Alerts"}
        aria-haspopup="dialog"
        aria-controls="navbar-alerts-panel"
        aria-expanded={open}
        onClick={() => {
          if (open) closePanel();
          else setOpen(true);
        }}
        className="focus-ring relative inline-flex h-10 w-10 items-center justify-center rounded-full text-body transition hover:bg-paper/[.06] hover:text-paper sm:h-11 sm:w-11"
      >
        <Bell size={18} aria-hidden="true" />
        {unseenCount > 0 ? (
          <span className="num absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-paper px-1 text-[10px] font-bold text-ink">
            {unseenCount > 9 ? "9+" : unseenCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div id="navbar-alerts-panel" className="fixed inset-x-3 top-[56px] z-[100] max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border border-line bg-ink p-4 shadow-[0_24px_60px_rgba(0,0,0,.5)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+8px)] sm:max-h-[calc(100dvh-76px)] sm:w-[340px]" role="dialog" aria-label="Alerts">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[14px] font-semibold text-paper">Alerts</p>
            <span className="flex items-center gap-1">
            <Link href="/watchlist/" onClick={() => closePanel()} className="focus-ring inline-flex h-11 items-center gap-1.5 text-[12px] font-medium text-mute hover:text-paper">
              <Heart size={14} aria-hidden="true" /> Watchlist
            </Link>
            <button ref={closeRef} type="button" aria-label="Close alerts" onClick={() => closePanel(true)} className="focus-ring grid h-11 w-11 place-items-center rounded-full text-mute hover:text-paper"><X size={16} aria-hidden="true" /></button>
            </span>
          </div>
          {alerts.length === 0 ? (
            <p className="mt-2 text-[12.5px] leading-6 text-mute">
              No sales, offers, price changes or floor drops on watched items/collections or owned items in
              the recent activity window. Heart an item to start watching it.
            </p>
          ) : (
            <ul className="mt-2 max-h-[280px] divide-y divide-line overflow-y-auto">
              {alerts.slice(0, 20).map((alert) => (
                <li key={alert.id}>
                  <Link
                    href={"/items/" + encodeURIComponent(alert.itemId) + "/"}
                    onClick={() => closePanel()}
                    className="focus-ring flex min-h-11 items-center justify-between gap-3 py-2 text-[12.5px] leading-5 text-body hover:text-paper"
                  >
                    <span className="min-w-0 break-words">
                      {alert.text}
                      <span className="ml-1.5 text-[10px] uppercase tracking-[.12em] text-faint">
                        {alert.floorDrop ? "Floor drop" : alert.reason === "yours" ? "Yours" : alert.reason === "collection" ? "Collection" : "Watched"}
                      </span>
                    </span>
                    <span className="num shrink-0 text-[11px] text-faint">{timeAgo(alert.at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 border-t border-line pt-3">
            {notifyPermission === "granted" ? (
              <p className="flex items-center gap-1.5 text-[11.5px] leading-5 text-faint">
                <BellRing size={14} aria-hidden="true" /> Browser notifications on — they fire only while PLUCO is open; there is no push server.
              </p>
            ) : notifyPermission === "unsupported" ? (
              <p className="text-[11.5px] leading-5 text-faint">This browser does not support notifications; alerts still appear here.</p>
            ) : notifyPermission === "denied" ? (
              <p className="text-[11.5px] leading-5 text-faint">Notifications are blocked in browser settings; alerts still appear here.</p>
            ) : (
              <button
                type="button"
                onClick={() => void requestNotifications()}
                className="focus-ring inline-flex h-11 items-center gap-1.5 rounded-full border border-line-strong px-4 text-[12px] font-semibold text-paper"
              >
                <BellRing size={14} aria-hidden="true" /> Notify me while PLUCO is open
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
