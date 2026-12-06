"use client";

import { useEffect, useState } from "react";

const messages = [
  "CHARIS KAN KOOTI!",
  "CHARIS IS MINE!",
  "CHARIS DIRREE JAALALAA",
  "CHARIS KAN KEENYA",
];

type Phase = "typing" | "holding" | "deleting";

export function CharisSlogan() {
  const [messageIndex, setMessageIndex] = useState(0);
  const [visibleLength, setVisibleLength] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const message = messages[messageIndex];

  useEffect(() => {
    if (phase === "typing") {
      if (visibleLength >= message.length) {
        const timer = window.setTimeout(() => setPhase("holding"), 0);
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(() => setVisibleLength((length) => length + 1), 85);
      return () => window.clearTimeout(timer);
    }

    if (phase === "holding") {
      const timer = window.setTimeout(() => setPhase("deleting"), 1700);
      return () => window.clearTimeout(timer);
    }

    if (visibleLength === 0) {
      const timer = window.setTimeout(() => {
        setMessageIndex((index) => (index + 1) % messages.length);
        setPhase("typing");
      }, 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => setVisibleLength((length) => length - 1), 48);
    return () => window.clearTimeout(timer);
  }, [message, phase, visibleLength]);

  return (
    <div className="charis-slogan" aria-label="CHARIS message sequence">
      <span className={`charis-slogan-line charis-slogan-line-${phase}`} aria-hidden="true" />
      <div className={`charis-slogan-live charis-slogan-color-${messageIndex} charis-slogan-phase-${phase}`} aria-live="polite" aria-label={message}>
        {Array.from(message.slice(0, visibleLength)).map((character, index) => (
          <span key={`${messageIndex}-${index}`} className="charis-slogan-live-character">
            {character === " " ? "\u00a0" : character}
          </span>
        ))}
      </div>
      <span className={`charis-slogan-line charis-slogan-line-${phase}`} aria-hidden="true" />
    </div>
  );
}
