import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { LayoutDashboard, ShieldCheck, Users, Ticket, Crown, LogOut, Search, Plus, Home } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { rankClass, skinHead } from "@/lib/void/ranks";

export const Route = createFileRoute("/_authenticated/panel")({
  head: () => ({
    meta: [
      { title: "Panel — VoidCraft" },
      { name: "description", content: "Your VoidCraft profile, ranks, staff team and tickets." },
      { property: "og:title", content: "Panel — VoidCraft" },
      { property: "og:description", content: "VoidCraft community panel." },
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
    const [ranks, profiles, roles, tickets] = await Promise.all([
      supabase.from("ranks").select("*").order("weight", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at"),
      supabase.from("user_roles").select("*"),
      supabase.from("tickets").select("*").order("created_at", { ascending: false }),
    ]);
    const err = ranks.error ?? profiles.error ?? roles.error ?? tickets.error;
    if (err) throw err;
    return { ranks: ranks.data as Rank[], profiles: profiles.data as Profile[], roles: roles.data ?? [], tickets: tickets.data as TicketRow[] };
  },
});

function RankBadge({ rank }: { rank?: Rank | undefined }) {
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold uppercase tracking-wider ${rankClass(rank?.color)}`}>
      {rank?.name ?? "Player"}
    </span>
  );
}

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "staff", label: "Staff team", icon: ShieldCheck },
  { id: "members", label: "Members", icon: Users },
  { id: "ranks", label: "Ranks", icon: Crown },
  { id: "tickets", label: "Tickets", icon: Ticket },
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
    <div className="min-h-screen bg-background font-sans text-foreground lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-card/60 p-5 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <Link to="/" className="font-display text-lg font-black tracking-wider">VOID<span className="text-gradient">CRAFT</span></Link>
        <nav className="mt-6 flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${tab === t.id ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
          <Link to="/" className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground">
            <Home className="h-4 w-4" /> Website
          </Link>
        </nav>
        {me && (
          <div className="mt-6 hidden rounded-2xl border border-border bg-background/60 p-3 lg:block">
            <div className="flex items-center gap-3">
              <img src={skinHead(me.minecraft_username, 40)} alt="" className="h-10 w-10 rounded-lg" />
              <div className="min-w-0"><p className="truncate text-sm font-bold">{me.minecraft_username}</p><RankBadge rank={myRank} /></div>
            </div>
            <button onClick={() => void signOut()} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-border py-2 text-xs font-semibold hover:border-destructive hover:text-destructive">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        )}
      </aside>

      <main className="p-5 sm:p-8">
        {isLoading && <p className="text-muted-foreground">Loading panel…</p>}
        {error && <p className="text-destructive">The panel couldn't load. Please refresh.</p>}
        {data && me && (
          <>
            {tab === "overview" && <Overview me={me} rank={myRank} data={data} rankOf={rankOf} />}
            {tab === "staff" && <StaffList data={data} rankOf={rankOf} />}
            {tab === "members" && <Members data={data} rankOf={rankOf} myRank={myRank} canManage={can("staff")} userId={userId} />}
            {tab === "ranks" && <Ranks ranks={data.ranks} roles={data.roles} />}
            {tab === "tickets" && <Tickets tickets={data.tickets} profiles={data.profiles} userId={userId} isStaff={can("tickets")} />}
            <button onClick={() => void signOut()} className="mt-10 flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive lg:hidden"><LogOut className="h-4 w-4" /> Sign out</button>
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
  return (
    <>
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-border bg-card p-8">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-6">
          <img src={`https://mc-heads.net/body/${encodeURIComponent(me.minecraft_username)}/120`} alt={`${me.minecraft_username}'s skin`} className="h-40 animate-float" />
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Welcome back</p>
            <h1 className="mt-1 font-display text-4xl font-black">{me.minecraft_username}</h1>
            <div className="mt-3 flex items-center gap-3"><RankBadge rank={rank} /><span className="text-xs text-muted-foreground">Joined {new Date(me.created_at).toLocaleDateString()}</span></div>
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Members", data.profiles.length], ["Staff", staff.length], ["Ranks", data.ranks.length], ["Open tickets", open]].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{l}</p>
            <p className="mt-2 font-display text-3xl font-black text-gradient">{v}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function StaffList({ data, rankOf }: { data: Data; rankOf: RankOf }) {
  const staff = data.profiles.filter((p) => rankOf(p.id)).sort((a, b) => (rankOf(b.id)?.weight ?? 0) - (rankOf(a.id)?.weight ?? 0));
  return (
    <>
      <Title t="Staff team" s="The people behind VoidCraft." />
      {!staff.length && <p className="text-muted-foreground">No staff members yet.</p>}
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
    onSuccess: () => { toast.success("Rank updated"); void qc.invalidateQueries({ queryKey: ["panel"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const myW = myRank?.weight ?? 0;
  const list = data.profiles.filter((p) => p.minecraft_username.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Title t="Members" s={canManage ? "Give or remove ranks below your own." : "Everyone registered on VoidCraft."} />
      <label className="mb-5 flex max-w-sm items-center gap-2 rounded-xl border border-input bg-card px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input aria-label="Search members" placeholder="Search Minecraft name…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent text-sm outline-hidden" />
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
                <select aria-label={`Rank for ${p.minecraft_username}`} value={r?.id ?? ""} disabled={setRank.isPending}
                  onChange={(e) => setRank.mutate({ target: p.id, rank: e.target.value || null })}
                  className="rounded-lg border border-input bg-background px-2 py-1.5 text-sm">
                  <option value="">Player</option>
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

function Ranks({ ranks, roles }: { ranks: Rank[]; roles: Data["roles"] }) {
  return (
    <>
      <Title t="Ranks & permissions" s="Clear responsibilities. Secure access." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ranks.map((r) => (
          <div key={r.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between"><RankBadge rank={r} /><span className="text-xs text-muted-foreground">{roles.filter((x) => x.rank_id === r.id).length} members</span></div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {r.permissions.map((p) => <span key={p} className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{p === "*" ? "All permissions" : p}</span>)}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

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
    onSuccess: () => { toast.success("Ticket sent to staff"); setForm({ title: "", body: "", category: "General" }); setOpen(false); void qc.invalidateQueries({ queryKey: ["panel"] }); },
    onError: () => toast.error("Couldn't send the ticket. Check the title (3–120 characters)."),
  });
  const status = useMutation({
    mutationFn: async ({ id, s }: { id: string; s: string }) => {
      const { error } = await supabase.from("tickets").update({ status: s }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["panel"] }),
    onError: () => toast.error("Couldn't update the ticket."),
  });
  const name = (id: string) => profiles.find((p) => p.id === id)?.minecraft_username ?? "Unknown";
  const field = "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm";
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Title t="Tickets" s={isStaff ? "All player tickets." : "Get help from the staff team."} />
        <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-xl bg-grad px-4 py-2.5 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" /> New ticket</button>
      </div>
      {open && (
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); create.mutate(); }} className="mb-6 grid gap-3 rounded-2xl border border-border bg-card p-5">
          <select aria-label="Category" className={field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {["General", "BoxPvP", "Survival Earth", "Report", "Appeal"].map((c) => <option key={c}>{c}</option>)}
          </select>
          <input aria-label="Title" placeholder="Title" required minLength={3} maxLength={120} className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea aria-label="Message" placeholder="Describe your problem…" required rows={4} className={field} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          <button disabled={create.isPending} className="justify-self-start rounded-xl bg-primary px-5 py-2 text-sm font-bold text-primary-foreground">Send ticket</button>
        </form>
      )}
      {!tickets.length && <p className="text-muted-foreground">No tickets yet.</p>}
      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="mr-2 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-bold">{t.category}</span>
                <span className="font-bold">{t.title}</span>
              </div>
              {isStaff ? (
                <select aria-label="Ticket status" value={t.status} onChange={(e) => status.mutate({ id: t.id, s: e.target.value })} className="rounded-lg border border-input bg-background px-2 py-1 text-sm">
                  {["Open", "In progress", "Closed"].map((s) => <option key={s}>{s}</option>)}
                </select>
              ) : <span className={`text-sm font-bold ${statusClass[t.status] ?? ""}`}>● {t.status}</span>}
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{t.body}</p>
            <p className="mt-3 text-xs text-muted-foreground">by {name(t.owner_id)} · {new Date(t.created_at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </>
  );
}
