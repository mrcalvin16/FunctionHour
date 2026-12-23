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
            <p>Know who’s behind the next campus event? Introduce them to FunctionHour and earn gift cards for qualifying referrals.</p>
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
              <h3>Earn a gift card.</h3>
              <p>After the organizer runs their first qualifying paid event, our team verifies the referral and emails you a gift card. Signing up alone doesn’t earn a reward.</p>
            </article>
          </div>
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
