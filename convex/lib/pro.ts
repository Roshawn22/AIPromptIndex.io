import { v } from "convex/values";

export const content = v.object({
  kind: v.union(v.literal("profile"), v.literal("prompt"), v.literal("workflow")),
  title: v.string(),
  // Profiles use [FIELD, value] rows. Templates use [step label, body] rows.
  rows: v.array(v.object({ key: v.string(), value: v.string() })),
});

export const device = v.object({
  digest: v.string(),
  owner: v.string(),
  pairing: v.boolean(),
  expires: v.number(),
});

export const item = v.object({
  id: v.id("proItems"), revision: v.number(), updated: v.number(), content,
});

export const command = v.union(
  v.object({ op: v.literal("read") }),
  v.object({ op: v.literal("save"), id: v.optional(v.id("proItems")), revision: v.number(), content }),
  v.object({ op: v.literal("delete"), id: v.id("proItems"), revision: v.number() }),
  v.object({ op: v.literal("history"), id: v.id("proItems") }),
  v.object({ op: v.literal("favorite"), slugs: v.array(v.string()), save: v.boolean() }),
);

export const result = v.union(
  v.object({ items: v.array(item), favorites: v.array(v.string()) }),
  v.object({ versions: v.array(item) }),
  v.object({ error: v.string() }),
);

export function secret() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function digest(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}

interface SubscriptionItem {
  status: string;
  plan_id?: string;
  plan?: { id?: string };
  period_end: number | null;
  period_start: number;
  ended_at?: number | null;
}

// A canceled subscription retains access only through its paid period.
export async function hasPlan(owner: string): Promise<boolean> {
  const key = process.env.CLERK_SECRET_KEY;
  const plan = process.env.PROMPT_PRO_PLAN_ID;
  if (!key || !plan) throw new Error("Billing unavailable");
  const response = await fetch("https://api.clerk.com/v1/users/" + encodeURIComponent(owner) + "/billing/subscription", {
    headers: { Authorization: "Bearer " + key },
  });
  if (response.status === 404) return false;
  if (!response.ok) throw new Error("Billing unavailable");
  const data = await response.json();
  const entries: SubscriptionItem[] = data.subscription_items ?? data.items ?? [];
  const now = Date.now();
  return entries.some(entry =>
    (entry.plan_id ?? entry.plan?.id) === plan &&
    (entry.status === "active" || entry.status === "canceled") &&
    entry.period_start <= now && entry.period_end !== null && entry.period_end > now &&
    (entry.ended_at == null || entry.ended_at > now)
  );
}
