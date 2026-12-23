import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DiscoveryNav from "@/components/DiscoveryNav";
import Footer from "@/components/Footer";
import styles from "../../campus.module.css";

export const metadata: Metadata = {
  title: "Campus Crew organizer referral",
  robots: { index: false, follow: false },
};

export default async function OrganizerReferral({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  // A link carries attribution only. Operations checks issued codes before awarding credit.
  if (!/^FH-[A-Z0-9]{8}$/.test(code)) notFound();

  const message = [
    "Hi FunctionHour! I’m planning my first event on FunctionHour.",
    "Campus Crew referral code: " + code,
    "Organizer or organization name:",
    "Event name and planned date:",
    "College and city:",
  ].join("\n");

  return (
    <>
      <DiscoveryNav />
      <main className={styles.page}>
        <section className={styles.apply}>
          <p className={styles.label}>FunctionHour Campus Crew</p>
          <h1>Hosting your first event?</h1>
          <p>Before publishing, email us your event details with the code <strong>{code}</strong>. The student who shared this link can earn a $25 gift card and progress toward semester bonuses if you’re a new organizer and we verify the referral.</p>
          <p>Your first completed FunctionHour event must have at least 50 paid tickets after refunds. <Link href="/campus#rewards"><u>See referral rewards</u></Link></p>
          <a className={styles.button} href={`mailto:operations@functionhour.com?subject=Campus%20Crew%20Referral%20${code}&body=${encodeURIComponent(message)}`}>Email my code <span aria-hidden="true">↗</span></a>
          <small>Send the draft from your organizer email to operations@functionhour.com. Opening this page alone doesn’t register a referral.</small>
          <p><Link href="/organizer/pricing"><u>See organizer pricing and start an event</u></Link></p>
        </section>
      </main>
      <Footer />
    </>
  );
}
