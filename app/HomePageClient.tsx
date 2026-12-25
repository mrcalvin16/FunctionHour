"use client";

import { previewListings, searchText } from "./events/components/DemoCalendar";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { usePreferredCity } from "@/hooks/usePreferredCity";
import HolidayPartyWelcome from "@/components/HolidayPartyWelcome";
import DiscoveryNav from "@/components/DiscoveryNav";
import { matchesDiscoveryCity } from "@/lib/discoveryCities";
import DiscoveryEmptyState from "./events/components/DiscoveryEmptyState";
import Footer from "@/components/Footer";
import ExperienceHero, { type QuickFilter } from "./events/components/ExperienceHero";
import EventGrid from "./events/components/EventGrid";
import TrendingCarousel from "./events/components/TrendingCarousel";
import { discoveryScore, getEventCategory, isEventUpcoming, isThisWeekend, isTonight, formatEventDate, type Listing, type DiscoveryEvent } from "./events/eventPresentation";

function matches(event: Listing, search: string, category: string, city: string) {
  const searchable = [event.name, event.description, getEventCategory(event), event.location, event.venueName, event.venueAddress, event.city, event.state, event.dateString, formatEventDate(event)]
    .filter(Boolean).join(" ").toLowerCase();
  return (!search.trim() || searchText(searchable).includes(searchText(search))) &&
    (category === "All" || getEventCategory(event).toLowerCase() === category.toLowerCase()) &&
    matchesDiscoveryCity(event, city);
}

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = usePreferredCity();
  const [view, setView] = useState<"all" | "mine">("all");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("");
  const events = useQuery(api.events.getAll, {});
  const myEvents = useQuery(api.events.getMyEvents);
  const savedEventIds = useQuery(api.savedEvents.getSavedEventIds) || [];
  const toggleSaved = useMutation(api.savedEvents.toggleSavedEvent);

  const displayedEvents = useMemo(() => {
    const source = (view === "mine" ? myEvents ?? [] : [...(events ?? []), ...previewListings]) as Listing[];
    return source.filter((event) => isEventUpcoming(event))
      .filter((event) => matches(event, search, category, city))
      .filter((event) => quickFilter === "free" ? Number(event.startingPrice ?? event.price ?? 0) <= 0 : quickFilter === "tonight" ? isTonight(event) : quickFilter === "weekend" ? isThisWeekend(event) : true)
      .sort((a, b) => discoveryScore(b) - discoveryScore(a));
  }, [category, city, events, myEvents, quickFilter, search, view]);

  async function toggleSavedEvent(eventId: Id<"events">) {
    try { await toggleSaved({ eventId }); return true; }
    catch (error) { console.error("Failed to toggle saved event:", error); return false; }
  }

  return (
    <main className="safe-x min-h-screen overflow-x-hidden bg-[#fffaf7] text-zinc-950">
      <DiscoveryNav />
      <HolidayPartyWelcome />

      <ExperienceHero search={search} setSearch={setSearch} category={category} setCategory={setCategory} city={city} setCity={setCity} view={view} setView={setView} events={[...(events ?? []), ...previewListings].filter((event) => isEventUpcoming(event))} quickFilter={quickFilter} setQuickFilter={setQuickFilter} />

      <p role="status" className="sr-only">{events === undefined ? "Loading events" : `${displayedEvents.length} matching event${displayedEvents.length === 1 ? "" : "s"}`}</p>
      {events === undefined ? (
        <section className="mx-auto max-w-[1240px] px-5 py-20 text-center text-zinc-600">Loading events…</section>
      ) : displayedEvents.length > 0 ? (
        <>
          <TrendingCarousel city={city} events={displayedEvents.filter((event): event is DiscoveryEvent => event._id !== undefined).slice(0, 6)} savedEventIds={savedEventIds} onToggleSave={toggleSavedEvent} />
          <EventGrid events={displayedEvents} savedEventIds={savedEventIds} onToggleSave={toggleSavedEvent} />
        </>
      ) : (
        <DiscoveryEmptyState city={city} onReset={() => { setSearch(""); setCategory("All"); setCity("All Cities"); setView("all"); setQuickFilter(""); }} />
      )}

      <section className="border-y border-zinc-200 bg-white px-5 py-12 text-center">
        <h2 className="text-3xl font-black">Want the full discovery experience?</h2>
        <p className="mx-auto mt-3 max-w-xl text-zinc-600">Explore collections, hosts, the live map, and every Function Hour event.</p>
        <Link href="/events" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-gradient-to-r from-violet-600 to-orange-600 px-7 font-black text-white">Open all events →</Link>
      </section>
      <Footer homePrivacyOptOut />
    </main>
  );
}
