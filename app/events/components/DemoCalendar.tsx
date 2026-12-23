"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { matchesDiscoveryCity } from "@/lib/discoveryCities";
import type { QuickFilter } from "./ExperienceHero";
import { samples } from "./demoCalendarData";

type Filters = { search: string; category: string; city: string; quickFilter: QuickFilter };

function normalize(text: string) {
  return text.toLowerCase().replace(/&/g, " and ").replace(/[-’']/g, "").replace(/pop up/g, "popup").replace(/bar mitzvahs?/g, "barmitzvah").replace(/parties/g, "party").replace(/festivals/g, "festival").replace(/concerts/g, "concert").replace(/kick back/g, "kickback").replace(/\s+/g, " ").trim();
}

export default function DemoCalendar({ search, category, city, quickFilter }: Filters) {
  const [month, setMonth] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    const timer = window.setInterval(refresh, 60000);
    return () => window.clearInterval(timer);
  }, []);

  if (quickFilter === "tonight" || quickFilter === "weekend") return null;
  const query = normalize(search);
  const matches = samples.filter(event =>
    Date.parse(event.start) > now &&
    matchesDiscoveryCity(event, city) &&
    (category === "All" || normalize(category) === normalize(event.category)) &&
    (quickFilter !== "free" || event.price === 0) &&
    normalize([event.name, event.description, event.category, event.city, event.state, event.when, "2027"].join(" ")).includes(query)
  );
  if (!matches.length) return null;
  const months = Array.from(new Set(matches.map(event => event.start.slice(5, 7))));
  const selected = months.includes(month) ? month : "";
  const results = matches.filter(event => !selected || event.start.slice(5, 7) === selected);

  return (
    <section id="demo-events" aria-labelledby="demo-heading" className="mx-auto max-w-[1240px] scroll-mt-24 px-5 py-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="demo-heading" className="text-2xl font-black tracking-tight sm:text-3xl">Demo events · 2027</h2>
          <p className="mt-1 text-sm text-zinc-600">Get ideas for your next event. These examples don’t accept RSVPs or ticket orders.</p>
        </div>
        <select aria-label="Demo event month" className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold"
          value={selected} onChange={e => { setMonth(e.target.value); setExpanded(false); }}>
          <option value="">All months ({matches.length})</option>
          {months.map(m => <option key={m} value={m}>{new Date(2027, Number(m) - 1, 1).toLocaleString("en-US", { month: "long" })}</option>)}
        </select>
      </div>
      <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {(expanded ? results : results.slice(0, 4)).map(event => (
          <details key={event.key} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <summary className="cursor-pointer list-none focus-visible:outline-offset-[-4px] [&::-webkit-details-marker]:hidden">
              <span className="relative block">
                <Image unoptimized width={720} height={480} className="w-full" src={`/demos/2027/${event.key}.webp`} alt="" />
                <span className="absolute left-3 top-3 rounded-full bg-zinc-950/85 px-3 py-1 text-xs font-bold text-white">Demo</span>
              </span>
              <span className="block p-4">
                <time dateTime={event.start} className="text-xs font-bold text-violet-700">{event.when}</time>
                <strong className="my-1 block text-lg leading-tight">{event.name}</strong>
                <span className="text-sm text-zinc-600">{event.city}, {event.state} · {event.price ? "$" + event.price : "Free"}</span>
                <span className="mt-3 block text-sm font-bold text-violet-700 group-open:hidden">View details +</span>
                <span className="mt-3 hidden text-sm font-bold text-violet-700 group-open:block">Hide details −</span>
              </span>
            </summary>
            <p className="px-4 pb-5 text-sm leading-relaxed text-zinc-700">{event.description}</p>
          </details>
        ))}
      </div>
      {results.length > 4 && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
        className="mx-auto mt-6 block rounded-full border border-violet-300 bg-white px-6 py-3 text-sm font-bold text-violet-800">
        {expanded ? "Show fewer demos" : `See all ${results.length} demos`}
      </button>}
    </section>
  );
}
