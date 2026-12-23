"use client";

import { useEffect, useState } from "react";
import styles from "./HolidayPartyWelcome.module.css";
import Link from "next/link";
import { RotateCcw, X } from "lucide-react";

const DISMISSED = "fh-holiday-2026-dismissed";
const PLAYED = "fh-holiday-2026-santa-played";

export default function HolidayPartyWelcome() {
  const [closed, setClosed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [play, setPlay] = useState(0);

  useEffect(() => {
    const refresh = () => {
      const now = Date.now();
      const inSeason = now >= Date.parse("2026-11-01T00:00:00-05:00") &&
        now < Date.parse("2027-01-01T00:00:00-06:00");
      let dismissed = false;
      let played = true;
      try {
        dismissed = sessionStorage.getItem(DISMISSED) === "1";
        played = sessionStorage.getItem(PLAYED) === "1";
        if (inSeason && !dismissed) sessionStorage.setItem(PLAYED, "1");
      } catch { /* The invitation still works when browser storage is unavailable. */ }
      setVisible(inSeason && !dismissed);
      if (!played && inSeason && !dismissed) setPlay(1);
    };
    refresh();
    const interval = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  function dismiss() {
    setClosed(true);
    try { sessionStorage.setItem(DISMISSED, "1"); } catch { /* Optional persistence. */ }
  }

  if (closed || !visible) return null;

  return (
    <section aria-labelledby="holiday-party-heading" className={styles.wrap}>
      <div className={styles.banner}>
        <div key={play} aria-hidden="true" className={play ? styles.play : undefined}>
          <div className={styles.snow} />
          <div className={styles.chev} />
        </div>
        <h2 id="holiday-party-heading">Your holiday party starts here</h2>
        <Link href="/host/create" data-cta="holiday_create_event" className={styles.cta}>
          Create your event <span aria-hidden="true">→</span>
        </Link>
        <button type="button" onClick={() => setPlay(value => value + 1)}
          aria-label="Replay Chev’s holiday animation" className={styles.replay}>
          <RotateCcw size={15} aria-hidden="true" />
        </button>
        <button type="button" onClick={dismiss} aria-label="Dismiss holiday party invitation" className={styles.close}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
