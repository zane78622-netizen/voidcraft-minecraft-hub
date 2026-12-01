import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { LayoutDashboard, ShieldCheck, Users, Ticket, Crown, LogOut, Search, Plus, Home, Settings } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { rankClass, skinHead, COLOR_NAMES, colorLabel, colorVar, SITE_COLOR_DEFAULTS } from "@/lib/void/ranks";
import { useOnline } from "@/lib/void/online";
import { passwordChangeError } from "@/lib/void/password";
import { Particles } from "@/components/void/Particles";
import bannerImg from "@/assets/panel-void-islands.jpg";
import boxImg from "@/assets/mode-boxpvp.jpg";
import earthImg from "@/assets/mode-earth.jpg";

export const Route = createFileRoute("/_authenticated/panel")({
  head: () => ({
    meta: [
      { title: "Panou — VoidCraft" },
      { name: "description", content: "Profilul tău VoidCraft, ranguri, echipa staff și tichete." },
      { property: "og:title", content: "Panou — VoidCraft" },
      { property: "og:description", content: "Panoul comunității VoidCraft." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Panel,
});

type Rank = { id: string; name: string; color: string; weight: number; permissions: string[] };
type Profile = { id: string; minecraft_username: string; created_at: string };
type TicketRow = { id: string; owner_id: string; category: string; title: string; body: string; status: string; created_at: string };

const panelQuery = (userId: string) => ({
  queryKey: ["panel", userId],
  queryFn: async () => {
    const [ranks, profiles, roles, tickets, colors] = await Promise.all([
      supabase.from("ranks").select("*").order("weight", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at"),
      supabase.from("user_roles").select("*"),
      supabase.from("tickets").select("*").order("created_at", { ascending: false }),
      supabase.from("site_colors").select("key,color"),
    ]);
    const err = ranks.error ?? profiles.error ?? roles.error ?? tickets.error ?? colors.error;
    if (err) throw err;
    const siteColors: Record<string, string> = { ...SITE_COLOR_DEFAULTS, ...Object.fromEntries((colors.data ?? []).map((c) => [c.key, c.color])) };
    return { ranks: ranks.data as Rank[], profiles: profiles.data as Profile[], roles: roles.data ?? [], tickets: tickets.data as TicketRow[], siteColors };
  },
});

function RankBadge({ rank }: { rank?: Rank | undefined }) {
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold uppercase tracking-wider ${rankClass(rank?.color)}`}>
      {rank?.name ?? "Jucător"}
    </span>
  );
}

const tabs = [
  { id: "overview", label: "Prezentare", icon: LayoutDashboard },
  { id: "staff", label: "Echipa staff", icon: ShieldCheck },
  { id: "members", label: "Membri", icon: Users },
  { id: "ranks", label: "Ranguri", icon: Crown },
  { id: "tickets", label: "Tichete", icon: Ticket },
  { id: "settings", label: "Setări", icon: Settings },
] as const;
type Tab = (typeof tabs)[number]["id"];

function Panel() {
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("overview");
  const { data, isLoading, error } = useQuery(panelQuery(userId));

  const rankOf = (uid: string) => {
    const r = data?.roles.find((x) => x.user_id === uid);
    return data?.ranks.find((k) => k.id === r?.rank_id);
  };
  const me = data?.profiles.find((p) => p.id === userId);
  const myRank = rankOf(userId);
  const can = (p: string) => !!myRank && (myRank.permissions.includes("*") || myRank.permissions.includes(p));

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="relative min-h-screen bg-background font-sans text-foreground lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-primary/15 blur-[140px]" />
        <div className="absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-primary-glow/10 blur-[140px]" />
        <Particles className="opacity-60" />
      </div>
      <aside className="relative z-10 border-b border-border bg-card/60 p-5 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <Link to="/" className="font-display text-lg font-black tracking-wider">VOID<span className="text-gradient">CRAFT</span></Link>
        <nav className="mt-6 flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${tab === t.id ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
          <Link to="/" className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground">
            <Home className="h-4 w-4" /> Site
          </Link>
        </nav>
        {me && (
          <div className="mt-6 hidden rounded-2xl border border-border bg-background/60 p-3 lg:block">
            <div className="flex items-center gap-3">
              <img src={skinHead(me.minecraft_username, 40)} alt="" className="h-10 w-10 rounded-lg" />
              <div className="min-w-0"><p className="truncate text-sm font-bold">{me.minecraft_username}</p><RankBadge rank={myRank} /></div>
            </div>
            <button onClick={() => void signOut()} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-border py-2 text-xs font-semibold hover:border-destructive hover:text-destructive">
              <LogOut className="h-3.5 w-3.5" /> Deconectare
            </button>
          </div>
        )}
      </aside>

      <main className="relative z-10 p-5 sm:p-8">
        {isLoading && <p className="text-muted-foreground">Se încarcă panoul…</p>}
        {error && <p className="text-destructive">Panoul nu s-a putut încărca. Reîmprospătează pagina.</p>}
        {data && me && (
          <>
            {tab === "overview" && <Overview me={me} rank={myRank} data={data} rankOf={rankOf} />}
            {tab === "staff" && <StaffList data={data} rankOf={rankOf} />}
            {tab === "members" && <Members data={data} rankOf={rankOf} myRank={myRank} canManage={can("staff")} userId={userId} />}
            {tab === "ranks" && <Ranks ranks={data.ranks} roles={data.roles} isFounder={can("*")} />}
            {tab === "tickets" && <Tickets tickets={data.tickets} profiles={data.profiles} userId={userId} isStaff={can("tickets")} />}
            {tab === "settings" && <SettingsTab siteColors={data.siteColors} isFounder={can("*")} />}
            <button onClick={() => void signOut()} className="mt-10 flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive lg:hidden"><LogOut className="h-4 w-4" /> Deconectare</button>
          </>
        )}
      </main>
    </div>
  );
}

type Data = NonNullable<Awaited<ReturnType<ReturnType<typeof panelQuery>["queryFn"]>>>;
type RankOf = (uid: string) => Rank | undefined;

function Title({ t, s }: { t: string; s: string }) {
  return <div className="mb-8"><h1 className="font-display text-3xl font-black">{t}</h1><p className="mt-1 text-muted-foreground">{s}</p></div>;
}

function Overview({ me, rank, data, rankOf }: { me: Profile; rank: Rank | undefined; data: Data; rankOf: RankOf }) {
  const staff = data.profiles.filter((p) => rankOf(p.id));
  const open = data.tickets.filter((t) => t.status !== "Closed").length;
  const online = useOnline();
  return (
    <>
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-border bg-card p-8 glow">
        <img src={bannerImg} alt="" width={1536} height={640} className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-linear-to-r from-card via-card/80 to-transparent" />
        <div className="relative flex flex-wrap items-center gap-6">
          <img src={`https://mc-heads.net/body/${encodeURIComponent(me.minecraft_username)}/120`} alt={`Skin-ul lui ${me.minecraft_username}`} className="h-40 animate-float" />
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Bine ai revenit</p>
            <h1 className="mt-1 font-display text-4xl font-black">{me.minecraft_username}</h1>
            <div className="mt-3 flex items-center gap-3"><RankBadge rank={rank} /><span className="text-xs text-muted-foreground">Înscris pe {new Date(me.created_at).toLocaleDateString("ro-RO")}</span></div>
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[["Jucători online", online], ["Membri", data.profiles.length], ["Staff", staff.length], ["Ranguri", data.ranks.length], ["Tichete deschise", open]].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-border bg-card/80 p-5 backdrop-blur transition hover:-translate-y-1 hover:border-primary/60 hover:glow">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{l}</p>
            <p className="mt-2 font-display text-3xl font-black text-gradient">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {[{ img: boxImg, n: "BoxPvP", d: "Luptă, urcă în clasament și câștigă premii.", c: data.siteColors["boxpvp"] }, { img: earthImg, n: "Survival Earth", d: "Fondează un oraș și crește-ți națiunea.", c: data.siteColors["earth"] }].map((m) => (
          <div key={m.n} className="group relative h-56 overflow-hidden rounded-3xl border border-border">
            <img src={m.img} alt={m.n} loading="lazy" width={1024} height={640} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-linear-to-t from-background via-background/40 to-transparent" />
            <div className="absolute bottom-0 p-6">
              <p className="font-display text-2xl font-black" style={{ color: colorVar(m.c) }}>{m.n}</p>
              <p className="text-sm text-muted-foreground">{m.d}</p>
              <p className="mt-2 font-mono text-xs">voidcraft.top</p>
            </div>
          </div>
        ))}
      </div>
      <a href="https://discord.gg/ReBdN5bgMQ" target="_blank" rel="noreferrer" className="mt-5 flex items-center justify-between gap-4 rounded-3xl bg-discord p-6 font-bold text-primary-foreground transition hover:brightness-110">
        <span>Intră pe Discord-ul VoidCraft pentru evenimente și suport</span><span>→</span>
      </a>
    </>
  );
}

function StaffList({ data, rankOf }: { data: Data; rankOf: RankOf }) {
  const staff = data.profiles.filter((p) => rankOf(p.id)).sort((a, b) => (rankOf(b.id)?.weight ?? 0) - (rankOf(a.id)?.weight ?? 0));
  return (
    <>
      <Title t="Echipa staff" s="Oamenii din spatele VoidCraft." />
      {!staff.length && <p className="text-muted-foreground">Încă nu există membri staff.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {staff.map((p) => (
          <div key={p.id} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-primary/50">
            <img src={skinHead(p.minecraft_username, 56)} alt="" className="h-14 w-14 shrink-0 rounded-xl" />
            <div className="min-w-0"><p className="truncate font-bold">{p.minecraft_username}</p><RankBadge rank={rankOf(p.id)} /></div>
          </div>
        ))}
      </div>
    </>
  );
}

function Members({ data, rankOf, myRank, canManage, userId }: { data: Data; rankOf: RankOf; myRank: Rank | undefined; canManage: boolean; userId: string }) {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const setRank = useMutation({
    mutationFn: async ({ target, rank }: { target: string; rank: string | null }) => {
      const { error } = await supabase.rpc("set_member_rank", { target, new_rank: rank as string });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Rang actualizat"); void qc.invalidateQueries({ queryKey: ["panel"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const myW = myRank?.weight ?? 0;
  const list = data.profiles.filter((p) => p.minecraft_username.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Title t="Membri" s={canManage ? "Oferă sau scoate ranguri sub rangul tău." : "Toți cei înregistrați pe VoidCraft."} />
      <label className="mb-5 flex max-w-sm items-center gap-2 rounded-xl border border-input bg-card px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input aria-label="Caută membri" placeholder="Caută numele de Minecraft…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent text-sm outline-hidden" />
      </label>
      <div className="overflow-hidden rounded-2xl border border-border">
        {list.map((p) => {
          const r = rankOf(p.id);
          const manageable = canManage && p.id !== userId && (r?.weight ?? 0) < myW;
          return (
            <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card px-4 py-3 last:border-b-0">
              <div className="flex min-w-0 items-center gap-3">
                <img src={skinHead(p.minecraft_username, 36)} alt="" className="h-9 w-9 shrink-0 rounded-lg" />
                <span className="truncate font-semibold">{p.minecraft_username}</span>
              </div>
              {manageable ? (
                <select aria-label={`Rang pentru ${p.minecraft_username}`} value={r?.id ?? ""} disabled={setRank.isPending}
                  onChange={(e) => setRank.mutate({ target: p.id, rank: e.target.value || null })}
                  className="rounded-lg border border-input bg-background px-2 py-1.5 text-sm">
                  <option value="">Jucător</option>
                  {data.ranks.filter((k) => k.weight < myW).map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
                </select>
              ) : <RankBadge rank={r} />}
            </div>
          );
        })}
      </div>
    </>
  );
}

function ColorSelect({ label, value, onChange, disabled }: { label: string; value: string; onChange: (c: string) => void; disabled?: boolean }) {
  return (
    <select aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-input bg-background px-2 py-1 text-xs">
      {COLOR_NAMES.map((c) => <option key={c} value={c}>{colorLabel[c]}</option>)}
    </select>
  );
}

function Ranks({ ranks, roles, isFounder }: { ranks: Rank[]; roles: Data["roles"]; isFounder: boolean }) {
  const qc = useQueryClient();
  const setColor = useMutation({
    mutationFn: async ({ id, color }: { id: string; color: string }) => {
      const { error } = await supabase.rpc("set_rank_color", { target_rank: id, new_color: color });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Culoare actualizată"); void qc.invalidateQueries({ queryKey: ["panel"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <>
      <Title t="Ranguri și permisiuni" s="Responsabilități clare. Acces securizat." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ranks.map((r) => (
          <div key={r.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between"><RankBadge rank={r} /><span className="text-xs text-muted-foreground">{roles.filter((x) => x.rank_id === r.id).length} membri</span></div>
            {isFounder && <div className="mt-3"><ColorSelect label={`Culoare pentru ${r.name}`} value={r.color} disabled={setColor.isPending} onChange={(c) => setColor.mutate({ id: r.id, color: c })} /></div>}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {r.permissions.map((p) => <span key={p} className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{p === "*" ? "Toate permisiunile" : (permLabel[p] ?? p)}</span>)}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

const statusLabel: Record<string, string> = { Open: "Deschis", "In progress": "În lucru", Closed: "Închis" };
const catLabel: Record<string, string> = { General: "General", BoxPvP: "BoxPvP", "Survival Earth": "Survival Earth", Report: "Raportare", Appeal: "Contestație" };
const permLabel: Record<string, string> = { tickets: "tichete", punishments: "sancțiuni", applications: "aplicații", staff: "staff" };
const statusClass: Record<string, string> = { Open: "text-earth", "In progress": "text-rank-gold", Closed: "text-muted-foreground" };

function Tickets({ tickets, profiles, userId, isStaff }: { tickets: TicketRow[]; profiles: Profile[]; userId: string; isStaff: boolean }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", category: "General" });
  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("tickets").insert({ ...form, owner_id: userId });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Tichet trimis către staff"); setForm({ title: "", body: "", category: "General" }); setOpen(false); void qc.invalidateQueries({ queryKey: ["panel"] }); },
    onError: () => toast.error("Tichetul nu a putut fi trimis. Verifică titlul (3–120 caractere)."),
  });
  const status = useMutation({
    mutationFn: async ({ id, s }: { id: string; s: string }) => {
      const { error } = await supabase.from("tickets").update({ status: s }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["panel"] }),
    onError: () => toast.error("Tichetul nu a putut fi actualizat."),
  });
  const name = (id: string) => profiles.find((p) => p.id === id)?.minecraft_username ?? "Necunoscut";
  const field = "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm";
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Title t="Tichete" s={isStaff ? "Toate tichetele jucătorilor." : "Primește ajutor de la echipa staff."} />
        <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-xl bg-grad px-4 py-2.5 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" /> Tichet nou</button>
      </div>
      {open && (
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); create.mutate(); }} className="mb-6 grid gap-3 rounded-2xl border border-border bg-card p-5">
          <select aria-label="Categorie" className={field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {["General", "BoxPvP", "Survival Earth", "Report", "Appeal"].map((c) => <option key={c} value={c}>{catLabel[c] ?? c}</option>)}
          </select>
          <input aria-label="Titlu" placeholder="Titlu" required minLength={3} maxLength={120} className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea aria-label="Mesaj" placeholder="Descrie problema ta…" required rows={4} className={field} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          <button disabled={create.isPending} className="justify-self-start rounded-xl bg-primary px-5 py-2 text-sm font-bold text-primary-foreground">Trimite tichetul</button>
        </form>
      )}
      {!tickets.length && <p className="text-muted-foreground">Încă nu există tichete.</p>}
      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="mr-2 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-bold">{catLabel[t.category] ?? t.category}</span>
                <span className="font-bold">{t.title}</span>
              </div>
              {isStaff ? (
                <select aria-label="Status tichet" value={t.status} onChange={(e) => status.mutate({ id: t.id, s: e.target.value })} className="rounded-lg border border-input bg-background px-2 py-1 text-sm">
                  {["Open", "In progress", "Closed"].map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
                </select>
              ) : <span className={`text-sm font-bold ${statusClass[t.status] ?? ""}`}>● {statusLabel[t.status] ?? t.status}</span>}
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{t.body}</p>
            <p className="mt-3 text-xs text-muted-foreground">de {name(t.owner_id)} · {new Date(t.created_at).toLocaleString("ro-RO")}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function SettingsTab({ siteColors, isFounder }: { siteColors: Record<string, string>; isFounder: boolean }) {
  const qc = useQueryClient();
  const [pw, setPw] = useState({ old: "", next: "", confirm: "" });
  const changePw = useMutation({
    mutationFn: async () => {
      const msg = passwordChangeError(pw.old, pw.next, pw.confirm);
      if (msg) throw new Error(msg);
      const { data: u } = await supabase.auth.getUser();
      const email = u.user?.email;
      if (!email) throw new Error("Sesiune expirată. Autentifică-te din nou.");
      const { error: bad } = await supabase.auth.signInWithPassword({ email, password: pw.old });
      if (bad) throw new Error("Parola veche este greșită.");
      const { error } = await supabase.auth.updateUser({ password: pw.next });
      if (error) throw new Error("Parola nu a putut fi schimbată. Încearcă altă parolă.");
    },
    onSuccess: () => { toast.success("Parola a fost schimbată"); setPw({ old: "", next: "", confirm: "" }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const setSite = useMutation({
    mutationFn: async ({ key, color }: { key: string; color: string }) => {
      const { error } = await supabase.rpc("set_site_color", { target_key: key, new_color: color });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Culoarea secțiunii a fost actualizată pe site"); void qc.invalidateQueries({ queryKey: ["panel"] }); void qc.invalidateQueries({ queryKey: ["site_colors"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const field = "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm";
  return (
    <>
      <Title t="Setări" s="Contul tău și aspectul site-ului." />
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); changePw.mutate(); }} className="grid max-w-md gap-3 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-bold">Schimbă parola</h2>
        <input type="password" aria-label="Parola veche" placeholder="Parola veche" required autoComplete="current-password" className={field} value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} />
        <input type="password" aria-label="Parola nouă" placeholder="Parola nouă (minim 8 caractere)" required minLength={8} autoComplete="new-password" className={field} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
        <input type="password" aria-label="Confirmă parola nouă" placeholder="Confirmă parola nouă" required autoComplete="new-password" className={field} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
        {pw.confirm && pw.next !== pw.confirm && <p className="text-xs text-destructive">Cele două parole noi nu sunt identice.</p>}
        <button disabled={changePw.isPending} className="justify-self-start rounded-xl bg-grad px-5 py-2 text-sm font-bold text-primary-foreground">Salvează parola</button>
      </form>
      {isFounder && (
        <div className="mt-6 grid max-w-md gap-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-bold">Culorile secțiunilor</h2>
          <p className="text-sm text-muted-foreground">Se schimbă imediat pe pagina principală și în panou.</p>
          {([["boxpvp", "BoxPvP"], ["earth", "Survival Earth"]] as const).map(([k, n]) => (
            <div key={k} className="flex items-center justify-between gap-3">
              <span className="font-semibold" style={{ color: colorVar(siteColors[k]) }}>{n}</span>
              <ColorSelect label={`Culoare pentru ${n}`} value={siteColors[k] ?? "violet"} disabled={setSite.isPending} onChange={(c) => setSite.mutate({ key: k, color: c })} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
