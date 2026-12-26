import {z} from "zod";
const Money=z.number().finite().nonnegative();
const DateOrNull=z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/).nullable();
export const InvoiceLineSchema=z.object({description:z.string().trim().min(1),quantity:z.number().finite().positive(),unitPrice:Money,amount:Money}).strict();
export const InvoiceSchema=z.object({invoiceNumber:z.string().trim().min(1),invoiceDate:DateOrNull,dueDate:DateOrNull,currency:z.literal("INR"),lineItems:z.array(InvoiceLineSchema).min(1),subtotal:Money,discount:Money,gstRate:z.number().finite().min(0).max(1),gstAmount:Money,total:Money}).strict();
export type Invoice=z.infer<typeof InvoiceSchema>;
export function isRealCalendarDate(s:string|null):boolean{if(s===null)return true;if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(s))return false;const[y,m,d]=s.split("-").map(Number);const dt=new Date(Date.UTC(y,m-1,d));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d}
export function normalizeCalendarDate(v:unknown):string|null{return typeof v==="string"&&isRealCalendarDate(v)?v:null}
