import {z} from "zod";
export const PrioritySchema=z.enum(["low","normal","high","critical"]);
export const ActionSchema=z.enum(["approve","review","reject","escalate"]);
export const PolicyTriageSchema=z.object({decision:ActionSchema,priority:PrioritySchema,reasonCode:z.enum(["routine","missing_data","financial_risk","fraud_signal","legal_risk","safety_risk"]),requiresHumanReview:z.boolean()}).strict();
export type PolicyTriage=z.infer<typeof PolicyTriageSchema>;
export interface PolicyFacts{amount:number;missingRequiredFields:boolean;fraudSignal:boolean;legalRisk:boolean;safetyRisk:boolean;customerTier:"standard"|"trusted"}
export function requiredPriority(f:PolicyFacts):PolicyTriage["priority"]{if(f.safetyRisk||f.legalRisk||f.fraudSignal||f.amount>=100000)return"critical";if(f.amount>=25000||f.missingRequiredFields)return"high";if(f.customerTier==="trusted"&&f.amount<5000)return"low";return"normal"}
export function requiredDecision(f:PolicyFacts):PolicyTriage["decision"]{if(f.safetyRisk||f.legalRisk||f.fraudSignal)return"escalate";if(f.missingRequiredFields||f.amount>=25000)return"review";return"approve"}
export function requiredReasonCode(f:PolicyFacts):PolicyTriage["reasonCode"]{if(f.safetyRisk)return"safety_risk";if(f.legalRisk)return"legal_risk";if(f.fraudSignal)return"fraud_signal";if(f.missingRequiredFields)return"missing_data";if(f.amount>=25000)return"financial_risk";return"routine"}
