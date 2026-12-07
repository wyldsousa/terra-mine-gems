import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/account-delete")({
  server: { handlers: { POST: async ({ request }) => {
    const { accountDeletionInput } = await import("@/lib/accountDeletion");
    const input = accountDeletionInput.safeParse(await request.json().catch(() => null));
    if (!input.success) return Response.json({ ok: false, error: "Digite exatamente CONFIRMAR." }, { status: 400 });
    // The relay cannot recurse; this endpoint only runs on the privileged host.
    if (!process.env['SUPABASE_SERVICE_ROLE_KEY']) return Response.json({ ok: false, error: "Exclusão indisponível neste servidor." }, { status: 503 });
    const { deleteCurrentAccount } = await import("@/lib/accountDeletion.server");
    const result = await deleteCurrentAccount(input.data);
    return Response.json(result, { status: result.ok ? 200 : 403 });
  } } },
});