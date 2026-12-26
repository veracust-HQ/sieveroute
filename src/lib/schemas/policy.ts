import {z} from "zod";
export const SupportCategorySchema=z.enum(["billing","technical","shipping","account","other"]);
export const SupportUrgencySchema=z.enum(["low","medium","high"]);
export const EscalationReasonSchema=z.enum(["legal_threat","duplicate_charge","service_outage","vip","none"]);
export const PolicyFactsSchema=z.object({category:SupportCategorySchema,delay_days:z.number().int().nonnegative(),duplicate_charge:z.boolean(),outage:z.boolean(),legal_threat:z.boolean(),not_delivered:z.boolean(),paid:z.boolean(),vip:z.boolean()}).strict();
export const PolicyTriageSchema=z.object({category:SupportCategorySchema,urgency:SupportUrgencySchema,refund_eligible:z.boolean(),escalation_reason:EscalationReasonSchema}).strict();
export type PolicyFacts=z.infer<typeof PolicyFactsSchema>;
export type PolicyTriage=z.infer<typeof PolicyTriageSchema>;
export function expectedPolicy(f:PolicyFacts):PolicyTriage {
 const urgency=f.duplicate_charge||f.outage||f.legal_threat?"high":f.delay_days>7?"medium":"low";
 const refund_eligible=f.duplicate_charge||(f.not_delivered&&f.delay_days>14&&f.paid);
 const escalation_reason=f.legal_threat?"legal_threat":f.duplicate_charge?"duplicate_charge":f.outage?"service_outage":f.vip?"vip":"none";
 return {category:f.category,urgency,refund_eligible,escalation_reason};
}
