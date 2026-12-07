import { createServerFn } from "@tanstack/react-start";
import { accountDeletionInput } from "./accountDeletion";

export const deleteMyAccount = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => accountDeletionInput.parse(input))
  .handler(async ({ data }) => {
    const { deleteCurrentAccount } = await import("./accountDeletion.server");
    return deleteCurrentAccount(data);
  });