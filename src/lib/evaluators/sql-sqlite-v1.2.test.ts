import { describe,it,expect } from "vitest";
import { readFileSync } from "node:fs";
import { evaluateSqlite } from "./sql-sqlite";
import type { SqlBenchmarkCase } from "../schemas/sql";
const cases=JSON.parse(readFileSync("public/benchmarks/v1.2/sql-sqlite-v1.2.json","utf8")) as Array<{sqlCase:SqlBenchmarkCase}>;
describe("v1.2 SQLite reference fixtures",()=>{it("contains exactly 20 cases",()=>expect(cases).toHaveLength(20));it.each(cases.map(x=>x.sqlCase))("hand-verified reference query $id",async c=>{const r=await evaluateSqlite(c.referenceSql,c);expect(r.passed,r.errors.join("; ")).toBe(true);});});
