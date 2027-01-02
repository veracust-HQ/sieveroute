import { describe,it,expect } from "vitest";
import { evaluateInvoiceJson } from "./invoice-json";
const base={invoiceNumber:"GST-1",invoiceDate:"2025-01-01",dueDate:null,currency:"INR",lineItems:[{description:"service",quantity:1,unitPrice:100,amount:100}],subtotal:100,discount:0,gstRate:.18,gstAmount:18,total:118};
describe("v1.2 invoice GST and settlement rules",()=>{
 it("accepts a valid credit note",()=>expect(evaluateInvoiceJson({...base,invoiceKind:"credit_note",creditNoteNumber:"CN-1"},{id:"cn",input:null}).passed).toBe(true));
 it("requires a credit note number",()=>expect(evaluateInvoiceJson({...base,invoiceKind:"credit_note"},{id:"cn",input:null}).passed).toBe(false));
 it("checks partial payment balance",()=>expect(evaluateInvoiceJson({...base,amountPaid:50,balanceDue:68},{id:"p",input:null}).passed).toBe(true));
 it("rejects incorrect balance due",()=>expect(evaluateInvoiceJson({...base,amountPaid:50,balanceDue:69},{id:"p",input:null}).passed).toBe(false));
 it("validates interstate IGST split",()=>expect(evaluateInvoiceJson({...base,taxType:"IGST",gstBreakdown:[{rate:.18,taxableValue:100,cgst:0,sgst:0,igst:18}]},{id:"g",input:null}).passed).toBe(true));
 it("rejects CGST/SGST in an IGST invoice",()=>expect(evaluateInvoiceJson({...base,taxType:"IGST",gstBreakdown:[{rate:.18,taxableValue:100,cgst:9,sgst:9,igst:0}]},{id:"g",input:null}).passed).toBe(false));
});
