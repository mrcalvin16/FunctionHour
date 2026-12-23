import { attendeeEventDate, attendeeVenue } from "@/lib/attendeeDisplay";
import type { Id } from "@/convex/_generated/dataModel";

export type DiscoveryEvent = {
  _id: Id<"events">;
  name?: string;
  description?: string;
  category?: string;
  location?: string;
  venueName?: string;
  venueAddress?: string;
  city?: string;
  state?: string;
  dateString?: string;
  eventDate?: number;
  endDateString?: string;
  endDate?: number;
  price?: number;
  startingPrice?: number;
  ticketsSold?: number;
  totalTickets?: number;
  salesEndAt?: number;
  isSoldOut?: boolean;
  eventStatus?: "scheduled" | "postponed" | "cancelled";
  isPromoted?: boolean;
  promotionEndsAt?: number;
  featuredWeight?: number;
  createdAt?: number;
  organizerId?: string;
  userId?: string;
  imageStorageId?: Id<"_storage">;
  imageUrl?: string | null;
  isDemo?: boolean;
  hasMerch?: boolean;
  isFeatured?: boolean;
};

// Preview listings have no database ID and cannot be passed to save or checkout.
export type Listing = DiscoveryEvent | (Omit<DiscoveryEvent, "_id"> & {
  _id: undefined;
  previewKey: string;
  isDemo: true;
});

export function listingHref(event: Listing) {
  return event._id === undefined ? `/preview-event/${event.previewKey}` : `/events/${event._id}`;
}

export function getEventCategory(event: Listing) {
  return event.category?.trim() || "Experience";
}

export function getBuyerPriceLabel(event: Pick<DiscoveryEvent, "startingPrice" | "price">) {
  const price = Number(event.startingPrice ?? event.price ?? 0);
  if (!Number.isFinite(price) || price <= 0) return "Free";

  const ticketCents = Math.round(price * 100);
  const feeCents = Math.round(ticketCents * 0.037) + 178;
  return `$${((ticketCents + feeCents) / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getFromPriceLabel(event: Pick<DiscoveryEvent, "startingPrice" | "price">) {
  const price = getBuyerPriceLabel(event);
  return price === "Free" ? price : `From ${price}`;
}

export function getTicketListingLabel(event: Pick<DiscoveryEvent, "startingPrice" | "price" | "isSoldOut" | "salesEndAt" | "eventStatus" | "eventDate" | "dateString">) {
  if (event.eventStatus === "cancelled") return "Cancelled";
  if (event.eventStatus === "postponed") return "Postponed";
  if (!isEventUpcoming(event)) return "Event ended";
  if (event.isSoldOut) return "Sold out";
  if (event.salesEndAt !== undefined && Date.now() >= event.salesEndAt) return "Sales closed";
  return getFromPriceLabel(event);
}

export function getEventTimestamp(event: Pick<DiscoveryEvent, "eventDate" | "dateString">) {
  if (Number.isFinite(event.eventDate)) return Number(event.eventDate);
  if (!event.dateString) return NaN;
  return Date.parse(event.dateString);
}

export function isEventUpcoming(
  event: Pick<DiscoveryEvent, "eventDate" | "dateString">,
  referenceTime = Date.now(),
) {
  const dateOnly = event.dateString?.match(/^\d{4}-\d{2}-\d{2}$/);
  if (dateOnly) {
    const endOfEventDay = new Date(`${event.dateString}T23:59:59.999`).getTime();
    return Number.isFinite(endOfEventDay) && endOfEventDay >= referenceTime;
  }

  const timestamp = getEventTimestamp(event);
  return !Number.isFinite(timestamp) || timestamp >= referenceTime;
}

export function formatEventDate(event: Listing) {
  return attendeeEventDate(event);
}

export function getEventLocation(event: Listing) {
  return attendeeVenue(event);
}

export function isTonight(event: Listing) {
  const timestamp = getEventTimestamp(event);
  if (!Number.isFinite(timestamp)) return false;

  const eventDate = new Date(timestamp);
  const now = new Date();
  return (
    eventDate.getFullYear() === now.getFullYear() &&
    eventDate.getMonth() === now.getMonth() &&
    eventDate.getDate() === now.getDate()
  );
}

export function isThisWeekend(event: Listing) {
  const timestamp = getEventTimestamp(event);
  if (!Number.isFinite(timestamp)) return false;

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const daysUntilFriday = (5 - start.getDay() + 7) % 7;
  start.setDate(start.getDate() + daysUntilFriday);

  const end = new Date(start);
  end.setDate(end.getDate() + 3);

  const eventDate = new Date(timestamp);
  return eventDate >= start && eventDate < end;
}

export function matchesCollection(event: Listing, collection: string) {
  if (collection === "all") return true;
  if (collection === "weekend") return isThisWeekend(event);

  const text = [
    event.category,
    event.name,
    event.description,
    event.location,
    event.venueName,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (collection === "culture") {
    return ["food", "festival", "art", "culture", "community", "reunion"].some((term) =>
      text.includes(term),
    );
  }

  if (collection === "connect") {
    return ["network", "conference", "meetup", "professional", "business"].some((term) =>
      text.includes(term),
    );
  }

  return true;
}

export function discoveryScore(event: Listing) {
  const sold = event.ticketsSold ?? 0;
  const total = event.totalTickets ?? 0;
  const ratio = total > 0 ? sold / total : 0;
  const promoted =
    event.isPromoted && (!event.promotionEndsAt || event.promotionEndsAt > Date.now())
      ? 50
      : 0;

  return promoted + (event.featuredWeight ?? 0) + sold * 2 + Math.round(ratio * 100);
}
