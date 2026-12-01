import { useQuery } from "@tanstack/react-query";

export const SERVER_IP = "voidcraft.top";

/** Live player count from the public Minecraft status API; "Offline" when the server is down. */
export function useOnline() {
  const { data } = useQuery({
    queryKey: ["online", SERVER_IP],
    queryFn: async () => {
      const r = await fetch(`https://api.mcsrvstat.us/3/${SERVER_IP}`);
      const j = (await r.json()) as { online?: boolean; players?: { online?: number } };
      return j.online ? String(j.players?.online ?? 0) : "Offline";
    },
    refetchInterval: 60_000,
  });
  return data ?? "…";
}
