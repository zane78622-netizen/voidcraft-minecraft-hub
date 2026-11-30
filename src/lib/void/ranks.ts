/** Rank color names stored in the database → semantic text/border classes. */
export const rankColor: Record<string, string> = {
  violet: "text-rank-violet border-rank-violet/50 bg-rank-violet/10",
  gold: "text-rank-gold border-rank-gold/50 bg-rank-gold/10",
  pink: "text-rank-pink border-rank-pink/50 bg-rank-pink/10",
  cyan: "text-rank-cyan border-rank-cyan/50 bg-rank-cyan/10",
  red: "text-rank-red border-rank-red/50 bg-rank-red/10",
  blue: "text-rank-blue border-rank-blue/50 bg-rank-blue/10",
  green: "text-rank-green border-rank-green/50 bg-rank-green/10",
  mint: "text-rank-mint border-rank-mint/50 bg-rank-mint/10",
};
export const rankClass = (c?: string | null) => rankColor[c ?? ""] ?? "text-muted-foreground border-border bg-secondary";

export const PUBLIC_RANKS = [
  { name: "Founder", color: "violet", d: "Owns the server" },
  { name: "Co-Founder", color: "gold", d: "Leads the network" },
  { name: "Manager", color: "pink", d: "Runs the staff team" },
  { name: "Secretar", color: "cyan", d: "Organizes staff & applications" },
  { name: "Admin", color: "red", d: "Server administration" },
  { name: "Moderator", color: "blue", d: "Keeps chat & games fair" },
  { name: "Helper", color: "green", d: "Helps players & tickets" },
  { name: "T-Helper", color: "mint", d: "Helper in training" },
];

export const MC_NAME = /^[A-Za-z0-9_]{3,16}$/;
export const skinHead = (name: string, size = 64) => `https://mc-heads.net/avatar/${encodeURIComponent(name)}/${size}`;
