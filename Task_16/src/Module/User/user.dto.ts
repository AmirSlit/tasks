import z from "zod";
import { sendFriendRequestSchema } from "../Authentication/auth.validation";

export type sendFriendRequestDTO = z.infer<
  ReturnType<typeof sendFriendRequestSchema>
>;
