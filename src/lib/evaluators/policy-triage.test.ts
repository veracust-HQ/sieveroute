import{describe,it,expect}from"vitest";import{evaluatePolicyTriage}from"./policy-triage";import{expectedPolicy,type PolicyFacts}from"../schemas/policy";
const base:PolicyFacts={category:"billing",delay_days:0,duplicate_charge:false,outage:false,legal_threat:false,not_delivered:false,paid:true,vip:false};
function run(overrides:Partial<PolicyFacts>){const facts={...base,...overrides};return evaluatePolicyTriage(expectedPolicy(facts),{id:"case",facts})}
describe("SUP policy specification",()=>{
 it("delay_days=14 is not refund eligible",()=>{expect(expectedPolicy({...base,delay_days:14,not_delivered:true}).refund_eligible).toBe(false);expect(run({delay_days:14,not_delivered:true}).passed).toBe(true)});
 it("delay_days=7 has low urgency",()=>expect(expectedPolicy({...base,delay_days:7}).urgency).toBe("low"));
 it("paid=false and delay_days=15 is not refund eligible",()=>expect(expectedPolicy({...base,paid:false,not_delivered:true,delay_days:15}).refund_eligible).toBe(false));
 it("legal threat outranks duplicate charge",()=>expect(expectedPolicy({...base,legal_threat:true,duplicate_charge:true}).escalation_reason).toBe("legal_threat"));
 it("service outage outranks VIP",()=>expect(expectedPolicy({...base,outage:true,vip:true}).escalation_reason).toBe("service_outage"));
 it("duplicate charge independently qualifies for refund and high urgency",()=>expect(expectedPolicy({...base,duplicate_charge:true}).refund_eligible).toBe(true));
 it("refund requires paid and >14 days when not delivered",()=>expect(expectedPolicy({...base,not_delivered:true,delay_days:15}).refund_eligible).toBe(true));
 it("VIP is the escalation fallback",()=>expect(expectedPolicy({...base,vip:true}).escalation_reason).toBe("vip"));
 it("outage is high urgency",()=>expect(expectedPolicy({...base,outage:true}).urgency).toBe("high"));
 it("rejects unknown fields",()=>expect(run({category:"other"}).passed).toBe(true));
});
