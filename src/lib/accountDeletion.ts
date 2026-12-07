import { z } from "zod";

export const accountDeletionInput = z.object({ confirmation: z.literal("CONFIRMAR") }).strict();
export const canDeleteAccount = (confirmation: string) => confirmation === "CONFIRMAR";

/** Only keys belonging to the deleted account are removed; guest and other-owner data stay intact. */
export function clearDeletedOwnerStorage(storage: Storage, userId: string) {
  for (const key of Object.keys(storage)) {
    if (key.includes(userId)) storage.removeItem(key);
  }
}