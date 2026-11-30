import { createFileRoute, Link } from "@tanstack/react-router";
import { PUBLIC_RANKS, rankClass } from "@/lib/void/ranks";
import { useState } from "react";
import {
  Swords, Globe2, ShieldCheck, Ticket, FileText, Gavel, ScrollText, Megaphone, ChevronDown,
  Box, Trophy, Coins, Mountain, Users, Map, Pickaxe, Sparkles, Copy, Check, LayoutDashboard,
} from "lucide-react";
import { Particles } from "@/components/void/Particles";
import heroImg from "@/assets/void-world.jpg";

const DISCORD = "https://discord.gg/ReBdN5bgMQ";
const SERVER_IP = "voidcraft.top";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VoidCraft — BoxPvP & Survival Earth Minecraft Server" },
      { name: "description", content: "Join VoidCraft: competitive BoxPvP, a full-scale Survival Earth map and a staff panel for tickets, applications and rules." },
      { property: "og:title", content: "VoidCraft — BoxPvP & Survival Earth" },
      { property: "og:description", content: "Competitive BoxPvP, Survival Earth and an active community on Discord." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function DiscordIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.9 19.9 0 0 0 6 3l1.3-2.1a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8 15.4c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.6 8 10.6s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z" />
    </svg>
  );
}

function DiscordButton({ big = false }: { big?: boolean }) {
  return (
    <a
      href={DISCORD}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-2 rounded-xl bg-discord font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:brightness-110 ${big ? "px-7 py-4 text-base" : "px-4 py-2 text-sm"}`}
    >
      <DiscordIcon className={big ? "h-6 w-6" : "h-4 w-4"} /> Join Discord
    </a>
  );
}

function CopyIp() {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => { void navigator.clipboard.writeText(SERVER_IP); setDone(true); setTimeout(() => setDone(false), 1800); }}
      className="inline-flex items-center gap-3 rounded-xl border border-primary/40 bg-card/70 px-6 py-4 font-mono text-base font-semibold backdrop-blur transition hover:border-primary hover:glow"
    >
      {done ? <Check className="h-5 w-5 text-earth" /> : <Copy className="h-5 w-5 text-primary" />}
      {done ? "Copied!" : SERVER_IP}
    </button>
  );
}

const modes = [
  {
    id: "boxpvp", name: "BoxPvP", tag: "Fast · Competitive", icon: Swords, color: "text-pvp", border: "hover:border-pvp/60",
    text: "Spawn in the arena, mine resource boxes, gear up and fight. No long grind — every minute counts.",
    features: [
      { icon: Box, t: "Resource boxes", d: "Mine tiered blocks that respawn to craft gear fast." },
      { icon: Trophy, t: "Kill streaks & leaderboards", d: "Climb weekly rankings and earn rewards." },
      { icon: Coins, t: "Economy & shop", d: "Sell your loot, buy enchants, keys and upgrades." },
      { icon: Sparkles, t: "Custom enchants & crates", d: "Unique items you won't find anywhere else." },
    ],
  },
  {
    id: "earth", name: "Survival Earth", tag: "Explore · Build · Conquer", icon: Globe2, color: "text-earth", border: "hover:border-earth/60",
    text: "Survive on a scaled map of the real Earth. Pick a country, found a town and grow your nation.",
    features: [
      { icon: Map, t: "Real-world map", d: "Continents, mountains and oceans at Minecraft scale." },
      { icon: Users, t: "Towns & nations", d: "Claim land, invite friends, form alliances or wage war." },
      { icon: Mountain, t: "Pure survival", d: "Classic gameplay with land protection against griefing." },
      { icon: Pickaxe, t: "Player economy", d: "Trade with other players and build your empire." },
    ],
  },
];

const panel = [
  { icon: Ticket, t: "Tickets", d: "Open a support ticket and talk with staff directly.", n: "Support" },
  { icon: FileText, t: "Staff applications", d: "Apply for Helper, Builder or Moderator.", n: "Recruiting" },
  { icon: Gavel, t: "Punishments", d: "Transparent ban and mute history with appeals.", n: "Fair play" },
  { icon: ScrollText, t: "Rules", d: "Always-up-to-date rules for every game mode.", n: "Official" },
  { icon: Megaphone, t: "Announcements", d: "Updates, events and new seasons first.", n: "News" },
  { icon: ShieldCheck, t: "Ranks & permissions", d: "Secure staff roles from Helper to Founder.", n: "Staff" },
];

function Index() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background font-sans text-foreground">
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-background/60 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <a href="#top" className="font-display text-lg font-black tracking-wider">
            VOID<span className="text-gradient">CRAFT</span>
          </a>
          <div className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground md:flex">
            <a href="#modes" className="hover:text-foreground">Game modes</a>
            <a href="#boxpvp" className="hover:text-foreground">BoxPvP</a>
            <a href="#earth" className="hover:text-foreground">Survival Earth</a>
            <a href="#panel" className="hover:text-foreground">Panel</a>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/panel" className="hidden rounded-xl border border-border px-4 py-2 text-sm font-bold hover:border-primary sm:inline-flex">Panel login</Link>
            <DiscordButton />
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section id="top" className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 pt-20">
        <img src={heroImg} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-linear-to-b from-background/40 via-background/70 to-background" />
        <div className="absolute left-1/2 top-1/3 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-primary/25 blur-[120px]" />
        <Particles />
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-card/60 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-accent-foreground backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-earth" /> Server online · Java & Bedrock
          </span>
          <h1 className="mt-6 font-display text-6xl font-black leading-[0.95] tracking-tight sm:text-8xl">
            ENTER THE <span className="text-gradient">VOID</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Two worlds, one community. Battle it out in <b className="text-pvp">BoxPvP</b> or build your nation in{" "}
            <b className="text-earth">Survival Earth</b>.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <CopyIp />
            <DiscordButton big />
          </div>
        </div>
        <a href="#modes" className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground">
          Scroll to explore <ChevronDown className="h-6 w-6 animate-scroll-hint text-primary" />
        </a>
      </section>

      {/* Stats */}
      <section className="relative z-10 mx-auto -mt-10 max-w-5xl px-5">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {[["2", "Game modes"], ["24/7", "Uptime"], ["1.20+", "Version"], ["Active", "Staff team"]].map(([v, l]) => (
            <div key={l} className="bg-card p-6 text-center">
              <div className="font-display text-3xl font-black text-gradient">{v}</div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Modes */}
      <section id="modes" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-28">
        <p className="text-center text-sm font-bold uppercase tracking-[0.3em] text-primary">Game modes</p>
        <h2 className="mt-3 text-center font-display text-4xl font-black sm:text-5xl">Choose your world</h2>
        <div className="mt-16 space-y-10">
          {modes.map((m, i) => (
            <article key={m.id} id={m.id} className={`group scroll-mt-24 grid gap-10 rounded-3xl border border-border bg-card/60 p-8 transition md:p-12 lg:grid-cols-2 ${m.border}`}>
              <div className={i % 2 ? "lg:order-2" : ""}>
                <div className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary animate-float ${m.color}`}>
                  <m.icon className="h-8 w-8" />
                </div>
                <p className={`mt-6 text-xs font-bold uppercase tracking-[0.25em] ${m.color}`}>{m.tag}</p>
                <h3 className="mt-2 font-display text-4xl font-black">{m.name}</h3>
                <p className="mt-4 text-lg text-muted-foreground">{m.text}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <span className="rounded-lg bg-secondary px-3 py-2 font-mono text-sm">/server {m.id}</span>
                  <a href={DISCORD} target="_blank" rel="noreferrer" className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:border-primary">Discuss on Discord →</a>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {m.features.map((f) => (
                  <div key={f.t} className="rounded-2xl border border-border bg-background/60 p-5 transition hover:-translate-y-1">
                    <f.icon className={`h-6 w-6 ${m.color}`} />
                    <h4 className="mt-3 font-bold">{f.t}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Panel */}
      <section id="panel" className="relative scroll-mt-16 overflow-hidden border-y border-border bg-card/40 py-28">
        <Particles className="opacity-50" />
        <div className="relative mx-auto max-w-7xl px-5">
          <p className="text-center text-sm font-bold uppercase tracking-[0.3em] text-primary">Community panel</p>
          <h2 className="mt-3 text-center font-display text-4xl font-black sm:text-5xl">Everything in one place</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">Tickets, applications, punishments and rules — managed by the VoidCraft staff team.</p>

          <div className="mt-14 overflow-hidden rounded-3xl border border-border bg-background glow">
            <div className="flex items-center gap-2 border-b border-border px-5 py-3">
              <span className="h-3 w-3 rounded-full bg-pvp" /><span className="h-3 w-3 rounded-full bg-chart-4" /><span className="h-3 w-3 rounded-full bg-earth" />
              <span className="ml-3 flex items-center gap-2 text-xs font-semibold text-muted-foreground"><LayoutDashboard className="h-4 w-4" /> VoidCraft Panel</span>
            </div>
            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
              {panel.map((p) => (
                <div key={p.t} className="group rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-primary/60">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground"><p.icon className="h-5 w-5" /></div>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{p.n}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{p.t}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{p.d}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border p-6">
              <Link to="/panel" className="rounded-xl bg-grad px-6 py-3 font-bold text-primary-foreground transition hover:brightness-110">Open the panel</Link>
              <Link to="/auth" className="rounded-xl border border-border px-6 py-3 font-bold hover:border-primary">Create account</Link>
            </div>
          </div>

          <h3 className="mt-20 text-center font-display text-3xl font-black">Server ranks</h3>
          <p className="mt-2 text-center text-muted-foreground">From T-Helper to Founder — the team that keeps VoidCraft running.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PUBLIC_RANKS.map((r) => (
              <div key={r.name} className={`rounded-2xl border bg-card p-5 transition hover:-translate-y-1 ${rankClass(r.color)}`}>
                <p className="font-display text-xl font-black">{r.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-5 py-28">
        <div className="relative overflow-hidden rounded-3xl bg-grad p-12 text-center text-primary-foreground">
          <h2 className="font-display text-4xl font-black sm:text-5xl">Ready to join?</h2>
          <p className="mx-auto mt-4 max-w-xl opacity-90">Join our Discord for events, giveaways, support and to meet the community.</p>
          <div className="mt-8 flex justify-center"><DiscordButton big /></div>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} VoidCraft · Not affiliated with Mojang or Microsoft.
      </footer>
    </div>
  );
}
