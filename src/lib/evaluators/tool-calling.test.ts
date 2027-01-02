import { describe,it,expect } from "vitest";
import { evaluateToolCalling } from "./tool-calling";
const c={id:"t",expected:{name:"issue_refund",arguments:{order_id:9,amount:10.5,reason:"duplicate_charge"}}};
describe("tool-calling grader",()=>{
 it("accepts exact strict tool-call JSON",()=>expect(evaluateToolCalling(JSON.stringify(c.expected),c).passed).toBe(true));
 it("rejects extra root and argument keys",()=>{expect(evaluateToolCalling(JSON.stringify({...c.expected,trace:"x"}),c).passed).toBe(false);expect(evaluateToolCalling(JSON.stringify({name:"issue_refund",arguments:{...c.expected.arguments,debug:true}}),c).passed).toBe(false)});
 it("enforces exact enum values",()=>expect(evaluateToolCalling(JSON.stringify({name:"issue_refund",arguments:{...c.expected.arguments,reason:"other"}}),c).passed).toBe(false));
 it("enforces integer fields without coercion",()=>expect(evaluateToolCalling(JSON.stringify({name:"lookup_customer",arguments:{customer_id:2.5}}),{id:"i",expected:{name:"lookup_customer",arguments:{customer_id:2}}}).passed).toBe(false));
 it("keeps fenced JSON strict-fail but extracted-pass",()=>{const r=evaluateToolCalling("```json\n"+JSON.stringify(c.expected)+"\n```",c);expect(r.passed).toBe(false);expect(r.metadata).toMatchObject({extractedPassed:true,hadMarkdownFence:true})});
 it("rejects ambiguous multi-tool output arrays",()=>expect(evaluateToolCalling(JSON.stringify([c.expected,c.expected]),c).passed).toBe(false));
});
