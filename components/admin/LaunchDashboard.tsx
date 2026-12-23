"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import type { FunctionReturnType } from "convex/server";
import type { api } from "@/convex/_generated/api";

type Overview = FunctionReturnType<typeof api.platformActivity.launchOverview> & {
  engagement: FunctionReturnType<typeof api.platformActivity.watchEngagement>;
};
const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });

function Registrations({ members }: { members: Overview["members"] }) {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("All");
  const [page, setPage] = useState(0);
  const query = search.trim().toLowerCase();
  const matches = members.filter(user =>
    (role === "All" || user.organizer === (role === "Organizers")) &&
    (user.name + " " + user.email).toLowerCase().includes(query)
  );
  const size = 10;
  const current = Math.min(page, Math.max(0, Math.ceil(matches.length / size) - 1));
  const start = current * size;
  const organizers = members.filter(user => user.organizer).length;
  return <section id="registrations" className="scroll-mt-20 rounded-2xl border bg-white p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-bold">New registrations</h2>
      <input type="search" aria-label="Search registrations by name or email" placeholder="Search name or email"
        className="w-full rounded-xl border px-3 py-2 text-sm sm:w-72" value={search}
        onChange={e => { setSearch(e.target.value); setPage(0); }} />
    </div>
    <p className="mt-1 text-sm text-zinc-600">Newest first · Current account roles · Up to 2,000 registrations in the selected period</p>
    <div className="my-4 flex flex-wrap gap-2">
      {([["All", members.length], ["Attendees", members.length - organizers], ["Organizers", organizers]] as const).map(([label, count]) =>
        <button key={label} type="button" aria-pressed={role === label} onClick={() => { setRole(label); setPage(0); }}
          className="rounded-full border px-3 py-2 text-sm font-semibold aria-pressed:bg-violet-700 aria-pressed:text-white">{label} · {count}</button>)}
    </div>
    <ul className="divide-y">
      {matches.slice(start, start + size).map(user => <li key={user.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 py-3 sm:grid-cols-[minmax(0,1fr)_8rem_13rem]">
        <div className="min-w-0"><p className="break-words font-semibold">{user.name}</p>
          <p className="break-all text-sm text-zinc-600">{user.email || "Email unavailable"}</p></div>
        <span className={user.organizer ? "w-fit rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800" : "w-fit rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800"}>
          {user.organizer ? "Organizer" : "Attendee"}</span>
        <time className="col-span-2 text-sm text-zinc-600 sm:col-span-1 sm:text-right" dateTime={new Date(user.registeredAt).toISOString()}>
          {new Date(user.registeredAt).toLocaleString("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" })}
        </time>
      </li>)}
    </ul>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span aria-live="polite">{matches.length ? `${start + 1}–${Math.min(start + size, matches.length)} of ${matches.length}` : "No matching registrations."}</span>
      {matches.length > size && <div className="flex gap-4 font-semibold text-violet-700">
        <button disabled={!current} className="disabled:text-zinc-400" onClick={() => setPage(current - 1)}>Previous</button>
        <button disabled={start + size >= matches.length} className="disabled:text-zinc-400" onClick={() => setPage(current + 1)}>Next</button>
      </div>}
    </div>
  </section>;
}

function Rankings({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  return <section className="rounded-2xl border bg-white p-5">
    <h2 className="mb-4 text-lg font-bold">{title}</h2>
    {!rows.length && <p className="text-sm text-zinc-500">No activity in this period.</p>}
    {rows.map(row => <div key={row.label} className="mb-3">
      <div className="flex justify-between gap-4 text-sm"><span className="break-words">{row.label}</span><b>{row.count}</b></div>
      <div className="mt-1 h-1.5 rounded-full bg-violet-50"><div className="h-full rounded-full bg-violet-500" style={{width: row.count / rows[0].count * 100 + "%"}} /></div>
    </div>)}
  </section>;
}

function Performance({ data }: { data: Overview }) {
  const { commerce: sales, engagement: merch, audience } = data;
  const [metric, setMetric] = useState<"visits" | "signups" | "events" | "orders" | "tickets" | "gross">("visits");
  const peak = Math.max(1, ...data.daily.map(day => day[metric]));
  const labels = ["UTC", "Sessions", "Signups", "Events", "Orders", "Tickets", "Gross USD"];
  const csv = [labels, ...data.daily.map(d => [d.date, d.visits, d.signups, d.events, d.orders, d.tickets, d.gross.toFixed(2)])].map(row => row.join(",")).join("\n");
  return <>
    <section className="rounded-3xl bg-zinc-950 p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Sales & attendance</h2>
        <Link href="/admin/orders" className="text-sm font-semibold text-violet-200">Review orders →</Link></div>
      <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {([["Ticket order gross", money(sales.gross)], ["Platform fees recorded", money(sales.fees)], ["Ticket refunds", money(sales.refunds)], ["Average ticket order", sales.orders ? money(sales.gross / sales.orders) : "—"],
          ["Ticket orders", sales.orders], ["Tickets ordered", sales.tickets], ["Open ticket disputes", sales.disputes], ["Check-in scans (guests)", merch.checkIns],
          ["Merch gross", money(merch.gross)], ["Merch refunds", money(merch.refunds)], ["Merch orders", merch.merchOrders], ["Merch units", merch.units]] as const).map(([label,value]) =>
          <div key={label}><p className="text-xs text-zinc-300">{label}</p><p className="mt-1 break-words text-xl font-bold tabular-nums sm:text-2xl">{value}</p></div>)}
      </div>
      <p className="mt-5 text-xs leading-5 text-zinc-300">USD purchases by payment date, including orders later refunded. Refunds reflect those orders to date. Fees are before costs and adjustments. Check-ins count recorded admissions, including repeat scans. {sales.missingFees > 0 && `Fee data missing on ${sales.missingFees} orders.`}</p>
    </section>
    {data.members && <Registrations members={data.members} />}
    <Performance data={data} />
    <section className="rounded-2xl border bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Activity over time</h2>
        <a download={data.limited || merch.limited ? "FunctionHour-partial.csv" : "FunctionHour-trend.csv"} href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)} className="text-sm font-bold text-violet-700">Export trend CSV ↓</a></div>
      <div className="my-4 flex flex-wrap gap-2">{(["visits","signups","events","orders","tickets","gross"] as const).map((key,i) =>
        <button key={key} aria-pressed={metric === key} onClick={() => setMetric(key)} className="rounded-full border px-3 py-1 text-sm aria-pressed:bg-violet-700 aria-pressed:text-white">{labels[i+1]}</button>)}</div>
      <div className="flex h-32 items-end gap-1 border-b">{data.daily.map(day => <div key={day.date} title={day.date + " · " + (metric === "gross" ? money(day.gross) : day[metric])} className="flex-1 rounded-t bg-violet-500 hover:bg-orange-500" style={{height: day[metric] / peak * 100 + "%"}} />)}</div>
      <p className="mt-2 flex justify-between text-xs text-zinc-500"><span>{data.daily[0]?.date}</span><span>UTC · {data.daily[0]?.date.length === 7 ? "months with activity" : "calendar days"}</span><span>{data.daily[data.daily.length-1]?.date}</span></p>
      <div className="mt-5 max-h-64 overflow-auto"><table className="w-full whitespace-nowrap text-right text-sm"><thead className="sticky top-0 bg-zinc-50"><tr>{labels.map(label => <th className="p-2" key={label}>{label}</th>)}</tr></thead>
        <tbody>{[...data.daily].reverse().map(day => <tr key={day.date} className="border-t">{[day.date,day.visits,day.signups,day.events,day.orders,day.tickets,money(day.gross)].map((v,i) => <td className="p-2" key={i}>{v}</td>)}</tr>)}</tbody></table></div>
    </section>
    <div className="grid gap-4 lg:grid-cols-3">
      <Rankings title="Session entry pages" rows={audience.landing} />
      <Rankings title="Event views by source" rows={merch.sources} />
      <Rankings title="Most viewed event titles" rows={merch.popular} />
    </div>
    <section className="rounded-2xl border bg-white p-5"><h2 className="text-xl font-bold">Top events by ticket gross</h2>
      {!sales.top.length && <p className="mt-3 text-sm text-zinc-500">No paid ticket orders in this period.</p>}
      {sales.top.map((event,i) => <div key={i} className="mt-3 flex flex-wrap justify-between gap-3 border-t pt-3 text-sm"><strong>{event.name}</strong><span>{event.tickets} tickets · {money(event.gross)}</span></div>)}
    </section>
  </>;
}

export default function LaunchDashboard() {
  const [days, setDays] = useState(0);
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const latest = useRef(0);
  const refresh = useCallback(async (signal?: AbortSignal) => {
    const requestId = ++latest.current;
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/launch?days=${days}`, { cache: "no-store", signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unavailable");
      if (signal?.aborted || latest.current !== requestId) return;
      setData(result); setError("");
    } catch (cause) {
      if (!signal?.aborted && latest.current === requestId) setError(cause instanceof Error ? cause.message : "Unable to load dashboard");
    } finally { if (!signal?.aborted && latest.current === requestId) setLoading(false); }
  }, [days]);
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    const timer = window.setInterval(() => void refresh(controller.signal), 60000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [refresh]);
  const cards = data ? [
    ["Visitor sessions (estimate)", data.sessionEstimate],
    ["Page views", data.pageViews],
    ["Active in last 30 min", data.activeSessions30m],
    ["New registrations", data.registrations],
    ["Organizers among signups", data.organizers],
    ["Onboarded new accounts", data.audience.onboarded], ["New accounts verified as hosts", data.audience.verified], ["New accounts with Stripe Connect", data.audience.connected], ["Real event views", data.engagement.views], ["Support requests", data.supportRequests],
    ["Potential negative feedback", data.negativeSignals],
    ["Unresolved negative reports", data.unresolvedNegative],
  ] : [];
  return <div className="space-y-7 text-zinc-900">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs font-bold uppercase tracking-widest text-violet-700">FunctionHour · Operations</p>
        <h1 className="mt-2 text-3xl font-bold">Total Watcher</h1>
        <p className="mt-2 text-sm text-zinc-700">Updates every minute. {data && "Last updated " + new Date(data.asOf).toLocaleString()}</p></div>
      <div className="flex items-center gap-2"><label htmlFor="launch-range" className="text-sm font-semibold">Period</label>
        <select id="launch-range" className="rounded-lg border p-2" value={days} onChange={e => { setData(null); setDays(Number(e.target.value)); }}>
          <option value={0}>All time</option><option value={90}>90 days</option><option value={1}>24 hours</option><option value={7}>7 days</option><option value={30}>30 days</option>
        </select><button disabled={loading} onClick={() => void refresh()} className="rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white">Refresh</button></div>
    </div>
    {loading && !data && <p>Loading platform metrics…</p>}
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}
    {data && <><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(([name,value]) => <div key={name} className="rounded-2xl border bg-white p-5"><p className="text-sm font-semibold text-zinc-600">{name}</p><p className="mt-2 text-3xl font-bold">{value}</p></div>)}
    </div>
    {data.urgent > 0 && <div role="status" className="rounded-xl border border-red-300 bg-red-50 p-4 font-semibold text-red-800">
      {data.urgent} urgent unresolved support {data.urgent === 1 ? "case" : "cases"} need attention. <Link href="/admin/support" className="underline">Review cases</Link>
    </div>}
    {(data.limited || data.engagement.limited) && <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Partial data. Some tables reached their read limits. Rankings, trends and totals may be understated.</p>}
    <p className="text-sm text-zinc-600">Sessions are estimates. Page views are cumulative for sessions first seen in this period. Counts only include consented tracked sessions and begin after deployment. The 30-minute figure is recent activity, not a live concurrent-user count. Complaint categories are warning signals, not automated sentiment analysis.</p>
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="text-xl font-bold">Conversion signals</h2>
      <p className="mt-1 text-sm text-zinc-600">Period totals: clicks and completed purchases are different measurements, not a single deduplicated user funnel.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {([["Browse clicks", data.funnel.browseClicks], ["Signup clicks", data.funnel.signupClicks], ["Ticket intent clicks", data.funnel.ticketClicks], ["Unrefunded ticket orders", data.funnel.checkoutOrders], ["Sign-in clicks", data.audience.signIns], ["Merch checkout clicks", data.audience.merchClicks]] as const).map(([label, value]) =>
          <div key={label} className="rounded-xl bg-zinc-50 p-4"><p className="text-sm text-zinc-600">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>)}
      </div>
    </section>
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="text-xl font-bold">Organizer activation</h2>
      <p className="mt-1 text-sm text-zinc-600">New real event records created in the selected window, excluding demos. Creation does not necessarily mean the event is published.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {([["Create-event clicks", data.funnel.createEventClicks], ["New events created", data.funnel.createdEvents], ["Event creators", data.funnel.publishingOrganizers]] as const).map(([label, value]) =>
          <div key={label} className="rounded-xl bg-zinc-50 p-4"><p className="text-sm text-zinc-600">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>)}
      </div>
    </section>
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="text-xl font-bold">Recently created events</h2>
      <p className="mt-1 text-sm text-zinc-600">Real event creations during the selected period. This is not a publication or sales count.</p>
      <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="py-2">Event</th><th>City</th><th>Created (UTC)</th></tr></thead>
      <tbody>{data.recentCreatedEvents.map(event => <tr key={event.id} className="border-t"><td className="py-3 font-medium">{event.name}</td><td>{[event.city,event.state].filter(Boolean).join(", ") || "Unspecified"}</td><td>{new Date(event.createdAt).toLocaleString()}</td></tr>)}</tbody></table>
      {!data.recentCreatedEvents.length && <p className="py-4 text-zinc-600">No new real events created in this period.</p>}</div>
      <h3 className="mt-6 font-semibold">Event creations by city</h3>
      <div className="mt-2 flex flex-wrap gap-2">{data.eventsByCity.map(item => <span key={item.city} className="rounded-full bg-zinc-100 px-3 py-2 text-sm">{item.city}: {item.count}</span>)}</div>
    </section>
    <section className="rounded-2xl border bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">Product feedback</h2><Link href="/feedback" className="font-semibold text-violet-700">Open feedback form →</Link></div>
      <p className="mt-1 text-sm text-zinc-600">Customer ideas, positive feedback, and concerns submitted through the dedicated form. Manage replies in the support inbox.</p>
      <div className="mt-4 divide-y">{data.productFeedback.map(item =>
        <div key={item.id} className="py-3"><p className="text-sm text-zinc-700">{item.message.replace("[Product Feedback]", "").trim()}</p><p className="mt-1 text-xs text-zinc-500">{item.status} · {new Date(item.createdAt).toLocaleString()}</p></div>)}
        {!data.productFeedback.length && <p className="py-4 text-zinc-600">No submitted feedback for this period.</p>}
      </div>
    </section>

    <section className="rounded-2xl border bg-white p-5"><div className="flex justify-between gap-3">
      <div><h2 className="text-xl font-bold">Potential negative feedback</h2><p className="mt-1 text-sm text-zinc-600">Refunds, payments, ticket problems, event reports and urgent requests submitted through Chev.</p></div>
      <Link className="font-semibold text-violet-700" href="/admin/support">Support inbox →</Link></div>
      <div className="mt-4 divide-y">{data.recentNegative.map(item => <div key={item.id} className="py-3"><p className="font-semibold capitalize">{item.category.replaceAll("_", " ")} · {item.status} {item.priority === "urgent" ? "· Urgent" : ""}</p><p className="mt-1 text-sm text-zinc-700">{item.message}</p><p className="mt-1 text-xs text-zinc-500">{new Date(item.createdAt).toLocaleString()}</p></div>)}
        {!data.recentNegative.length && <p className="py-4 text-zinc-600">No potential negative feedback recorded during this period.</p>}</div>
    </section></>}
  </div>;
}
