import { z } from "zod";

export const SPEND_BANDS = ["under_50", "50_500", "500_5000", "over_5000", "not_sure"] as const;

export const leadSchema = z.object({
  reportId: z.string().regex(/^[a-z0-9]{10}$/),
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsCall: z.boolean().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;