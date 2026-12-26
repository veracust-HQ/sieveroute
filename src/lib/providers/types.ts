export type ProviderId="groq"|"gemini"|"openrouter"|"huggingface"|"mistral";
export interface RunInput{provider:ProviderId;model:string;prompt:string;apiKey:string;signal:AbortSignal;expectJson?:boolean}
export interface RunOutput{text:string;inputTokens?:number;outputTokens?:number;latencyMs:number;httpStatus:number}
export class ProviderHttpError extends Error{constructor(message:string,public readonly httpStatus:number,public readonly latencyMs:number){super(message);this.name="ProviderHttpError"}}
