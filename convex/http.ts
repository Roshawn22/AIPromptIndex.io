import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { digest, hasPlan, secret } from "./lib/pro";

const http = httpRouter();
const reply = (value: unknown, status = 200) => Response.json(value, {
  status, headers: { "Cache-Control": "no-store" },
});

http.route({
  path: "/extension/pro",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const credential = request.headers.get("X-Prompt-Device");
    if (!credential || !/^[a-f0-9]{64}$/.test(credential)) return reply({ error: "expired" }, 401);
    const hash = await digest(credential);
    if (Number(request.headers.get("Content-Length")) > 64000) return reply({ error: "invalid" }, 413);
    const body = await request.json().catch(() => null);
    if (!body?.op) return reply({ error: "invalid" }, 400);
    if (body.op === "disconnect") {
      await ctx.runMutation(internal.pro.disconnect, { digest: hash });
      return reply({ disconnected: true });
    }
    const pairing = body.op === "exchange";
    const owner = await ctx.runQuery(internal.pro.lookup, { digest: hash, pairing });
    if (!owner) return reply({ error: "expired" }, 401);
    try {
      if (!await hasPlan(owner)) return reply({ error: "inactive" }, 403);
    } catch {
      return reply({ error: "billing" }, 503);
    }
    if (pairing) {
      const token = secret();
      const linked = await ctx.runMutation(internal.pro.exchange, { code: hash, token: await digest(token) });
      return linked ? reply({ token }) : reply({ error: "expired" }, 401);
    }
    try {
      const result = await ctx.runMutation(internal.pro.workspace, { digest: hash, owner, request: body });
      return reply(result, "error" in result ? 409 : 200);
    } catch {
      return reply({ error: "invalid" }, 400);
    }
  }),
});
export default http;
