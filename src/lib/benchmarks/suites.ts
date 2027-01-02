import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BENCHMARK_CASES, type BenchmarkCase as BaseCase } from "./cases";
export type BenchmarkSuite = "v1" | "v1.1" | "v1.2";
export type BenchmarkCase = BaseCase | { taskId:"tool-calling"; id:string; prompt:string; expected:{name:string;arguments:Record<string,unknown>} };
export interface BenchmarkOptions { suite: BenchmarkSuite; trials: number }
export function parseBenchmarkOptions(args:string[]):BenchmarkOptions {
 let suite:BenchmarkSuite="v1",trials=1;
 for(let i=0;i<args.length;i++){const arg=args[i];if(arg==="--suite"){const v=args[++i];if(v!=="v1"&&v!=="v1.1"&&v!=="v1.2")throw new Error("--suite must be v1, v1.1 or v1.2");suite=v;}else if(arg.startsWith("--suite=")){const v=arg.slice(8);if(v!=="v1"&&v!=="v1.1"&&v!=="v1.2")throw new Error("--suite must be v1, v1.1 or v1.2");suite=v;}else if(arg==="--trials"){const v=Number(args[++i]);if(!Number.isInteger(v)||v<1||v>100)throw new Error("--trials must be an integer from 1 to 100");trials=v;}else if(arg.startsWith("--trials=")){const v=Number(arg.slice(9));if(!Number.isInteger(v)||v<1||v>100)throw new Error("--trials must be an integer from 1 to 100");trials=v;}else throw new Error("Unknown benchmark option: "+arg);}
 return {suite,trials};
}
export function parseBenchmarkSuite(args:string[]):BenchmarkSuite{return parseBenchmarkOptions(args).suite;}
export function loadBenchmarkSuite(suite:BenchmarkSuite):BenchmarkCase[]{
 if(suite==="v1")return BENCHMARK_CASES;
 const dir=join(process.cwd(),"public","benchmarks",suite);
 const read=(name:string)=>JSON.parse(readFileSync(join(dir,name),"utf8")) as BenchmarkCase[];
 if(suite==="v1.1"){const cases=[...read("sql-sqlite-hard.json"),...read("invoice-json-hard.json"),...read("policy-triage-hard.json")];if(cases.length!==30)throw new Error("v1.1 suite must contain exactly 30 cases");return cases;}
 const cases=[...read("sql-sqlite-v1.2.json"),...read("invoice-json-v1.2.json"),...read("policy-triage-v1.2.json"),...read("tool-calling-v1.2.json")];
 if(cases.length!==80)throw new Error("v1.2 suite must contain exactly 80 cases");
 for(const task of ["sql-sqlite","invoice-json","policy-triage","tool-calling"]){if(cases.filter(c=>c.taskId===task).length!==20)throw new Error("v1.2 must contain exactly 20 "+task+" cases");}
 return cases;
}
