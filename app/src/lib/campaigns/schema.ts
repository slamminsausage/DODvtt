import { z } from "zod";

/** Campaign + membership shapes (mirror the campaigns / campaign_members tables). */
export const campaignSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  name: z.string().min(1, "Name the campaign."),
  joinCode: z.string().optional(),
  createdAt: z.string().optional(),
});
export type Campaign = z.infer<typeof campaignSchema>;

export const memberRoleSchema = z.enum(["gm", "player"]);
export type MemberRole = z.infer<typeof memberRoleSchema>;

export const memberSchema = z.object({
  campaignId: z.string(),
  userId: z.string(),
  role: memberRoleSchema,
  characterId: z.string().nullish(),
});
export type Member = z.infer<typeof memberSchema>;
