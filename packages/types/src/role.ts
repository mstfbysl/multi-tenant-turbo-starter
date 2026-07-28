import { z } from "zod";

export const RoleSchema = z.enum(["member", "club_admin", "super_admin"]);
export type Role = z.infer<typeof RoleSchema>;
