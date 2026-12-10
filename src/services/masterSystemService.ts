export interface MasterServiceHealth { ok: boolean; details?: Record<string, unknown>; error?: string; }
export interface MasterBridgeStatus {
  ok: boolean; enabled: boolean; error?: string;
  services?: { dashboard?: MasterServiceHealth; taskInbox?: MasterServiceHealth; inference?: MasterServiceHealth; meshBridge?: MasterServiceHealth; orchestrator?: MasterServiceHealth };
}
export interface MasterInboxTask {
  taskId: string; goal: string; source?: string; status: string; approvalState: string;
  metadata?: { test?: boolean; executionAllowed?: boolean; dispatch?: { type?: string }; [key: string]: unknown };
  dispatch?: { status?: string; meshTaskId?: string } | null; [key: string]: unknown;
}
export interface OrchestratorTask {
  id: string; goal: string; state: "proposed"|"approved"|"running"|"completed"|"failed"|"verified"|"rejected";
  verificationStatus?: string;
  results?: Array<{agentId:string;state:string;output?:string;error?:string;model?:string}>;
  execution?: {completedRoles?:number;failedRoles?:number;provider?:string;model?:string};
  consensus?: {label?:string;code?:string;reasons?:string[]}; [key:string]:unknown;
}
async function requestJson<T>(path:string, init?:RequestInit):Promise<T>{
  let response:Response;
  try{response=await fetch(path,{...init,headers:{"Content-Type":"application/json",...(init?.headers||{})}});}
  catch{throw new Error("Local master bridge is unreachable. Start the app with scripts/Start-Elysium-Master.ps1.");}
  const payload=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(String(payload?.detail||payload?.error||`HTTP ${response.status}`));
  return payload as T;
}
export const MasterSystemService={
  async getStatus():Promise<MasterBridgeStatus>{
    try{const r=await fetch("/api/master/status",{cache:"no-store"});return await r.json() as MasterBridgeStatus;}
    catch{return {ok:false,enabled:false,error:"master_bridge_unreachable"};}
  },
  getInboxTasks:()=>requestJson<{ok:boolean;tasks:MasterInboxTask[]}>("/api/master/tasks"),
  createProposal:(goal:string)=>requestJson<{ok:boolean;taskId:string;status:string}>("/api/master/tasks",{method:"POST",body:JSON.stringify({goal})}),
  dispatchApproved:(taskId:string)=>requestJson<{ok:boolean;taskId:string;meshTaskId?:string;status:string}>("/api/master/dispatch-approved",{method:"POST",body:JSON.stringify({approved:true,taskId})}),
  getOrchestratorTasks:()=>requestJson<{tasks:OrchestratorTask[]}>("/api/master/orchestrator/tasks"),
  createOrchestratorTask:(goal:string)=>requestJson<{task:OrchestratorTask;executionStarted:boolean}>("/api/master/orchestrator/tasks",{method:"POST",body:JSON.stringify({goal})}),
  approveOrchestratorTask:(taskId:string)=>requestJson<{task:OrchestratorTask;executionStarted:boolean}>(`/api/master/orchestrator/tasks/${encodeURIComponent(taskId)}/approve`,{method:"POST",body:JSON.stringify({approve:true})}),
  runOrchestratorTask:(taskId:string)=>requestJson<{task:OrchestratorTask;executionStarted:boolean}>(`/api/master/orchestrator/tasks/${encodeURIComponent(taskId)}/run`,{method:"POST",body:JSON.stringify({})})
};
