import type { Metadata } from "next";
import Image from "next/image";
import DiscoveryNav from "@/components/DiscoveryNav";
import Footer from "@/components/Footer";
import styles from "./campus.module.css";

export const metadata: Metadata = {
  title: "Campus Crew | Student Referral Program",
  description: "Join FunctionHour Campus Crew. Introduce campus event organizers and earn gift cards for qualifying referrals.",
  alternates: { canonical: "https://functionhour.com/campus" },
};

const interest = [
  "Hi FunctionHour! Please send me the Campus Crew referral terms and instructions for getting my personal link.",
  "",
  "Name:",
  "College and city:",
  "Types of events on my campus (optional):",
].join("\n");

export default function CampusPage() {
  return (
    <>
      <DiscoveryNav />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div>
            <p className={styles.label}>FunctionHour Campus Crew</p>
            <h1>Your connections. <em>Your rewards.</em></h1>
            <p>Know who’s behind the next campus event? Earn a $25 gift card for each new organizer whose first event qualifies.</p>
            <a className={styles.button} href="#apply">Get started <span aria-hidden="true">↗</span></a>
          </div>
          <div className={styles.art}>
            <Image src="/campus-chev.webp" alt="Chev cheering in a FunctionHour varsity jacket" width={760} height={760} priority />
          </div>
        </section>
        <section className={styles.role}>
          <p className={styles.label}>Student referral program</p>
          <h2>Bring your campus together.</h2>
          <p>Join in on your own time. No shifts, required meetings or referral quotas.</p>
          <div className={styles.steps}>
            <article>
              <b>01</b>
              <h3>Get your link.</h3>
              <p>Request the program details by email. Review eligibility, gift card amounts and delivery timing before you join. We’ll email you a personal link once you’re enrolled.</p>
            </article>
            <article>
              <b>02</b>
              <h3>Make an introduction.</h3>
              <p>Share your link with a new organizer, from a club president to a local promoter. Let them know you could earn a gift card. Ask them to send us the code in your link before publishing.</p>
            </article>
            <article>
              <b>03</b>
              <h3>Earn your reward.</h3>
              <p>Once the event is over, our team checks the referral and ticket count. We’ll email your gift card after verification.</p>
            </article>
          </div>
        </section>
        <section className={styles.rewards} aria-labelledby="rewards">
          <p className={styles.label}>Spring 2027 · Gift card rewards</p>
          <h2 id="rewards">How your rewards add up</h2>
          <p>Each new organizer counts once. Their first completed FunctionHour event must have at least <strong>50 paid tickets after refunds</strong>. Free and refunded tickets don’t count.</p>
          <div className={styles.steps}>
            <article>
              <b>Each qualifying organizer</b>
              <h3>$25 gift card</h3>
              <p>Keep earning $25 per qualifying organizer, even after your tenth.</p>
            </article>
            <article>
              <b>5 qualifying organizers</b>
              <h3>$50 bonus</h3>
              <p>Five referrals earn $125. Your first bonus brings you to <strong>$175 total</strong>.</p>
            </article>
            <article>
              <b>10 qualifying organizers</b>
              <h3>$100 bonus</h3>
              <p>Ten referrals earn $250. With both bonuses, that’s <strong>$400 total</strong>.</p>
            </article>
          </div>
          <p className={styles.terms}>You can earn both bonuses once each per semester. Your count resets at the start of each semester.</p>
        </section>
        <section className={styles.apply} id="apply">
          <p className={styles.label}>Campus Crew · Spring 2027</p>
          <h2>Ready to join the crew?</h2>
          <p>Send your name, school and city to get the details. Requesting information is free and doesn’t commit you to participating.</p>
          <a className={styles.button} href={`mailto:operations@functionhour.com?subject=Campus%20Crew%20Interest&body=${encodeURIComponent(interest)}`}>Email for details <span aria-hidden="true">↗</span></a>
          <small>Complete the draft in your email app and send it to <a href="mailto:operations@functionhour.com">operations@functionhour.com</a>.</small>
        </section>
      </main>
      <Footer />
    </>
  );
}
