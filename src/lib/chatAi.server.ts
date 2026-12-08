import { chatResultSchema, validateActions } from "./chatActions";

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ChatReply =
  | { ok: true; reply: string; question: string | null; actions: ReturnType<typeof validateActions> }
  | { ok: false; error: string };

/** Lovable-hosted relay used when this deployment (e.g. Vercel) has no LOVABLE_API_KEY. */
export const CHAT_RELAY_URL = "https://terra-mine-gems.lovable.app/api/public/chat-relay";

export async function interpretWithGateway(system: string, messages: ChatMessage[]): Promise<ChatReply> {
  const { streamChatCompletion, GatewayError, PaymentRequiredError, RateLimitError } = await import("@lovable.dev/ai-gateway");
  try {
    const stream = await streamChatCompletion({
      model: "openai/gpt-6-astra",
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: system }, ...messages],
    });
    let text = "";
    for await (const event of stream) text += event.choices?.[0]?.delta?.content ?? "";
    let json: unknown = {};
    try { json = JSON.parse(typeof text === "string" ? text.replace(/^```(json)?|```$/g, "").trim() : "{}"); } catch { json = { reply: typeof text === "string" ? text : "", actions: [] }; }
    const parsed = chatResultSchema.safeParse(json);
    if (!parsed.success) return { ok: false, error: "Não entendi a resposta da IA. Tente reformular." };
    return { ok: true, reply: parsed.data.reply, question: parsed.data.question ?? null, actions: validateActions(parsed.data.actions) };
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("chat gateway", e.code);
      if (e instanceof PaymentRequiredError) return { ok: false, error: "Créditos de IA esgotados no workspace." };
      if (e.code === "configuration_error" || e.constructor.name === "ConfigurationError" || e.constructor.name === "AuthenticationError") return { ok: false, error: "Servidor sem a chave LOVABLE_API_KEY configurada." };
      if (e instanceof RateLimitError) return { ok: false, error: "Muitas mensagens agora. Aguarde um pouco." };
    } else console.error("chat error");
    return { ok: false, error: "A IA não respondeu. Tente novamente." };
  }
}

/** Forwards the signed-in user's token to the Lovable relay; the relay re-verifies it. */
export async function interpretViaRelay(token: string, messages: ChatMessage[]): Promise<ChatReply> {
  try {
    const r = await fetch(CHAT_RELAY_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ messages }),
    });
    if (r.status === 401) return { ok: false, error: "Sessão expirada. Entre novamente na sua conta." };
    const body = (await r.json().catch(() => null)) as ChatReply | null;
    if (!body || typeof body.ok !== "boolean") { console.error("chat relay", r.status); return { ok: false, error: "A IA não respondeu. Tente novamente." }; }
    return body;
  } catch {
    console.error("chat relay unreachable");
    return { ok: false, error: "Falha de conexão com a IA. Tente novamente." };
  }
}
