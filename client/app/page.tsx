"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Camera, HeartHandshake, Mail, Play, Quote, Send, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { media } from "@/lib/media";

import { ContactForm } from "@/components/contact-form";
import { CharisActivityFrame } from "@/components/charis-activity-frame";
import { CharisSlogan } from "@/components/charis-slogan";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { ManagedLeader, ManagedTestimonial, PublicContent, SiteContent } from "@/lib/types";

const defaultLeaders: ManagedLeader[] = [
  { id: "marara", name: "Marara Obsi", role: "Qarshii qabaa CHARIS", imageUrl: media.leaders.marara, sortOrder: 0, active: true },
  { id: "hiskel", name: "Hiskel Dhibera", role: "Dhimma Bishaanii irratti Hojjeta", imageUrl: media.leaders.hiskel, sortOrder: 1, active: true },
  { id: "lense", name: "Lense Gudisa", role: "Dhimma event irratti Hojjetti", imageUrl: media.leaders.lense, sortOrder: 2, active: true },
  { id: "galana", name: "Galana Mazgabu", role: "Meeshaalee bituu irratti Hojjeta", imageUrl: media.leaders.gelana, sortOrder: 3, active: true },
  { id: "sena", name: "Sena Tsion", role: "Walitti qabduu CHARIS", imageUrl: media.leaders.sena, sortOrder: 4, active: true },
  { id: "bontu", name: "Bontu", role: "Dhimma Event irratti Hojjetti", imageUrl: media.leaders.bontu, sortOrder: 5, active: true },
  { id: "lalisa", name: "Lalisa Ragasa", role: "Gareewwan irratti Hojjeta", imageUrl: media.leaders.lalisa, sortOrder: 6, active: true },
  { id: "kena", name: "Kena", role: "Meeshalee dhuman bituu irratti Hojjetti", imageUrl: media.leaders.kena, sortOrder: 7, active: true },
  { id: "gemechis", name: "Gemechis", role: "Dhimma Bishaanii Irratti Hojjeta", imageUrl: media.leaders.gemechis, sortOrder: 8, active: true },
  { id: "naife", name: "Naife Shelema", role: "Dhimma event irratti hojjetti", imageUrl: media.leaders.naife, sortOrder: 9, active: true },
  { id: "abdisa", name: "Abdisa", role: "Itti Aanaa Walitti Qabaa CHARIS", imageUrl: media.leaders.abdisa, sortOrder: 10, active: true },
  { id: "latu", name: "Latu", role: "Barreessituu CHARIS", imageUrl: media.leaders.latu, sortOrder: 11, active: true },
  { id: "samuel", name: "Samuel", role: "Qarshii qabaa CHARIS", imageUrl: media.leaders.samuel, sortOrder: 12, active: true },
  { id: "ayantu", name: "Ayantu", role: "Miseensa irratti hojjetti", imageUrl: media.leaders.ayantu, sortOrder: 13, active: true },
];

const socialLinks = [
  { name: "Facebook", href: "https://www.facebook.com/", icon: "facebook" },
  { name: "YouTube", href: "https://www.youtube.com/", icon: "youtube" },
  { name: "Instagram", href: "https://www.instagram.com/", icon: "instagram" },
  { name: "Telegram", href: "https://t.me/", icon: "telegram" },
];

const defaultTestimonials: ManagedTestimonial[] = [
  { id: "samuel", name: "Samuel Gelalcha", role: "Leader focus 2017/18", quote: "CHARIS Bakka Jaalalli dhugaan Mullatu", imageUrl: media.testimonials.samuel, sortOrder: 0, active: true },
  { id: "lalisa", name: "Lalisa Fikadu", role: "Leader focus 2017/18", quote: "CHARIS Dirree Jaalalaa", imageUrl: media.testimonials.lalisa, sortOrder: 1, active: true },
  { id: "bontu", name: "Bontu Desalegn", role: "Leader focus 2017/18", quote: "CHARIS a place where feels like a home", imageUrl: media.testimonials.bontu, sortOrder: 2, active: true },
  { id: "bikila", name: "Bikila Getacho", role: "Leader focus 2015/16", quote: "Ayyaana Keessatti Wal Argina, Jaalala keessatti wal tiksina", imageUrl: media.testimonials.bikila, sortOrder: 3, active: true },
];

const defaultSite: SiteContent = {
  key: "charis",
  heroTag: "Amantii, michummaa fi tajaajila keessatti waliin",
  heroTitle: "WELCOME TO CHARIS",
  heroDescription: "Mana simannaa barattoota FOCUS JIT kan isaan amantiidhaan itti guddatan, michummaa cimaa itti ijaarratan, akkasumas waliin ta'anii hawaasa mooraa isaanii itti tajaajilan.",
  aboutEyebrow: "Waa'ee CHARIS",
  aboutTitle: "Amantii, Michummaa, fi Kaayyoo.",
  aboutText: "CHARIS bakka itti ijoolleen FOCUS JIT keessatti argaman wal argan, Bible study fi meeting family itti gaggeeffamuudha.",
  purposeEyebrow: "KAAYYOO CHARIS",
  purposeTitle: "Tokkummaan keenya humna keenya.",
  purposeText: "Amantii keessatti guddanna, michummaa keessatti jabaanna, tajaajila keessatti mul'anna.",
  footerText: "Tokkummaa barattoota FOCUS JIT—amantiidhaan guddachuu, michummaa hiika qabu ijaaruu, fi kaayyoodhaan tajaajiluu.",
};

export default function Home() {
  const [publicContent, setPublicContent] = useState<PublicContent | null>(null);

  useEffect(() => {
    void api<PublicContent>("/public-content").then(setPublicContent).catch(() => undefined);
  }, []);

  const site = publicContent?.site || defaultSite;
  const leaders = publicContent?.leaders || defaultLeaders;
  const testimonials = publicContent?.testimonials || defaultTestimonials;

  return (
    <main className="charis-page-enter min-h-screen bg-[#F4F6FA] text-[#101C3A]">
      <SiteHeader />
      <section id="home" className="relative isolate min-h-[650px] overflow-hidden bg-[#101C3A] text-white">
        <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,#172544_0%,#172544_42%,#11536C_100%)]" />
        <div className="absolute inset-0 -z-10 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:54px_54px] [mask-image:linear-gradient(to_bottom,black,transparent_82%)]" />
        <div className="charis-hero-glow absolute -right-32 top-28 -z-10 h-96 w-96 rounded-full bg-cyan-300/15 blur-3xl" />

        <div aria-hidden="true" className="h-16 sm:h-20" />

        <div className="charis-content-enter mx-auto grid min-h-[540px] max-w-7xl min-w-0 items-center justify-items-center gap-12 px-5 pb-20 pt-20 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:justify-items-stretch lg:gap-16">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/20 px-4 py-2 text-sm text-blue-100 backdrop-blur">
              <HeartHandshake className="h-4 w-4" /> {site.heroTag}
            </p>
            <h1 className="mt-7 text-5xl font-black leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              <span className="text-blue-300">{site.heroTitle}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/85 sm:text-xl">{site.heroDescription}</p>
            <Link href="/login" className="mt-9 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 font-bold text-[#104c74] shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-blue-50">
              Get started <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
          <CharisActivityFrame />
        </div>
        <div className="relative z-10 mx-auto -mt-8 flex w-full max-w-7xl justify-start px-5 pb-24 sm:px-8" aria-label="CHARIS message sequence">
          <CharisSlogan />
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#f2f8fc] to-transparent" />
      </section>

      <section id="about" className="charis-section-enter mx-auto max-w-7xl scroll-mt-24 px-5 pb-16 pt-8 sm:px-8 lg:pb-20">
        <div className="mb-9 max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#17649b]">{site.aboutEyebrow}</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{site.aboutTitle}</h2>
          <p className="mt-4 text-base leading-8 text-slate-600 sm:text-lg">{site.aboutText}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <article style={{ animationDelay: "80ms" }} className="charis-card-enter rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
            <BookOpen className="h-6 w-6 text-[#17649b]" />
            <h3 className="mt-4 text-lg font-bold">Amantiidhaan Guddachuu</h3>
            <p className="mt-2 leading-7 text-slate-600">Guddina hafuuraa fi jireenya gara-laafina, abdii, fi duudhaalee walootiin bocame jajjabeessuu.</p>
          </article>
          <article style={{ animationDelay: "160ms" }} className="charis-card-enter rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
            <UsersRound className="h-6 w-6 text-[#17649b]" />
            <h3 className="mt-4 text-lg font-bold">Michuu ofii Argachuu</h3>
            <p className="mt-2 leading-7 text-slate-600"> Imala barumsaa keessan guutuu keessatti michummaa dhugaa fi hawaasa wal-deeggaru ijaaruu.</p>
          </article>
          <article style={{ animationDelay: "240ms" }} className="charis-card-enter rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
            <HeartHandshake className="h-6 w-6 text-[#17649b]" />
            <h3 className="mt-4 text-lg font-bold">Kaayyoodhaan tajaajiluu</h3>
            <p className="mt-2 leading-7 text-slate-600">Namoota biroof yaaduuf fi mooraa keessatti gumaacha gaarii taasisuuf waliin hojjechuu.</p>
          </article>
        </div>
      </section>

      <section id="leaders" className="charis-section-enter mx-auto max-w-7xl scroll-mt-24 px-5 py-14 sm:px-8 lg:py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div><p className="text-sm font-bold uppercase tracking-[0.2em] text-[#007f96]">KOREE CHARIS · LEADERSHIP</p><h2 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Meet the CHARIS leaders</h2><p className="mt-3 max-w-2xl text-slate-600">Hooggantoota CHARIS barattoota tokkummaa keenya tajaajilanii fi deeggaran waliin wal-baraa.</p></div>
          <span className="charis-leaders-tag rounded-full border border-cyan-200 bg-[#e8fbfe] px-4 py-2 text-sm font-bold text-[#007f96]">CHARIS KAN KOOTI!</span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {leaders.map((leader, index) => (
            <article key={`${leader.name}-${index}`} style={{ animationDelay: `${(index % 4) * 90}ms` }} className="charis-card-enter charis-leader-card group relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-5 text-center shadow-sm transition-transform transition-shadow duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-950/10">
              <div className="charis-leader-portrait relative mx-auto h-28 w-28 overflow-hidden rounded-full border-[6px] border-[#dbe7f5] bg-[#101C3A] shadow-md transition-colors duration-300 group-hover:border-cyan-200">
                <Image src={leader.imageUrl || media.logo} alt={`${leader.name}, CHARIS leader`} fill sizes="112px" className="charis-leader-image object-cover object-[50%_25%]" />
              </div>
              <span className="charis-leader-badge mt-5 inline-flex rounded-full border border-cyan-200 bg-[#e8fbfe] px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#007f96]">CHARIS leader</span>
              <h3 className="mt-3 text-xl font-black tracking-tight text-[#101C3A]">{leader.name}</h3>
              <p className="mt-1 min-h-10 text-sm font-medium leading-5 text-slate-500">{leader.role}</p>
              <div className="mx-auto mt-4 h-1 w-10 rounded-full bg-[#00D9F5]" />
            </article>
          ))}
        </div>
      </section>

      <section id="purpose" className="charis-purpose-bridge relative overflow-hidden bg-[#101C3A] px-5 py-16 text-white sm:px-8 lg:py-20" aria-labelledby="charis-purpose-title">
        <div className="charis-purpose-grid absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-300">{site.purposeEyebrow}</p>
            <h2 id="charis-purpose-title" className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{site.purposeTitle}</h2>
            <p className="mt-4 text-base leading-8 text-blue-100/75 sm:text-lg">{site.purposeText}</p>
          </div>
          <div className="relative mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3">
            {[
              { icon: BookOpen, title: "Amantii", text: "Jireenya keenya keessatti Waaqayyoon beekuu fi guddachuu." },
              { icon: HeartHandshake, title: "Michummaa", text: "Wal dhaggeeffachuu, wal jajjabeessuu, fi akka maatiitti jiraachuu." },
              { icon: UsersRound, title: "Tajaajila", text: "Kennaa keenya walitti fidnee hawaasa keenyaaf bu'aa ta'uu." },
            ].map(({ icon: Icon, title, text }, index) => (
              <article key={title} style={{ animationDelay: `${index * 140}ms` }} className="charis-purpose-card charis-card-enter relative rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center backdrop-blur-sm">
                <span className="charis-purpose-icon mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-200 ring-1 ring-cyan-200/25"><Icon className="h-7 w-7" /></span>
                <h3 className="mt-5 text-xl font-black text-white">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-blue-100/70">{text}</p>
                <span className="mx-auto mt-5 block h-1 w-10 rounded-full bg-cyan-300" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="charis-section-enter scroll-mt-24 bg-[#101C3A] px-5 py-16 text-white sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-200">SAGALEEWWAN KAARIS (VOICES OF CHARIS)</p>
              <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Tokkummaa akka manaatti namatti dhaga&apos;amu.</h2>
              <p className="mt-4 text-base leading-8 text-blue-100/75">Tokkummaan dhugaan jechoota warra isa keessa jiraataniitiin dhaga&apos;ama.</p>
            </div>
            <span className="rounded-full border border-cyan-200/25 bg-white/5 px-4 py-2 text-sm font-semibold text-cyan-100">CHARIS KAN KOOTI!</span>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {testimonials.map((testimonial, index) => (
              <article key={testimonial.name} style={{ animationDelay: `${index * 100}ms` }} className="charis-card-enter charis-testimonial-card relative rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-[#1b2d50] to-[#14223e] p-6 shadow-xl shadow-[#071126]/25 transition-transform transition-shadow duration-300 hover:-translate-y-1 hover:shadow-cyan-950/30">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-cyan-200/70 bg-[#0b1725] p-0.5 shadow-[0_0_0_5px_rgba(0,217,245,0.08)]"><Image src={testimonial.imageUrl || media.logo} alt={`${testimonial.name}, testimonial portrait`} fill sizes="64px" className="rounded-full object-cover object-[50%_25%]" /></div>
                  <div className="min-w-0"><h3 className="truncate text-lg font-bold text-white">{testimonial.name}</h3><p className="mt-1 truncate text-xs font-medium uppercase tracking-[0.08em] text-cyan-100/65">{testimonial.role}</p></div>
                </div>
                <div className="mt-7 flex min-h-32 items-start gap-3 border-l-2 border-cyan-300/70 pl-4">
                  <Quote className="mt-1 h-7 w-7 shrink-0 text-cyan-300" aria-hidden="true" />
                  <blockquote className="text-lg font-bold leading-8 text-blue-50">“{testimonial.quote}”</blockquote>
                </div>
                <div className="mt-6 h-1 w-12 rounded-full bg-cyan-300" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="charis-section-enter scroll-mt-24 border-t border-blue-100 bg-gradient-to-b from-white to-[#eaf4fb] px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="pt-2">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#17649b]">Hooggantoota CHARIS Quunnami</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Yaada Keessan Dhaga&apos;uu Baay&apos;ee Jaallanna.</h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600">
              Gaaffii, yaada, ykn waan tokkummaa (fellowship) kanaaf qooduu barbaaddan qabduu? Garee CHARIS&apos;f ergaa ergaa. Bulchaan (administrator) keenya ergaa keessan fudhatee karaa imeelii (email) keessaniitiin deebii isiniif kenna.
            </p>
            <div className="mt-7 flex items-start gap-3 rounded-2xl border border-blue-100 bg-white/80 p-4 text-sm leading-6 text-slate-600 shadow-sm">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-800"><Mail className="h-4 w-4" /></span>
              <span><strong className="block text-slate-900">Quunnamtii Kallattii Garee Waliin</strong>Ergaan keessan iccitiidhaan kan eegamu yoo ta&apos;u, bulchaa (administrator) CHARIS qofaaf kan mul&apos;atu ta&apos;a.</span>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>

      <footer className="bg-[#102a3d] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <Link href="/" className="inline-flex items-center gap-3" aria-label="CHARIS home"><span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white"><Image src={media.logo} alt="FOCUS JIT logo" fill sizes="48px" className="object-contain p-0.5" /></span><span><span className="block text-base font-bold tracking-wide text-white">CHARIS</span><span className="text-sm text-white/65">FOCUS JIT</span></span></Link>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/70">{site.footerText}</p>
            <p className="mt-5 text-xs text-white/45">FOCUS JIT TTI · Koree CHARIS</p>
          </div>
          <div className="flex flex-col gap-5 md:items-end">
            <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/75"><Link href="#home" className="hover:text-blue-200">Home</Link><Link href="#about" className="hover:text-blue-200">About</Link><Link href="#leaders" className="hover:text-blue-200">Leaders</Link><Link href="#testimonials" className="hover:text-blue-200">Testimonials</Link><Link href="#contact" className="hover:text-blue-200">Contact</Link><Link href="/login" className="hover:text-blue-200">Sign in</Link></div>
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-white/55">Follow CHARIS</p>
              <div className="flex gap-3">
                {socialLinks.map(({ name, href, icon }) => (
                  <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} title={name} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:-translate-y-0.5 hover:bg-white/20">
                    {icon === "facebook" ? <span aria-hidden="true" className="text-xl font-black">f</span> : icon === "youtube" ? <Play aria-hidden="true" className="h-5 w-5 fill-current" /> : icon === "instagram" ? <Camera aria-hidden="true" className="h-5 w-5" /> : <Send aria-hidden="true" className="h-5 w-5" />}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 px-5 py-4 text-center text-xs text-white/50 sm:px-8">
          Developed by <span className="font-semibold text-white/75">Marara</span>
        </div>
      </footer>
    </main>
  );
}
