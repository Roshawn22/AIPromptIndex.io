import { v, type Infer } from "convex/values";
import { action, internalMutation, internalQuery, mutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { requireIdentity } from "./lib/auth";
import { command, content, device, digest, hasPlan, result, secret } from "./lib/pro";

export const membership = action({
  args: {},
  returns: v.object({ active: v.boolean(), plan: v.string() }),
  handler: async ctx => {
    const { subject } = await requireIdentity(ctx);
    return { active: await hasPlan(subject), plan: process.env.PROMPT_PRO_PLAN_ID! };
  },
});

export const connect = action({
  args: {},
  returns: v.string(),
  handler: async ctx => {
    const { subject } = await requireIdentity(ctx);
    if (!await hasPlan(subject)) throw new Error("Pro is required");
    const code = secret();
    await ctx.runMutation(internal.pro.issue, {
      owner: subject, digest: await digest(code), expires: Date.now() + 300_000, pairing: true,
    });
    return code;
  },
});

export const revokeAll = mutation({
  args: {},
  returns: v.null(),
  handler: async ctx => {
    const { subject } = await requireIdentity(ctx);
    const devices = await ctx.db.query("proDevices").withIndex("by_owner", q => q.eq("owner", subject)).take(21);
    for (const row of devices) await ctx.db.delete(row._id);
    return null;
  },
});

export const issue = internalMutation({
  args: device,
  returns: v.null(),
  handler: async (ctx, args) => {
    const devices = await ctx.db.query("proDevices").withIndex("by_owner", q => q.eq("owner", args.owner)).take(21);
    let count = 0;
    for (const row of devices) {
      if (row.pairing || row.expires <= Date.now()) await ctx.db.delete(row._id);
      else count++;
    }
    if (count >= 20) throw new Error("Disconnect devices before adding another");
    await ctx.db.insert("proDevices", args);
    return null;
  },
});

export const lookup = internalQuery({
  args: { digest: v.string(), pairing: v.boolean() },
  returns: v.union(v.string(), v.null()),
  handler: async (ctx, args) => {
    const record = await ctx.db.query("proDevices").withIndex("by_digest", q => q.eq("digest", args.digest)).unique();
    return record && record.pairing === args.pairing && record.expires > Date.now() ? record.owner : null;
  },
});

export const exchange = internalMutation({
  args: { code: v.string(), token: v.string() },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const record = await ctx.db.query("proDevices").withIndex("by_digest", q => q.eq("digest", args.code)).unique();
    if (!record?.pairing || record.expires <= Date.now()) return false;
    await ctx.db.patch(record._id, { digest: args.token, pairing: false, expires: Date.now() + 30 * 86400_000 });
    return true;
  },
});

export const disconnect = internalMutation({
  args: { digest: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const record = await ctx.db.query("proDevices").withIndex("by_digest", q => q.eq("digest", args.digest)).unique();
    if (record) await ctx.db.delete(record._id);
    return null;
  },
});

function valid(data: Infer<typeof content>) {
  if (!data.title.trim() || data.title.length > 100 || !data.rows.length ||
      new TextEncoder().encode(JSON.stringify(data)).length > 12000) return false;
  if (data.kind === "prompt" && data.rows.length !== 1) return false;
  if (data.kind === "workflow" && (data.rows.length < 2 || data.rows.length > 12)) return false;
  if (data.kind === "profile" && (data.rows.length > 30 ||
      new Set(data.rows.map(row => row.key)).size !== data.rows.length)) return false;
  return data.rows.every(row => row.key.trim() && row.key.length <= 60 && row.value.trim() &&
    (data.kind !== "profile" || /^[A-Z][A-Z0-9_ ]*$/.test(row.key)));
}

export const workspace = internalMutation({
  args: { digest: v.string(), owner: v.string(), request: command },
  returns: result,
  handler: async (ctx, { digest, owner, request }) => {
    // Check the grant again in the same transaction as the write.
    const device = await ctx.db.query("proDevices").withIndex("by_digest", q => q.eq("digest", digest)).unique();
    if (!device || device.owner !== owner || device.pairing || device.expires <= Date.now()) return { error: "expired" };
    const existing = "id" in request && request.id ? await ctx.db.get(request.id) : null;
    if ("id" in request && request.id && existing?.owner !== owner) return { error: "missing" };
    if (request.op === "history") {
      const versions = await ctx.db.query("proVersions").withIndex("by_item", q => q.eq("item", request.id)).order("desc").take(20);
      return { versions: versions.map(({ item: id, revision, updated, content }) => ({ id, revision, updated, content })) };
    }
    if (request.op === "save" || request.op === "delete") {
      if (request.revision !== (existing?.revision ?? 0)) return { error: "conflict" };
      if (request.op === "delete") {
        const versions = await ctx.db.query("proVersions").withIndex("by_item", q => q.eq("item", request.id)).take(20);
        for (const version of versions) await ctx.db.delete(version._id);
        await ctx.db.delete(request.id);
      } else {
        if (!valid(request.content) || (existing && existing.content.kind !== request.content.kind)) return { error: "invalid" };
        const update = { content: request.content, revision: request.revision + 1, updated: Date.now() };
        if (existing) {
          const { _id: item, content, revision, updated } = existing;
          const history = await ctx.db.query("proVersions").withIndex("by_item", q => q.eq("item", item)).take(20);
          if (history.length >= 20) await ctx.db.delete(history[0]._id);
          await ctx.db.insert("proVersions", { item, content, revision, updated });
          await ctx.db.patch(item, update);
        } else {
          const items = await ctx.db.query("proItems").withIndex("by_owner", q => q.eq("owner", owner)).take(100);
          if (items.length >= 100) return { error: "full" };
          await ctx.db.insert("proItems", { owner, ...update });
        }
      }
    }
    if (request.op === "favorite") {
      if (request.slugs.length > 500 || request.slugs.some(slug => !/^[a-z0-9-]{1,150}$/.test(slug))) return { error: "invalid" };
      for (const promptSlug of new Set(request.slugs)) {
        const row = await ctx.db.query("userCollections").withIndex("by_user_prompt", q =>
          q.eq("clerkUserId", owner).eq("promptSlug", promptSlug)).first();
        if (row && !request.save) await ctx.db.delete(row._id);
        if (!row && request.save) await ctx.db.insert("userCollections", {
          clerkUserId: owner, promptSlug, collectionName: "favorites", savedAt: Date.now(),
        });
      }
    }
    const items = await ctx.db.query("proItems").withIndex("by_owner", q => q.eq("owner", owner)).take(100);
    const favorites = await ctx.db.query("userCollections").withIndex("by_user", q => q.eq("clerkUserId", owner)).take(1000);
    return {
      items: items.map(({ _id: id, revision, updated, content }) => ({ id, revision, updated, content })),
      favorites: favorites.map(row => row.promptSlug),
    };
  },
});
