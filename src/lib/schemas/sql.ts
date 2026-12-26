export interface SqlFixture{setupSql:string[];expectedRows:Array<Record<string,string|number|null>>;expectedColumns?:string[]}
export interface SqlBenchmarkCase{id:string;prompt:string;fixture:SqlFixture;referenceSql:string}
