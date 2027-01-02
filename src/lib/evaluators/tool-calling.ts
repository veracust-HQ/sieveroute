import { z } from "zod";
import { result, type EvaluationResult } from "../schemas/common";
export interface ToolCallCase { id: string; expected: { name: string; arguments: Record<string, unknown> } }
const definitions: Record<string, z.ZodType> = {
 lookup_customer:z.object({customer_id:z.number().int().positive()}).strict(),
 issue_refund:z.object({order_id:z.number().int().positive(),amount:z.number().finite().positive(),reason:z.enum(["duplicate_charge","not_delivered","service_failure"])}).strict(),
 search_orders:z.object({email:z.string().email(),limit:z.number().int().min(1).max(100)}).strict(),
 escalate_ticket:z.object({ticket_id:z.number().int().positive(),priority:z.enum(["low","medium","high"])}).strict(),
 update_invoice:z.object({invoice_id:z.number().int().positive(),paid:z.boolean()}).strict(),
 send_receipt:z.object({invoice_id:z.number().int().positive(),channel:z.enum(["email","sms"])}).strict(),
 cancel_subscription:z.object({subscription_id:z.number().int().positive(),immediate:z.boolean()}).strict(),
 create_credit_note:z.object({invoice_id:z.number().int().positive(),amount:z.number().finite().positive(),currency:z.enum(["INR","USD"])}).strict(),
 get_tax_rate:z.object({country:z.enum(["IN","US","GB"]),state:z.string().min(2),category:z.enum(["goods","services"])}).strict(),
 list_transactions:z.object({account_id:z.number().int().positive(),from:z.string().regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/),to:z.string().regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/)}).strict(),
 verify_gst:z.object({gstin:z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/)}).strict(),
 create_support_case:z.object({customer_id:z.number().int().positive(),category:z.enum(["billing","technical","shipping","account","other"]),urgent:z.boolean()}).strict(),
 apply_discount:z.object({order_id:z.number().int().positive(),percent:z.number().finite().min(0).max(100)}).strict(),
 get_exchange_rate:z.object({base:z.enum(["USD","INR","EUR"]),quote:z.enum(["USD","INR","EUR"])}).strict(),
 schedule_payment:z.object({invoice_id:z.number().int().positive(),amount:z.number().finite().positive(),scheduled_day:z.number().int().min(1).max(31)}).strict(),
 check_inventory:z.object({sku:z.string().min(1),warehouse:z.enum(["west","east","north","south"])}).strict(),
 create_shipment:z.object({order_id:z.number().int().positive(),carrier:z.enum(["dhl","fedex","ups"]),insured:z.boolean()}).strict(),
 resolve_ticket:z.object({ticket_id:z.number().int().positive(),resolution:z.enum(["refunded","replaced","explained","closed"])}).strict(),
 get_policy:z.object({policy_id:z.string().min(1),version:z.number().int().positive()}).strict(),
 record_chargeback:z.object({transaction_id:z.number().int().positive(),amount:z.number().finite().positive(),code:z.enum(["fraud","duplicate","not_received"])}).strict()
};
function decode(v:string|unknown):unknown { if(typeof v!=="string")return v;try{return JSON.parse(v)}catch{return undefined} }
function stable(v:unknown):string { if(Array.isArray(v))return "["+v.map(stable).join(",")+"]";if(v&&typeof v==="object")return "{"+Object.entries(v).sort(([a],[b])=>a.localeCompare(b)).map(([k,x])=>JSON.stringify(k)+":"+stable(x)).join(",")+"}";return JSON.stringify(v)??"undefined"; }
function raw(output:string|unknown,c:ToolCallCase):EvaluationResult { const root=z.object({name:z.string(),arguments:z.record(z.string(),z.unknown())}).strict().safeParse(decode(output));if(!root.success)return result("tool-calling",c.id,root.error.issues.map(x=>x.message));const schema=definitions[root.data.name];if(!schema)return result("tool-calling",c.id,["unknown tool name"]);const parsed=schema.safeParse(root.data.arguments);if(!parsed.success)return result("tool-calling",c.id,parsed.error.issues.map(x=>x.message));return result("tool-calling",c.id,stable(root.data)===stable(c.expected)?[]:["tool call differs from expected name or arguments"]); }
function stripFence(value:string):{text:string;fenced:boolean}{const trimmed=value.trim();if(trimmed.startsWith("```")&&trimmed.endsWith("```")){const first=trimmed.indexOf("\n");return{text:first<0?"":trimmed.slice(first+1,-3).trim(),fenced:true};}return{text:value,fenced:false};}
export function evaluateToolCalling(output:string|unknown,c:ToolCallCase):EvaluationResult {const strict=raw(output,c),fence=typeof output==="string"?stripFence(output):{text:"",fenced:false},extracted=fence.fenced?raw(fence.text,c).passed:strict.passed;return{...strict,metadata:{...(strict.metadata??{}),extractedPassed:extracted,hadMarkdownFence:fence.fenced}};}
