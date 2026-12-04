import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CURRENCY_BY_GAME } from "./chatActions";
import { SYSTEM, chatInput } from "./chatPrompt";

export const interpretChat = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => chatInput.parse(d))
  .handler(async ({ data }) => {
    const { chatUser } = await import("./chatAuth.server");
    if (!(await chatUser().catch(() => null))) return { ok: false as const, error: "Sessão expirada. Entre novamente na sua conta." };
    const ai = await import("./chatAi.server");
    if (!process.env["LOVABLE_API_KEY"]) {
      const { getRequest } = await import("@tanstack/react-start/server");
      const token = getRequest()?.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
      return ai.interpretViaRelay(token, data.messages);
    }
    return ai.interpretWithGateway(SYSTEM, data.messages);
  });

const earningInput = z.object({
  dedupeKey: z.string().min(8).max(120),
  game: z.enum(["atlas", "fortune", "terramine"]),
  amount: z.number().positive().max(100000000),
  source: z.string().trim().min(1).max(60),
});

/** Records one coin earning for the signed-in user; resending the same key never duplicates. */
export const recordEarning = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => earningInput.parse(d))
  .handler(async ({ data }) => {
    const { chatUser } = await import("./chatAuth.server");
    const context = await chatUser().catch(() => null);
    if (!context) return { ok: false as const };
    const { error } = await context.supabase.from("coin_earnings").upsert(
      { user_id: context.userId, dedupe_key: data.dedupeKey, game: data.game, currency: CURRENCY_BY_GAME[data.game], amount: data.amount, source: data.source.toLowerCase() },
      { onConflict: "user_id,dedupe_key", ignoreDuplicates: true },
    );
    if (error) { console.error("earning insert", error.code); return { ok: false as const }; }
    return { ok: true as const };
  });
