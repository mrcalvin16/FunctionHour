"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import styles from "./HolidayPartyWelcome.module.css";

const dismissed = "fh-nye-2027-closed";

export function remaining(now: number) {
  if (now < new Date(2026, 11, 25).getTime() || now >= new Date(2027, 0, 2).getTime()) return null;
  return Math.max(0, Math.ceil((new Date(2027, 0, 1).getTime() - now) / 1000));
}

export default function HolidayPartyWelcome() {
  const [seconds, setSeconds] = useState<number | null>(null);
  const [closed, setClosed] = useState(false);
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    if (closed) return;
    try { if (sessionStorage.getItem(dismissed)) return; } catch { /* Storage is optional. */ }
    const initial = remaining(Date.now());
    setSeconds(initial);
    if (initial === null) return;
    const timer = window.setInterval(() => {
      const next = remaining(Date.now());
      setSeconds(next);
      if (next === null) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [closed]);
  if (closed || seconds === null) return null;

  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return <section className={styles.wrap} aria-label="New Year’s Eve">
    <div className={styles.banner}>
      <div key={replay + "-" + (seconds === 0)} aria-hidden="true" className={styles.sky}>
        {[0,1,2,3].map(i => <span key={i}>{Array.from({length: 14}, (_, n) =>
          <i key={n} style={{transform: "rotate(" + n * 360 / 14 + "deg)"}} />)}</span>)}
      </div>
      <button type="button" className={styles.ball} aria-label="Replay fireworks" onClick={() => setReplay(n => n + 1)}>
        <span key={replay} aria-hidden="true" />
      </button>
      <div className={styles.copy}>
        <h2>{seconds ? "Countdown to 2027" : "Happy New Year!"}</h2>
        <Link href="/host/create" data-cta="holiday_create_event">{seconds ? "Plan your NYE party" : "Host your first event of 2027"} →</Link>
      </div>
      {seconds > 0 && <div role="timer" aria-label="Until midnight in your local time" className={styles.clock}>
        {values.map((value,i) => <div key={i}>{String(value).padStart(2,"0")}<small>{["Days","Hrs","Min","Sec"][i]}</small></div>)}
      </div>}
      <button className={styles.close} type="button" aria-label="Dismiss New Year banner" onClick={() => {
        setClosed(true);
        try { sessionStorage.setItem(dismissed, "1"); } catch { /* Session only. */ }
      }}><X stroke="#fff" size={17} /></button>
    </div>
  </section>;
}
