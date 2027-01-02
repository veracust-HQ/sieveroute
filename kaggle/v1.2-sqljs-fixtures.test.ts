import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import initSqlJs from "sql.js";

function embeddedData() {
  const source = readFileSync("kaggle/sieveroute_kaggle_benchmark.py", "utf8");
  const start = source.indexOf("DATA = json.loads(") + "DATA = json.loads(".length;
  const end = source.indexOf("\\nif SUITE", start);
  if (start < "DATA = json.loads(".length || end < 0) throw new Error("Could not read embedded Kaggle DATA");
  const literal = source.slice(start, end).trim().slice(0, -1);
  return JSON.parse(JSON.parse(literal)) as { "v1.2": { sql: Array<{id:string;referenceSql:string;setupSql:string[];expectedColumns:string[];expectedRows:Record<string,unknown>[]}> } };
}
function normalize(value: unknown): unknown {
  if (typeof value === "number") { const rounded = Number(value.toFixed(8)); return Number.isInteger(rounded) ? Math.trunc(rounded) : rounded; }
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,normalize(v)]));
  return value;
}
describe("embedded Kaggle v1.2 SQLite fixtures (sql.js)", () => {
  it("executes all 20 reference queries with exact column and row order", async () => {
    const SQL = await initSqlJs();
    const cases = embeddedData()["v1.2"].sql;
    expect(cases).toHaveLength(20);
    for (const c of cases) {
      const db = new SQL.Database();
      try {
        for (const statement of c.setupSql) db.run(statement);
        const results = db.exec(c.referenceSql);
        expect(results.length, c.id + " result count").toBe(1);
        expect(results[0].columns, c.id + " column order").toEqual(c.expectedColumns);
        const rows = results[0].values.map(values => Object.fromEntries(c.expectedColumns.map((key,i)=>[key,values[i]])));
        expect(normalize(rows), c.id + " exact ordered rows").toEqual(normalize(c.expectedRows));
      } finally { db.close(); }
    }
  });
});
