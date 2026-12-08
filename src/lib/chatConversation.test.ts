import { describe, expect, it } from "vitest";
import { DEFAULT_STATE } from "@/data/defaults";
import { changedCalculator, conversationMessageSchema, messageText } from "./chatConversation";

describe("single account conversation and confirmed actions", () => {
  it("restores message parts and applied indexes without losing the original action", () => {
    const message = conversationMessageSchema.parse({ id: "saved", role: "assistant", parts: [{ type: "text", text: "Olá!" }], actions: [{ kind: "earning", game: "atlas", amount: 50, source: "roleta" }], applied: [0] });
    expect(messageText(message)).toBe("Olá!");
    expect(message.applied).toEqual([0]);
    expect(message.actions[0]).toMatchObject({ game: "atlas", amount: 50 });
  });
  it("adds specified mine types without changing existing levels, rates or the input", () => {
    const current = { ...DEFAULT_STATE, mines: [{ id: "existing", createdAt: 1, type: "gold" as const, level: 11 }] };
    const next = changedCalculator({ kind: "items", game: "terramine", op: "add", quantity: 3, mineType: "rock", level: 2 }, current);
    expect("mines" in next && next.mines.length).toBe(4);
    expect("mines" in next && next.mines[0]).toEqual(current.mines[0]);
    expect(current.mines).toHaveLength(1);
    expect(next.params).toEqual(current.params);
  });
  it("does not remove any mines when setting an unchanged total", () => {
    const current = { ...DEFAULT_STATE, mines: [{ id: "existing", createdAt: 1, type: "gold" as const, level: 11 }] };
    const next = changedCalculator({ kind: "items", game: "terramine", op: "set", quantity: 1, mineType: "gold" }, current);
    expect("mines" in next && next.mines).toEqual(current.mines);
  });
  it("rejects ambiguous additions and excessive removals before persistence", () => {
    expect(() => changedCalculator({ kind: "items", game: "terramine", op: "add", quantity: 3 }, DEFAULT_STATE)).toThrow("tipo");
    expect(() => changedCalculator({ kind: "items", game: "terramine", op: "remove", quantity: 3 }, DEFAULT_STATE)).toThrow("maior");
  });
});