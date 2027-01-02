import { describe,it,expect } from "vitest";
import { readFileSync } from "node:fs";
import { evaluateInvoiceJson } from "../evaluators/invoice-json";
import { evaluatePolicyTriage } from "../evaluators/policy-triage";
import { evaluateToolCalling } from "../evaluators/tool-calling";
const load=(name:string)=>JSON.parse(readFileSync("public/benchmarks/v1.2/"+name,"utf8")) as any[];
const invoices=load("invoice-json-v1.2.json"),policies=load("policy-triage-v1.2.json"),tools=load("tool-calling-v1.2.json");
describe("v1.2 fixture hand-verification",()=>{
 it("contains 20 invoice cases and every expected invoice passes",()=>{expect(invoices).toHaveLength(20);for(const c of invoices){const r=evaluateInvoiceJson(c.expected,{id:c.id,input:c.prompt,expected:c.expected});expect(r.passed, c.id+": "+r.errors.join("; ")).toBe(true);}});
 it("contains 20 policy cases and every expected decision passes",()=>{expect(policies).toHaveLength(20);for(const c of policies){const r=evaluatePolicyTriage(c.expected,c.policyCase);expect(r.passed,c.id+": "+r.errors.join("; ")).toBe(true);}});
 it("contains 20 tool-call cases and every expected call passes",()=>{expect(tools).toHaveLength(20);for(const c of tools){const r=evaluateToolCalling(JSON.stringify(c.expected),c);expect(r.passed,c.id+": "+r.errors.join("; ")).toBe(true);}});
});
