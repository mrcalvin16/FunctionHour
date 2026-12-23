"use client";

import Link from "next/link";
import EventImage from "./EventImage";
import { eventDisplayDate } from "@/lib/attendeeDisplay";
import { listingHref, getTicketListingLabel, getEventCategory, getEventLocation, type Listing } from "../eventPresentation";

type CardEvent = Listing & {
  organizerName?: string;
  hostName?: string;
  creatorName?: string;
  organizer?: { name?: string };
  formattedDate?: string;
};

type DiscoveryEventCardProps = {
  event: CardEvent;
  isSaved: boolean;
  onToggleSave: () => void;
};

function getOrganizerName(event: CardEvent) {
  return (
    event.organizerName ||
    event.hostName ||
    event.creatorName ||
    event.organizer?.name ||
    null
  );
}

function getEventSchedule(event: CardEvent) {
  const timestamp = eventDisplayDate(event).getTime();
  if (!Number.isFinite(timestamp)) {
    return { date: event.dateString || event.formattedDate || "Date coming soon", time: "Time TBA" };
  }
  const date = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric",
  }).format(new Date(timestamp));
  const hasTime = !/^\d{4}-\d{2}-\d{2}$/.test(event.dateString || "") && (Boolean(event.eventDate) || /T\d{2}:\d{2}/.test(event.dateString || ""));
  const time = hasTime
    ? new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(timestamp))
    : "Time TBA";
  return { date, time };
}

export default function DiscoveryEventCard({
  event,
  isSaved,
  onToggleSave,
}: DiscoveryEventCardProps) {
  const category = getEventCategory(event);
  const organizerName = getOrganizerName(event);
  const priceLabel = getTicketListingLabel(event);

  const location = getEventLocation(event) || "Location coming soon";

  const schedule = getEventSchedule(event);

  return (
    <article className="group relative overflow-hidden rounded-[1.65rem] border border-zinc-200 bg-white shadow-[0_12px_36px_rgba(24,24,27,0.07)] transition duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_20px_50px_rgba(24,24,27,0.12)]">
      <div className="relative h-[230px] overflow-hidden bg-zinc-900">
        <Link
          href={listingHref(event)}
          aria-label={`View ${event.name}`}
          className="block h-full"
        >
          <div className="h-full transition duration-500 group-hover:scale-[1.045]">
            <EventImage storageId={event.imageStorageId} imageUrl={event.imageUrl} />
          </div>
        </Link>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/5 to-black/25" />

        <div className="pointer-events-none absolute left-4 top-4 flex max-w-[calc(100%-5rem)] flex-wrap gap-2">
          <span className="rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-white ">
            {category}{event.isDemo && " · Demo"}
          </span>

          {event.isFeatured && (
            <span className="rounded-full border border-orange-300/30 bg-orange-500/85 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-white ">
              Featured
            </span>
          )}
        </div>

        {event._id !== undefined && <button
          type="button"
          aria-label={isSaved ? `Remove ${event.name} from saved events` : `Save ${event.name}`}
          aria-pressed={isSaved}
          onClick={(clickEvent) => {
            clickEvent.preventDefault();
            clickEvent.stopPropagation();
            onToggleSave();
          }}
          className={`absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border text-xl shadow-lg  transition duration-200 active:scale-90 ${
            isSaved
              ? "scale-105 border-violet-300/70 bg-violet-600 text-white"
              : "border-white/20 bg-black/55 text-white hover:scale-105 hover:bg-white hover:text-black"
          }`}
        >
          <span
            aria-hidden="true"
            className={`transition-transform duration-200 ${
              isSaved ? "scale-110" : ""
            }`}
          >
            {isSaved ? "♥" : "♡"}
          </span>
        </button>}

        <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
          <div className="discovery-event-schedule max-w-[72%] rounded-xl border border-violet-200 bg-white px-3 py-2 text-zinc-950 shadow-lg ">
            <p className="truncate text-xs font-black leading-4">{schedule.date}</p>
            <p className="mt-1 text-xs font-black leading-4 text-violet-800">{schedule.time}</p>
          </div>

          <div
            className={`rounded-full px-3 py-2 text-xs font-black  ${
              priceLabel === "Free"
                ? "bg-emerald-400 text-black"
                : "bg-white text-black"
            }`}
          >
            {priceLabel}
          </div>
        </div>
      </div>

      <div className="p-5">
        <Link href={listingHref(event)} className="block">
          <h3 className="line-clamp-2 min-h-[58px] text-[1.35rem] font-black leading-[1.18] tracking-[-0.035em] text-zinc-950 transition group-hover:text-orange-700">
            {event.name}
          </h3>
        </Link>

        <div className="mt-4 space-y-2">
          <p className="flex min-w-0 items-center gap-2 text-sm text-zinc-600">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs"
            >
              ◉
            </span>

            <span className="truncate">{location}</span>
          </p>

          {organizerName && (
            <p className="flex min-w-0 items-center gap-2 text-sm text-zinc-600">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs"
              >
                ◌
              </span>

              <span className="truncate">Hosted by {organizerName}</span>
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-zinc-200 pt-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-zinc-600">
              Tickets
            </p>

            <p
              className={`mt-1 text-lg font-black ${
                priceLabel === "Free"
                  ? "text-emerald-700"
                  : "text-zinc-950"
              }`}
            >
              {priceLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {event._id !== undefined && event.hasMerch && (
              <Link href={`/events/${event._id}/merch`} aria-label={`Shop merchandise for ${event.name}`} className="inline-flex items-center rounded-full border border-zinc-300 bg-white px-4 py-3 text-xs font-black text-zinc-900 transition hover:border-orange-400 hover:text-orange-800">
                Shop merch
              </Link>
            )}
            <Link href={listingHref(event)} className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-3 text-xs font-black text-white transition duration-200 hover:scale-[1.02] hover:bg-zinc-800 active:scale-95">
              View event <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-violet-400/60 to-transparent opacity-0 transition group-hover:opacity-100" />
    </article>
  );
}
