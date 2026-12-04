import { createFileRoute } from "@tanstack/react-router";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "authorization, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...cors } });

/** AI relay for deployments without LOVABLE_API_KEY (e.g. Vercel). Requires a valid signed-in user's token. */
export const Route = createFileRoute("/api/public/chat-relay")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: cors }),
      POST: async ({ request }) => {
        const { chatUser } = await import("@/lib/chatAuth.server");
        if (!(await chatUser().catch(() => null))) return json({ ok: false, error: "Sessão expirada. Entre novamente na sua conta." }, 401);
        const { chatInput, SYSTEM } = await import("@/lib/chatPrompt");
        const parsed = chatInput.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return json({ ok: false, error: "Mensagem inválida." }, 400);
        if (!process.env["LOVABLE_API_KEY"]) return json({ ok: false, error: "Servidor sem a chave LOVABLE_API_KEY configurada." }, 503);
        const { interpretWithGateway } = await import("@/lib/chatAi.server");
        return json(await interpretWithGateway(SYSTEM, parsed.data.messages));
      },
    },
  },
});
