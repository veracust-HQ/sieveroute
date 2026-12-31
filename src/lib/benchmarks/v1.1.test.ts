import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { evaluateSqlite } from "../evaluators/sql-sqlite";
import { evaluateInvoiceJson } from "../evaluators/invoice-json";
import { evaluatePolicyTriage } from "../evaluators/policy-triage";
import type { SqlBenchmarkCase } from "../schemas/sql";

const dir = join(process.cwd(), "public", "benchmarks", "v1.1");
const sqlCases = JSON.parse(readFileSync(join(dir, "sql-sqlite-hard.json"), "utf8")) as Array<{id:string;prompt:string;sqlCase:SqlBenchmarkCase}>;
const invoiceCases = JSON.parse(readFileSync(join(dir, "invoice-json-hard.json"), "utf8")) as Array<{id:string;prompt:string;expected:unknown}>;
const policyCases = JSON.parse(readFileSync(join(dir, "policy-triage-hard.json"), "utf8")) as Array<{id:string;prompt:string;policyCase:{id:string;facts:any};expected:unknown}>;

describe("v1.1 adversarial fixture suite", () => {
  it("contains exactly ten fixtures per task", () => {
    expect(sqlCases).toHaveLength(10); expect(invoiceCases).toHaveLength(10); expect(policyCases).toHaveLength(10);
  });
  it.each(sqlCases)("$id matches every expected_rows and expected_columns using real sql.js", async ({sqlCase}) => {
    const result = await evaluateSqlite(sqlCase.referenceSql, sqlCase);
    expect(result.errors, result.errors.join("; ")).toEqual([]);
    expect(result.passed).toBe(true);
  });
  it.each(invoiceCases)("$id passes deterministic invoice arithmetic and normalized expected output", ({id,prompt,expected}) => {
    expect(evaluateInvoiceJson(expected, {id,input:prompt,expected}).passed).toBe(true);
  });
  it.each(policyCases)("$id matches deterministic policy rules", ({id,policyCase,expected}) => {
    expect(evaluatePolicyTriage(expected,policyCase).passed).toBe(true);
  });
});
