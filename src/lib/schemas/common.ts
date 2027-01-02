import {z} from "zod";
export type TaskId = "invoice-json" | "sql-sqlite" | "policy-triage" | "tool-calling";
export const TaskIdSchema: z.ZodType<TaskId> = z.enum(["invoice-json","sql-sqlite","policy-triage","tool-calling"]);
export interface EvaluationResult{passed:boolean;score:number;taskId:TaskId;caseId:string;errors:string[];metadata?:Record<string,unknown>}
export function result(taskId:TaskId,caseId:string,errors:string[],metadata?:Record<string,unknown>):EvaluationResult{return{passed:errors.length===0,score:errors.length===0?1:0,taskId,caseId,errors,metadata}}
export const roundMoney=(n:number)=>Math.round((n+Number.EPSILON)*100)/100;
