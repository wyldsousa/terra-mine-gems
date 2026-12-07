import { describe, expect, it } from "vitest";
import { accountDeletionInput, canDeleteAccount } from "./accountDeletion";

describe("permanent account deletion confirmation", () => {
  it("requires the exact word CONFIRMAR", () => {
    expect(canDeleteAccount("CONFIRMAR")).toBe(true);
    for (const text of ["confirmar", " CONFIRMAR", "CONFIRMAR ", "", "CONFIRMA"]) {
      expect(canDeleteAccount(text)).toBe(false);
      expect(accountDeletionInput.safeParse({ confirmation: text }).success).toBe(false);
    }
  });
  it("cannot target another account through the request", () => {
    expect(accountDeletionInput.safeParse({ confirmation: "CONFIRMAR", userId: "another-player" }).success).toBe(false);
  });
});