import { describe,it,expect } from "vitest";
import { parseBenchmarkOptions,parseBenchmarkSuite,loadBenchmarkSuite } from "./suites";
describe("benchmark suite options",()=>{
 it("keeps v1 as the default",()=>expect(parseBenchmarkSuite([])).toBe("v1"));
 it("parses v1.2 and trials",()=>expect(parseBenchmarkOptions(["--suite","v1.2","--trials","3"])).toEqual({suite:"v1.2",trials:3}));
 it("accepts equals syntax",()=>expect(parseBenchmarkOptions(["--suite=v1.2","--trials=2"])).toEqual({suite:"v1.2",trials:2}));
 it("rejects invalid suite and trial counts",()=>{expect(()=>parseBenchmarkOptions(["--suite","v2"])).toThrow();expect(()=>parseBenchmarkOptions(["--trials","0"])).toThrow();});
 it("loads exactly 80 v1.2 cases",()=>expect(loadBenchmarkSuite("v1.2")).toHaveLength(80));
});
