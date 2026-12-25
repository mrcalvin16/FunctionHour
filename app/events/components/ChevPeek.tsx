"use client";

import { useRef } from "react";
import Image from "next/image";
import styles from "./ChevPeek.module.css";

export default function ChevPeek() {
  const mascot = useRef<HTMLImageElement>(null);
  function wave() {
    const image = mascot.current;
    if (!image || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    image.getAnimations().forEach(animation => animation.cancel());
    image.animate([
      {transform:"translateY(0)"}, {transform:"translateY(38px)", offset:.13},
      {transform:"translateY(-8px) rotate(-13deg)", offset:.3},
      {transform:"rotate(12deg)"}, {transform:"rotate(-12deg)"},
      {transform:"rotate(8deg)"}, {transform:"translateY(0)"}
    ], {duration:1450, easing:"ease-in-out"});
  }
  return <button type="button" className={styles.peek} aria-label="Wave to Chev" title="Wave to Chev"
    onPointerEnter={e => { if (e.pointerType === "mouse") wave(); }} onClick={wave}>
    <Image ref={mascot} src="/chev-peek.webp" alt="" width={64} height={64} unoptimized />
  </button>;
}
