"use client";

import { BookOpen, HeartHandshake, Megaphone, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";

const moments = [
  { label: "Guddina", title: "Amantiin sochii keessa", detail: "Qo'annaa Macaafa Qulqulluu fi tokkummaan hawaasa CHARIS guddisa.", icon: BookOpen },
  { label: "Walitti dhufeenya", title: "Michummaan sochii keessa", detail: "Bakka simannaa, wal jajjabeessuu fi waliin deemuu.", icon: UsersRound },
  { label: "Tajaajila", title: "Kaayyoon sochii keessa", detail: "Barattoonni waliin ta'uun tokkummaa tajaajila hiika qabuutti jijjiiru.", icon: HeartHandshake },
  { label: "Qooduu", title: "Beeksisni haaraan jira", detail: "Beeksisni miseensa hunda sochii CHARIS waliin qaba.", icon: Megaphone },
];

const nodes = [
  { label: "Amantii", x: 70, y: 95 },
  { label: "Tokkummaa", x: 330, y: 95 },
  { label: "Tajaajila", x: 68, y: 306 },
  { label: "Beeksisa", x: 332, y: 306 },
];

export function CharisActivityFrame() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = moments[activeIndex];
  const Icon = active.icon;

  useEffect(() => {
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % moments.length), 1800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative mx-auto flex min-h-[560px] w-full min-w-0 max-w-[430px] place-self-center justify-self-center flex-col items-center justify-center py-4 sm:min-h-[570px] lg:min-h-[470px] lg:py-0" aria-label="CHARIS connected fellowship animation">
      <div className="charis-network-stage relative mx-auto h-[380px] w-[min(100%,410px)] max-w-[calc(100vw-2.5rem)] sm:h-[400px]">
      <div className="charis-network-halo absolute left-1/2 top-1/2 h-[21rem] w-[21rem] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[26rem] sm:w-[26rem]" />
      <div className="charis-network-ring absolute left-1/2 top-1/2 h-[20rem] w-[20rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-200/20 sm:h-[24rem] sm:w-[24rem]" />
      <div className="charis-network-ring charis-network-ring-reverse absolute left-1/2 top-1/2 h-[15rem] w-[15rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 sm:h-[18rem] sm:w-[18rem]" />

      <svg className="absolute left-1/2 top-1/2 h-[21rem] w-[21rem] -translate-x-1/2 -translate-y-1/2 overflow-visible sm:h-[25rem] sm:w-[25rem]" viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <linearGradient id="charis-network-gradient" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#00D9F5" stopOpacity="0.9" />
            <stop offset="1" stopColor="#8beeff" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        {nodes.map((node) => <line key={node.label} className="charis-network-line" x1="200" y1="200" x2={node.x} y2={node.y} stroke="url(#charis-network-gradient)" strokeWidth="1.5" strokeDasharray="5 9" />)}
        <circle className="charis-network-particle" cx="200" cy="200" r="3" fill="#00D9F5"><animate attributeName="r" values="2;5;2" dur="1.8s" repeatCount="indefinite" /></circle>
        <circle className="charis-network-particle charis-network-particle-delay" cx="200" cy="200" r="2.5" fill="#ffffff" />
        {nodes.map((node, index) => <circle key={`${node.label}-node`} className={`charis-network-node ${activeIndex === index ? "charis-network-node-active" : ""}`} cx={node.x} cy={node.y} r={activeIndex === index ? 8 : 5} fill={activeIndex === index ? "#00D9F5" : "#b8f7ff"} />)}
      </svg>

      {nodes.map((node, index) => <button key={node.label} type="button" onClick={() => setActiveIndex(index)} aria-label={`Agarsiisi ${node.label}`} className={`absolute rounded-full border px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] transition-all duration-300 sm:px-3 sm:text-[0.65rem] ${index === 0 ? "left-[4%] top-[12%]" : index === 1 ? "right-[4%] top-[12%]" : index === 2 ? "bottom-[9%] left-[4%]" : "bottom-[9%] right-[4%]"} ${activeIndex === index ? "border-cyan-200 bg-cyan-300 text-[#101C3A] shadow-[0_0_24px_rgba(0,217,245,0.5)]" : "border-white/20 bg-[#172544]/80 text-blue-100/75 hover:border-cyan-200/60 hover:text-cyan-100"}`}>{node.label}</button>)}

      <div className="charis-network-core absolute left-1/2 top-1/2 z-10 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-cyan-200/45 bg-[#101C3A]/95 text-center shadow-[0_0_70px_rgba(0,217,245,0.2)] backdrop-blur-xl sm:h-44 sm:w-44">
        <span className="charis-network-core-glow absolute inset-3 rounded-full border border-cyan-200/20" />
        <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-300/15 text-cyan-200"><Icon className="h-5 w-5" /></span>
        <p className="relative mt-3 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-cyan-200">CHARIS KAN KOOTI!</p>
        <p className="relative mt-1 text-lg font-black text-white">CHARIS</p>
      </div>

      </div>
      <div className="relative z-20 mt-8 w-[min(100%,24rem)] rounded-2xl border border-white/15 bg-[#101C3A]/90 px-4 py-3 shadow-2xl shadow-[#071126]/50 backdrop-blur-xl sm:mt-9">
        <div className="flex items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-300/15 text-cyan-200"><Icon className="h-4 w-4" /></span><div className="min-w-0"><p className="truncate text-sm font-bold text-white">{active.title}</p><p className="truncate text-xs text-blue-100/70">{active.detail}</p></div><span className="charis-network-live ml-auto shrink-0 rounded-full bg-cyan-300/15 px-2 py-1 text-[0.6rem] font-bold uppercase tracking-wider text-cyan-100">Live</span></div>
      </div>
    </div>
  );
}
