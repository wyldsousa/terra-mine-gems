import { accountDeletionInput } from "./accountDeletion";

export async function deleteCurrentAccount(input: unknown) {
  accountDeletionInput.parse(input);
  const { chatUser } = await import("./chatAuth.server");
  const caller = await chatUser();
  if (!caller) return { ok: false as const, error: "Sessão expirada. Entre novamente antes de excluir sua conta." };
  if (!process.env['SUPABASE_SERVICE_ROLE_KEY']) {
    const { getRequest } = await import("@tanstack/react-start/server");
    const token = getRequest().headers.get("authorization");
    if (!token) return { ok: false as const, error: "Sessão expirada." };
    try {
      const response = await fetch("https://terra-mine-gems.lovable.app/api/public/account-delete", {
        method: "POST", headers: { "content-type": "application/json", authorization: token },
        body: JSON.stringify(input),
      });
      const result: unknown = await response.json();
      if (response.ok && result && typeof result === "object" && "ok" in result && result.ok === true) return { ok: true as const };
      return { ok: false as const, error: "Não foi possível excluir a conta. Verifique se a versão atual foi publicada na Lovable." };
    } catch { return { ok: false as const, error: "Não foi possível confirmar a exclusão. Verifique sua conexão antes de tentar novamente." }; }
  }
  // Identity is derived from the verified bearer, never accepted from client input.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.auth.admin.deleteUser(caller.userId, false);
  if (error) {
    console.error("account deletion failed", error.code ?? "auth_delete_failed");
    return { ok: false as const, error: "Não foi possível excluir sua conta. Nenhuma exclusão foi confirmada." };
  }
  // Auth → profile → every owned application table is a single cascading transaction.
  return { ok: true as const };
}