import { z } from "zod";
import { chatActionSchema, type ChatAction } from "./chatActions";
import type { AppState } from "@/types";
import type { LandState } from "@/data/landGames";
import type { LandRentState } from "@/data/landRent";

export const conversationMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  parts: z.array(z.object({ type: z.literal("text"), text: z.string() })).default([]),
  content: z.string().optional(),
  actions: z.array(chatActionSchema).default([]),
  applied: z.array(z.number().int().nonnegative()).default([]),
});
export type ConversationMessage = z.infer<typeof conversationMessageSchema>;
export const messageText = (message: ConversationMessage) => message.parts.map(p => p.text).join("") || message.content || "";
export function newChatMessage(role: ConversationMessage["role"], text: string, actions: ChatAction[] = []): ConversationMessage {
  return { id: crypto.randomUUID(), role, parts: [{ type: "text", text }], actions, applied: [] };
}

/** Build a confirmed change without mutating local data; publish locally only after the account write succeeds. */
export function changedCalculator(action: Extract<ChatAction, { kind: "items" }>, current: AppState | LandState | LandRentState) {
  const nextCount = (count: number) => {
    if (action.op === "remove" && action.quantity > count) throw new Error("A quantidade solicitada é maior que a quantidade cadastrada.");
    return action.op === "add" ? count + action.quantity : action.op === "remove" ? count - action.quantity : action.quantity;
  };
  if (action.game === "terramine" && "mines" in current) {
    const pool = current.mines.filter(m => !action.mineType || m.type === action.mineType);
    const target = nextCount(pool.length);
    if (target > pool.length && !action.mineType) throw new Error("Informe o tipo de mina para aumentar o total.");
    const remove = new Set(pool.slice(target).map(m => m.id));
    const mines = current.mines.filter(m => !remove.has(m.id));
    const type = action.mineType;
    if (type) for (let i = pool.length; i < target; i++) mines.push({ id: crypto.randomUUID(), createdAt: Date.now(), type, level: action.level ?? 1 });
    return { ...current, mines };
  }
  if (action.game === "land-rents" && "plots" in current) return { ...current, plots: nextCount(current.plots) };
  if ((action.game === "atlas" || action.game === "fortune") && "counts" in current && action.rarity) {
    return { ...current, counts: { ...current.counts, [action.rarity]: nextCount(current.counts[action.rarity] ?? 0) } };
  }
  throw new Error("Não foi possível identificar a calculadora ou a raridade.");
}