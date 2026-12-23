import type { Listing } from "../eventPresentation";
import { samples } from "./demoCalendarData";

export const previewListings: Listing[] = samples.map(sample => ({
  _id: undefined,
  previewKey: sample.key,
  isDemo: true,
  name: sample.name,
  category: sample.category,
  description: sample.description,
  city: sample.city,
  state: sample.state,
  location: sample.city + ", " + sample.state,
  price: sample.price,
  imageUrl: "/demos/2027/" + sample.key + ".webp",
  // Preserve local wall time for display and the actual instant for filtering.
  dateString: sample.start.slice(0, 16),
  eventDate: Date.parse(sample.start),
}));

export function searchText(value: string) {
  return value.toLowerCase().replace(/&/g, " and ").replace(/[-’']/g, "")
    .replace(/pop up/g, "popup").replace(/bar mitzvahs?/g, "barmitzvah")
    .replace(/parties/g, "party").replace(/festivals/g, "festival")
    .replace(/concerts/g, "concert").replace(/kick back/g, "kickback")
    .replace(/\s+/g, " ").trim();
}
