import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Send, Settings, ImagePlus, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from "@/components/ai-elements/prompt-input";
import { Tool, ToolHeader, ToolContent } from "@/components/ai-elements/tool";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { useAuth } from "@/hooks/useAuth";
import { useAppState } from "@/hooks/useAppState";
import { useGameMode } from "@/hooks/useGameMode";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { interpretChat, recordEarning } from "@/lib/chat.functions";
import { CURRENCY_BY_GAME, type ChatAction } from "@/lib/chatActions";
import { changedCalculator, conversationMessageSchema, messageText, newChatMessage, type ConversationMessage } from "@/lib/chatConversation";
import { resizeImage } from "@/lib/profile";
import { landRentStateSchema } from "@/data/landRent";
import type { LandState } from "@/data/landGames";

const GAME = { atlas: "Atlas Earth", fortune: "Fortune World", terramine: "TerraMine", "land-rents": "Land Rent" } as const;
function describe(a: ChatAction) {
  if (a.kind === "earning") return `Registrar ${a.amount} ${CURRENCY_BY_GAME[a.game]} · ${a.source}`;
  const what = a.game === "terramine" ? `mina(s) ${a.mineType ?? ""}` : a.game === "land-rents" ? "terreno(s)" : `${a.rarity ?? ""}`;
  const verb = a.op === "add" ? "Adicionar" : a.op === "remove" ? "Remover" : "Definir total";
  return `${verb} ${a.quantity} ${what} · ${GAME[a.game]}`;
}

export function ChatAI() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const ask = useServerFn(interpretChat);
  const save = useServerFn(recordEarning);
  const app = useAppState();
  const game = useGameMode();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [msgs, setMsgs] = useState<ConversationMessage[]>([]);
  const [assistantName, setAssistantName] = useState("Chat IA");
  const [assistantAvatar, setAssistantAvatar] = useState<string | null>(null);
  const [customizing, setCustomizing] = useState(false);
  const [draftName, setDraftName] = useState("Chat IA");
  const [draftAvatar, setDraftAvatar] = useState<string | null>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const owner = useRef(user?.id);
  owner.current = user?.id;
  const current = useRef({ app, game });
  current.current = { app, game };
  const active = useRef(false);

  useEffect(() => {
    setMsgs([]); setReady(false); setError(""); setText("");
    setAssistantName("Chat IA"); setAssistantAvatar(null);
    setBusy(false); active.current = false;
  }, [user?.id]);

  useEffect(() => {
    if (!open || !user) return;
    const userId = user.id;
    let cancelled = false;
    setReady(false); setError("");
    void (async () => {
      try {
        const [history, profile] = await Promise.all([
          supabase.from("chat_messages").select("message_key,message").eq("user_id", userId).order("created_at", { ascending: true }).limit(1000),
          supabase.from("profiles").select("assistant_name,assistant_avatar").eq("id", userId).single(),
        ]);
        if (history.error || profile.error) throw new Error("Não foi possível carregar sua conversa. Feche e abra o chat para tentar novamente.");
        if (cancelled || owner.current !== userId) return;
        const loaded = (history.data ?? []).flatMap(row => {
          const raw = row.message;
          if (!raw || typeof raw !== "object" || Array.isArray(raw)) return [];
          const parsed = conversationMessageSchema.safeParse({ ...raw, id: row.message_key });
          return parsed.success ? [parsed.data] : [];
        });
        setMsgs(loaded); setAssistantName(profile.data.assistant_name || "Chat IA"); setAssistantAvatar(profile.data.assistant_avatar);
        setReady(true);
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : "Não foi possível carregar o chat."); }
    })();
    return () => { cancelled = true; };
  }, [open, user?.id]);

  useEffect(() => { if (open && ready && !busy && !customizing) composer.current?.focus(); }, [open, ready, busy, customizing]);

  const persist = async (message: ConversationMessage, userId: string) => {
    const { error } = await supabase.from("chat_messages").upsert({ user_id: userId, message_key: message.id, message: message as unknown as NonNullable<Json> }, { onConflict: "user_id,message_key" });
    if (error) throw new Error("Não foi possível salvar a conversa na sua conta. Tente novamente.");
  };
  const send = async () => {
    const content = text.trim();
    if (!user || !content || active.current || !ready) return;
    const userId = user.id;
    active.current = true; setBusy(true); setError("");
    const message = newChatMessage("user", content);
    const history = [...msgs, message].slice(-12).map(m => ({ role: m.role, content: messageText(m).slice(0, 1000) }));
    setMsgs(p => [...p, message]); setText(""); composer.current?.focus();
    try {
      await persist(message, userId);
      const result = await ask({ data: { messages: history } });
      if (!result.ok) throw new Error(result.error);
      const reply = newChatMessage("assistant", result.question || result.reply, result.question ? [] : result.actions);
      await persist(reply, userId);
      if (owner.current === userId) setMsgs(p => [...p, reply]);
    } catch (e) {
      if (owner.current === userId) { setError(e instanceof Error ? e.message : "Falha de conexão. Nenhuma alteração foi feita."); setText(content); }
    } finally { if (owner.current === userId) { active.current = false; setBusy(false); } }
  };

  const apply = async (message: ConversationMessage) => {
    if (!user || active.current) return;
    const userId = user.id;
    active.current = true; setBusy(true); setError("");
    window.dispatchEvent(new CustomEvent("calculator-sync-paused", { detail: true }));
    try {
      const { data: row, error: readError } = await supabase.from("chat_messages").select("message").eq("user_id", userId).eq("message_key", message.id).single();
      if (readError) throw new Error("Não foi possível verificar a confirmação salva.");
      const saved = conversationMessageSchema.parse(row.message);
      for (const [index, action] of saved.actions.entries()) {
        if (saved.applied.includes(index)) continue;
        if (owner.current !== userId) throw new Error("Sua sessão mudou. Entre novamente.");
        if (action.kind === "earning") {
          const result = await save({ data: { dedupeKey: `${message.id}:${index}`, game: action.game, amount: action.amount, source: action.source } });
          if (!result.ok) throw new Error("Não foi possível salvar as moedas. Nenhum registro foi confirmado.");
          saved.applied.push(index);
          await persist(saved, userId);
        } else {
          const latest = current.current;
          const original = action.game === "terramine" ? latest.app.state : action.game === "land-rents" ? latest.game.landRent : latest.game.land[action.game];
          const next = changedCalculator(action, original);
          const { data, error: writeError } = await supabase.rpc("commit_chat_calculator", { p_message_key: message.id, p_action_index: index, p_game: action.game, p_data: next as unknown as NonNullable<Json> });
          if (writeError) throw new Error("Não foi possível salvar a calculadora. Tente novamente.");
          if (owner.current !== userId) return;
          if (action.game === "terramine" && data && typeof data === "object" && !Array.isArray(data) && "mines" in next) {
            latest.app.replaceState(next);
            current.current = { ...latest, app: { ...latest.app, state: next } };
          } else if (action.game === "land-rents") {
            const parsed = landRentStateSchema.parse(data);
            latest.game.setLandRent(parsed);
            current.current = { ...latest, game: { ...latest.game, landRent: parsed } };
          } else if (action.game === "atlas" || action.game === "fortune") {
            const land = data as unknown as LandState;
            latest.game.setLand(action.game, () => land);
            current.current = { ...latest, game: { ...latest.game, land: { ...latest.game.land, [action.game]: land } } };
          }
          saved.applied.push(index);
        }
        setMsgs(p => p.map(m => m.id === saved.id ? { ...saved } : m));
      }
      const confirmation = newChatMessage("assistant", "Confirmado! As alterações foram salvas na sua conta.");
      await persist(confirmation, userId);
      if (owner.current === userId) setMsgs(p => [...p, confirmation]);
      await qc.invalidateQueries({ queryKey: ["coin-earnings"] });
      await qc.invalidateQueries({ queryKey: ["public-ranking"], refetchType: "none" });
    } catch (e) { if (owner.current === userId) setError(e instanceof Error ? e.message : "Não foi possível confirmar a alteração."); }
    finally { window.dispatchEvent(new CustomEvent("calculator-sync-paused", { detail: false })); if (owner.current === userId) { active.current = false; setBusy(false); } }
  };

  const customize = async () => {
    if (!user || active.current) return;
    active.current = true; setBusy(true);
    try {
      const name = draftName.trim().slice(0, 40) || "Chat IA";
      const { error } = await supabase.from("profiles").update({ assistant_name: name, assistant_avatar: draftAvatar }).eq("id", user.id);
      if (error) throw error;
      setAssistantName(name); setAssistantAvatar(draftAvatar); setCustomizing(false); toast.success("Assistente personalizado");
    } catch { toast.error("Não foi possível salvar a personalização."); }
    finally { active.current = false; setBusy(false); }
  };

  return <>
    <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => setOpen(true)}><MessageCircle className="h-4 w-4" />Chat IA</Button>
    <Dialog open={open} onOpenChange={value => { if (!busy) setOpen(value); }}>
      <DialogContent className="inset-0 flex h-[100dvh] max-h-none w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:h-[min(760px,88dvh)] sm:max-w-3xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-lg">
        <DialogHeader className="border-b border-border px-4 py-4 pr-12 text-left">
          <div className="flex items-center gap-3"><img src={assistantAvatar || "/icon-192.png"} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" /><div className="min-w-0 flex-1"><DialogTitle className="truncate">{assistantName}</DialogTitle><DialogDescription className="text-xs">Terra Mine Gems</DialogDescription></div>{user && <Button variant="ghost" size="icon" disabled={!ready || busy} aria-label="Personalizar assistente" onClick={() => { setDraftName(assistantName); setDraftAvatar(assistantAvatar); setCustomizing(true); }}><Settings className="h-4 w-4" /></Button>}</div>
        </DialogHeader>
        {!user ? <p className="p-6 text-sm text-muted-foreground">Entre na sua conta para usar o Chat IA. <Link to="/auth" className="text-primary" onClick={() => setOpen(false)}>Entrar</Link></p> : <>
          <Conversation className="min-h-0 flex-1" data-testid="chat-log"><ConversationContent className="gap-5 p-4 sm:p-6">
            {!ready && !error && <Shimmer>Carregando conversa…</Shimmer>}
            {ready && msgs.length === 0 && <div className="my-8 text-center"><img src={assistantAvatar || "/icon-192.png"} alt="" className="mx-auto mb-3 h-14 w-14 rounded-lg object-cover" /><h2 className="font-display text-lg font-semibold">{assistantName}</h2></div>}
            {msgs.map(m => <Message key={m.id} from={m.role}><MessageContent>{m.parts.length ? m.parts.map((part, index) => <MessageResponse key={index}>{part.text}</MessageResponse>) : <MessageResponse>{messageText(m)}</MessageResponse>}</MessageContent>
              {m.actions.length > 0 && <Tool defaultOpen={false}><ToolHeader type="dynamic-tool" toolName="calculator" title={m.applied.length === m.actions.length ? "Alterações salvas" : "Confirmar alterações"} state={m.applied.length === m.actions.length ? "output-available" : "approval-requested"} /><ToolContent><div className="space-y-2 p-3">{m.actions.map((a, i) => <p key={i} className="flex items-start gap-2 text-sm">{m.applied.includes(i) && <Check className="h-4 w-4 shrink-0 text-success" />}{describe(a)}</p>)}<Button size="sm" disabled={busy || m.applied.length === m.actions.length} onClick={() => void apply(m)}>{m.applied.length === m.actions.length ? "Salvo na conta" : "Confirmar e salvar"}</Button></div></ToolContent></Tool>}
            </Message>)}
            {busy && <Message from="assistant"><Shimmer>Respondendo…</Shimmer></Message>}
          </ConversationContent><ConversationScrollButton aria-label="Ir para a última mensagem" /></Conversation>
          <div className="border-t border-border bg-background p-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:p-4">
            {error && <p role="alert" className="mb-2 text-sm text-destructive">{error}</p>}
            <PromptInput onSubmit={() => send()}><PromptInputTextarea ref={composer} value={text} maxLength={1000} onChange={e => setText(e.target.value)} disabled={!ready} placeholder="Digite sua mensagem…" aria-label="Mensagem" className="min-h-12 max-h-32" /><PromptInputFooter className="justify-end"><PromptInputSubmit aria-label="Enviar mensagem" status={busy ? "submitted" : "ready"} disabled={busy || !ready || !text.trim()}><Send className="h-4 w-4" /></PromptInputSubmit></PromptInputFooter></PromptInput>
          </div>
        </>}
      </DialogContent>
    </Dialog>
    <Dialog open={customizing} onOpenChange={value => { if (!busy) setCustomizing(value); }}><DialogContent className="max-w-sm"><DialogHeader><DialogTitle>Personalizar assistente</DialogTitle><DialogDescription>Nome e foto salvos na sua conta.</DialogDescription></DialogHeader><div className="flex items-center gap-3"><img src={draftAvatar || "/icon-192.png"} alt="Foto do assistente" className="h-16 w-16 rounded-lg object-cover" /><Label className="cursor-pointer"><span className="flex items-center gap-2 text-sm text-primary"><ImagePlus className="h-4 w-4" />Alterar foto</span><Input type="file" accept="image/*" className="sr-only" aria-label="Foto do assistente" onChange={async e => { const file = e.target.files?.[0]; if (!file) return; try { setDraftAvatar(await resizeImage(file)); } catch { toast.error("Não foi possível abrir esta foto."); } }} /></Label></div><div className="space-y-2"><Label htmlFor="assistant-name">Nome do assistente</Label><Input id="assistant-name" maxLength={40} value={draftName} onChange={e => setDraftName(e.target.value)} /></div><div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={() => setCustomizing(false)}>Cancelar</Button><Button disabled={busy} onClick={() => void customize()}>Salvar</Button></div></DialogContent></Dialog>
  </>;
}
