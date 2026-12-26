import type{RunInput,RunOutput}from"./types";import{ProviderHttpError}from"./types";
export function extractGeminiText(parts:Array<{text?:unknown;thought?:boolean}>|undefined):string{return(parts??[]).filter(p=>!p.thought&&typeof p.text==="string").map(p=>p.text as string).join("")}
export async function runGemini(input:RunInput):Promise<RunOutput>{
 const started=performance.now();let response:Response,body:string;
 try{response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(input.model)}:generateContent`,{method:"POST",signal:input.signal,headers:{"content-type":"application/json","x-goog-api-key":input.apiKey},body:JSON.stringify({contents:[{parts:[{text:input.prompt}]}],generationConfig:input.expectJson?{responseMimeType:"application/json"}:{}})});body=await response.text()}catch(error){throw new ProviderHttpError(error instanceof Error?error.message:"Network request failed",0,performance.now()-started)}
 const latencyMs=performance.now()-started;if(!response.ok)throw new ProviderHttpError(`Gemini HTTP ${response.status}: ${body.slice(0,500)}`,response.status,latencyMs);
 let data:{candidates?:Array<{content?:{parts?:Array<{text?:unknown;thought?:boolean}>}}>;usageMetadata?:{promptTokenCount?:number;candidatesTokenCount?:number}};
 try{data=JSON.parse(body)}catch{throw new ProviderHttpError("Gemini returned invalid JSON response",response.status,latencyMs)}
 const text=extractGeminiText(data.candidates?.[0]?.content?.parts);if(!text)throw new ProviderHttpError("Gemini response contained no non-thought text",response.status,latencyMs);
 return{text,inputTokens:data.usageMetadata?.promptTokenCount,outputTokens:data.usageMetadata?.candidatesTokenCount,latencyMs,httpStatus:response.status}
}
