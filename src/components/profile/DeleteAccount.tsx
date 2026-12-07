import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { deleteMyAccount } from "@/lib/account.functions";
import { canDeleteAccount, clearDeletedOwnerStorage } from "@/lib/accountDeletion";

export function DeleteAccount({ userId }: { userId: string }) {
  const remove = useServerFn(deleteMyAccount);
  const cache = useQueryClient();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async () => {
    if (busy || !canDeleteAccount(confirmation)) return;
    setBusy(true); setError("");
    try {
      const result = await remove({ data: { confirmation: "CONFIRMAR" } });
      if (!result.ok) { setError(result.error); return; }
      // Stop mounted sync effects before clearing credentials/local owner caches.
      window.dispatchEvent(new Event("account-deleting"));
      clearDeletedOwnerStorage(localStorage, userId);
      cache.clear();
      await supabase.auth.signOut({ scope: "local" });
      toast.success("Sua conta foi excluída definitivamente.");
      window.location.replace("/");
    } catch { setError("Não foi possível confirmar a exclusão. Verifique sua conexão."); }
    finally { setBusy(false); }
  };
  return <div className="border-t border-border pt-4">
    <Button variant="ghost" className="text-destructive" onClick={() => { setConfirmation(""); setError(""); setOpen(true); }}><Trash2 />Excluir minha conta</Button>
    <Dialog open={open} onOpenChange={(value) => { if (!busy) setOpen(value); }}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Excluir minha conta</DialogTitle><DialogDescription>A exclusão é permanente e não pode ser desfeita. Seu perfil, ranking, calculadoras salvas, movimentações e histórico do chat serão apagados da sua conta. Os dados não poderão ser recuperados.</DialogDescription></DialogHeader>
        <div className="space-y-2"><Label htmlFor="delete-confirmation">Digite exatamente CONFIRMAR</Label><Input id="delete-confirmation" autoComplete="off" value={confirmation} disabled={busy} onChange={(event) => setConfirmation(event.target.value)} /></div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2"><Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Cancelar</Button><Button variant="destructive" disabled={busy || !canDeleteAccount(confirmation)} onClick={() => void submit()}>{busy ? "Excluindo…" : "Excluir definitivamente"}</Button></div>
      </DialogContent>
    </Dialog>
  </div>;
}