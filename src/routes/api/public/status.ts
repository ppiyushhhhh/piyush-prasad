import { createFileRoute } from "@tanstack/react-router";
import {
  computeLivePublicStatus,
  type PublicInfrastructureStatus,
} from "@/lib/public-monitoring.server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit.server";

export type { PublicInfrastructureStatus };

const CACHE_TTL_MS = 60_000;
let cachedStatus: { at: number; data: PublicInfrastructureStatus } | null = null;

export const Route = createFileRoute("/api/public/status")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const rate = checkRateLimit(getClientKey(request));
        if (!rate.allowed) {
          return new Response(JSON.stringify({ error: "Too many requests" }), {
            status: 429,
            headers: {
              "content-type": "application/json",
              "retry-after": String(rate.retryAfter),
            },
          });
        }

        const url = new URL(request.url);
        const forceRefresh = url.searchParams.get("refresh") === "1";
        const now = Date.now();

        if (!forceRefresh && cachedStatus && now - cachedStatus.at < CACHE_TTL_MS) {
          return new Response(JSON.stringify(cachedStatus.data), {
            status: 200,
            headers: {
              "content-type": "application/json",
              "cache-control": "public, max-age=60, stale-while-revalidate=120",
            },
          });
        }

        const data = await computeLivePublicStatus();
        cachedStatus = { at: now, data };

        return new Response(JSON.stringify(data), {
          status: 200,
          headers: {
            "content-type": "application/json",
            "cache-control": "public, max-age=60, stale-while-revalidate=120",
          },
        });
      },
    },
  },
});
