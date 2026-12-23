import type { Metadata } from "next";
import Image from "next/image";
import DiscoveryNav from "@/components/DiscoveryNav";
import Footer from "@/components/Footer";
import styles from "./campus.module.css";

export const metadata: Metadata = {
  title: "Campus Crew | FunctionHour Campus Ambassadors",
  description: "Join FunctionHour Campus Crew. Connect student organizers with event tools and earn rewards for qualifying referrals.",
  alternates: { canonical: "https://functionhour.com/campus" },
};

const application = [
  "Hi FunctionHour! I’d like to join Campus Crew.",
  "",
  "Name:",
  "College and city:",
  "Campus groups or events I’m involved in:",
  "An organizer I’d approach first and how I’d pitch FunctionHour:",
  "My availability this semester:",
].join("\n");

export default function CampusPage() {
  return (
    <>
      <DiscoveryNav />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div>
            <p className={styles.label}>FunctionHour Campus Crew</p>
            <h1>You already know where the function is. <em>Now get paid to bring it to us.</em></h1>
            <p>You hear about the party before the flyer drops. Become a FunctionHour Campus Ambassador and introduce us to the people behind it.</p>
            <a className={styles.button} href="#apply">Join the crew <span aria-hidden="true">↗</span></a>
          </div>
          <div className={styles.art}>
            <Image src="/campus-chev.webp" alt="Chev cheering in a FunctionHour varsity jacket" width={760} height={760} priority />
          </div>
        </section>
        <section className={styles.role}>
          <p className={styles.label}>The ambassador role</p>
          <h2>Bring your campus together.</h2>
          <div className={styles.steps}>
            <article><b>01</b><h3>Make introductions.</h3><p>Reach out to student leaders, DJs and promoters. Start with a club meeting, a showcase or the next big homecoming event.</p></article>
            <article><b>02</b><h3>Help hosts get started.</h3><p>Show organizers how to publish an event, collect RSVPs and sell tickets with FunctionHour.</p></article>
            <article><b>03</b><h3>Earn rewards.</h3><p>Earn referral pay when organizers you introduce run qualifying events. We’ll share rates, eligibility and payout timing before you commit.</p></article>
          </div>
        </section>
        <section className={styles.apply} id="apply">
          <p className={styles.label}>Campus Crew · Spring 2027</p>
          <h2>Who would you bring on board first?</h2>
          <p>Tell us your name, school, campus connections and availability. Include a quick pitch for one event organizer you know.</p>
          <a className={styles.button} href={`mailto:operations@functionhour.com?subject=Campus%20Crew%20Application&body=${encodeURIComponent(application)}`}>Apply by email <span aria-hidden="true">↗</span></a>
          <small>Complete the draft in your email app and send it to <a href="mailto:operations@functionhour.com">operations@functionhour.com</a>.</small>
        </section>
      </main>
      <Footer />
    </>
  );
}
