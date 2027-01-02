import {readFileSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it} from "vitest";
import initSqlJs from "sql.js";

type SqlFixture = {
  id: string;
  prompt: string;
  sqlCase: {
    referenceSql: string;
    fixture: {
      setupSql: string[];
      expectedRows: Record<string, unknown>[];
      expectedColumns: string[];
    };
  };
};

const fixtures = JSON.parse(
  readFileSync(join(process.cwd(), "public/benchmarks/v1.1/sql-sqlite-hard.json"), "utf8"),
) as SqlFixture[];

describe("v1.1 hard SQLite benchmark fixtures", () => {
  it("documents the complete schema and exact output contract in all ten prompts", () => {
    expect(fixtures).toHaveLength(10);
    for (const fixture of fixtures) {
      expect(fixture.prompt).toContain("CREATE TABLE customers");
      expect(fixture.prompt).toContain("CREATE TABLE orders");
      expect(fixture.prompt).toContain("CREATE TABLE tickets");
      expect(fixture.prompt).toContain(
        `Return exactly these columns in this order: ${fixture.sqlCase.fixture.expectedColumns.join(", ")}`,
      );
    }
  });

  it("executes every fixture setup and reference query in sql.js", async () => {
    const SQL = await initSqlJs();
    for (const fixture of fixtures) {
      const db = new SQL.Database();
      try {
        for (const statement of fixture.sqlCase.fixture.setupSql) db.run(statement);
        const results = db.exec(fixture.sqlCase.referenceSql);
        expect(results, fixture.id).toHaveLength(1);
        const result = results[0];
        expect(result.columns, fixture.id).toEqual(fixture.sqlCase.fixture.expectedColumns);
        const rows = result.values.map((values) =>
          Object.fromEntries(result.columns.map((column, index) => [column, values[index]])),
        );
        const canonical = (value: unknown) => JSON.stringify(value, Object.keys(value as object).sort());
        expect(rows.map(canonical).sort(), fixture.id).toEqual(
          fixture.sqlCase.fixture.expectedRows.map(canonical).sort(),
        );
      } finally {
        db.close();
      }
    }
  });
});
