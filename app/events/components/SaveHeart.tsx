"use client";

import { useRef, useState } from "react";
import { Heart } from "lucide-react";

export default function SaveHeart({ saved, name, toggle, compact = false }: {
  saved: boolean; name?: string; toggle: () => void | Promise<boolean>; compact?: boolean;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  async function change() {
    setBusy(true);
    try {
      const success = await toggle();
      const node = button.current;
      if (!success || saved || !node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      node.querySelector("svg")?.animate([
        {transform:"scale(1)"},{transform:"scale(1.45) rotate(-12deg)"},{transform:"scale(1)"}
      ], {duration:430, easing:"ease-out"});
      node.querySelectorAll("i").forEach((dot,i) => {
        const angle = i * 45;
        dot.animate([
          {opacity:1, transform:`rotate(${angle}deg) translateY(-9px)`},
          {opacity:0, transform:`rotate(${angle}deg) translateY(-32px) scale(.3)`}
        ], {duration:560, easing:"ease-out"});
      });
    } finally { setBusy(false); }
  }

  return <button ref={button} type="button" aria-label={saved ? `Remove ${name} from saved events` : `Save ${name}`}
    aria-pressed={saved} disabled={busy} onClick={e => { e.preventDefault(); e.stopPropagation(); void change(); }}
    className={`absolute flex items-center justify-center rounded-full border shadow-lg transition-colors ${compact ? "right-3 top-3 h-10 w-10" : "right-4 top-4 h-11 w-11"} ${saved ? "border-violet-300 bg-violet-600" : "border-white/30 bg-black/60 hover:bg-black/80"}`}>
    <Heart aria-hidden="true" size={20} stroke="#fff" fill={saved ? "#fff" : "none"} />
    {Array.from({length:8}, (_,i) => <i key={i} aria-hidden="true" className="pointer-events-none absolute h-2 w-1 rounded-full opacity-0"
      style={{backgroundColor:["#ff9e3a","#f95bb3","#c4a0ff","#fff"][i%4]}} />)}
  </button>;
}
