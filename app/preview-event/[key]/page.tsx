import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import DiscoveryNav from "@/components/DiscoveryNav";
import { samples } from "../../events/components/demoCalendarData";
import { getTicketListingLabel } from "../../events/eventPresentation";

export const metadata = { robots: { index: false, follow: false } };

export default async function EventPreview({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const sample = samples.find(item => item.key === key);
  if (!sample) notFound();

  return (
    <main className="min-h-screen bg-[#fffaf7] text-zinc-950">
      <DiscoveryNav />
      <article className="mx-auto max-w-3xl px-5 py-8">
        <Link href="/events" className="font-semibold text-violet-700">← Browse events</Link>
        <Image unoptimized priority src={`/demos/2027/${sample.key}.webp`} width={720} height={480} alt=""
          className="my-6 w-full rounded-3xl" />
        <p className="text-sm font-bold text-violet-700">{sample.category} · Demo</p>
        <h1 className="my-3 text-3xl font-black sm:text-5xl">{sample.name}</h1>
        <time dateTime={sample.start} className="font-semibold">{sample.when.replace(" at ", ", 2027 at ")}</time>
        <p className="mt-1">{sample.city}, {sample.state} · {getTicketListingLabel({ price: sample.price, eventDate: Date.parse(sample.start) })}</p>
        <p className="my-6 text-lg leading-relaxed">{sample.description}</p>
        <p className="border-t border-zinc-200 py-4 text-sm text-zinc-600">This is a sample listing. Tickets and RSVPs are unavailable.</p>
      </article>
    </main>
  );
}
