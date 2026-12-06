import React,{useCallback,useEffect,useState} from "react";
import {Activity,AlertTriangle,CheckCircle2,CircleDot,Loader2,Network,Plus,RefreshCw,ShieldCheck,X} from "lucide-react";
import {MASTER_AGENT_BOUNDARY,MASTER_AGENT_PROFILES} from "../services/masterAgentRegistry";
import {MasterBridgeStatus,MasterInboxTask,MasterSystemService,OrchestratorTask} from "../services/masterSystemService";

export default function MasterControlPanel(){
 const [open,setOpen]=useState(false),[status,setStatus]=useState<MasterBridgeStatus|null>(null);
 const [inbox,setInbox]=useState<MasterInboxTask[]>([]),[orchestratorTasks,setOrchestratorTasks]=useState<OrchestratorTask[]>([]);
 const [goal,setGoal]=useState(""),[busy,setBusy]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const refresh=useCallback(async()=>{
  setLoading(true);setError("");
  try{
   const next=await MasterSystemService.getStatus();setStatus(next);
   if(!next.enabled){setInbox([]);setOrchestratorTasks([]);return;}
   const records=await MasterSystemService.getInboxTasks();setInbox(records.tasks||[]);
   if(next.services?.orchestrator?.ok){const tasks=await MasterSystemService.getOrchestratorTasks();setOrchestratorTasks(tasks.tasks||[]);}
   else setOrchestratorTasks([]);
  }catch(e){setError(e instanceof Error?e.message:String(e));}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{if(open)void refresh();},[open,refresh]);
 const act=async(fn:()=>Promise<unknown>,success:string)=>{
  if(busy)return;setBusy(true);setError("");setNotice("");
  try{await fn();setNotice(success);await refresh();}
  catch(e){setError(e instanceof Error?e.message:String(e));}
  finally{setBusy(false);}
 };
 const online=status?.services?.orchestrator?.ok===true;
 const enabled=status?.enabled===true;
 const eligible=(t:MasterInboxTask)=>t.status==="proposed"&&t.approvalState==="pending"&&t.metadata?.executionAllowed===true&&t.metadata?.test!==true&&Boolean(t.metadata?.dispatch)&&t.dispatch?.status!=="dispatched";
 const services=status?.services||{};
 return <><button type="button" onClick={()=>setOpen(v=>!v)} className="fixed bottom-5 right-5 z-[95] flex items-center gap-2 rounded-full border border-cyan-400/40 bg-[#071426]/95 px-4 py-3 text-xs font-semibold text-cyan-100 shadow-xl hover:bg-[#0c2038]" aria-label="Open Master System Control"><Network className="h-4 w-4"/>Master System</button>
 {open&&<div className="fixed inset-0 z-[94] flex items-end justify-center bg-black/75 p-2 backdrop-blur-sm sm:items-center sm:p-5">
 <section className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#050b16] text-slate-100 shadow-2xl">
 <header className="flex items-center justify-between border-b border-white/10 px-4 py-3"><div><h2 className="flex items-center gap-2 text-sm font-semibold text-cyan-100"><Network className="h-4 w-4"/>Elysium Master Control</h2><p className="mt-1 text-[11px] text-slate-400">Unified Field · local runtime · specialist council</p></div><div className="flex gap-2"><button onClick={()=>void refresh()} disabled={loading||busy} className="rounded-lg border border-white/10 p-2 disabled:opacity-40" aria-label="Refresh"><RefreshCw className={`h-4 w-4 ${loading?"animate-spin":""}`}/></button><button onClick={()=>setOpen(false)} className="rounded-lg border border-white/10 p-2" aria-label="Close"><X className="h-4 w-4"/></button></div></header>
 <div className="overflow-y-auto p-4">
 {!enabled?<div className="mb-4 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3 text-sm text-amber-100"><p className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4"/>Local bridge not enabled</p><p className="mt-1 text-xs text-amber-100/70">The AI Studio preview cannot reach your Windows services. Run this repository locally with <code>scripts/Start-Elysium-Master.ps1</code> to enable the loopback-only bridge.</p></div>:
 <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5">{[["Dashboard",services.dashboard?.ok],["Task inbox",services.taskInbox?.ok],["Inference",services.inference?.ok],["Mesh",services.meshBridge?.ok],["16-role coordinator",services.orchestrator?.ok]].map(([name,ok])=><div key={String(name)} className="rounded-lg border border-white/10 bg-white/[0.03] p-2"><p className="flex items-center gap-1 text-[10px] text-slate-400"><CircleDot className={`h-3 w-3 ${ok?"text-emerald-300":"text-amber-300"}`}/>{name}</p><p className={`mt-1 text-xs ${ok?"text-emerald-300":"text-amber-300"}`}>{ok?"online":"offline"}</p></div>)}</div>}
 {enabled&&!online&&<p className="mb-3 rounded-lg border border-amber-400/20 bg-amber-400/5 p-2 text-xs text-amber-100/80">The 16-role coordinator at 127.0.0.1:18797 is offline. Proposal storage works; specialist analysis is not active.</p>}
 <div className="grid gap-4 lg:grid-cols-2">
 <div className="space-y-3">
 <section className="rounded-xl border border-white/10 bg-white/[0.025] p-3"><h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-200">New proposal</h3><textarea value={goal} onChange={e=>setGoal(e.target.value)} rows={3} maxLength={4000} placeholder="Describe a bounded engineering, research, or verification task…" className="mt-2 w-full rounded-lg border border-white/10 bg-black/30 p-3 text-sm outline-none placeholder:text-slate-500 focus:border-cyan-400/50"/><div className="mt-2 flex flex-wrap gap-2"><button onClick={()=>void act(()=>MasterSystemService.createProposal(goal.trim()),"Proposal saved as pending; no execution started.")} disabled={!enabled||!goal.trim()||busy} className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-2 text-xs text-cyan-100 ring-1 ring-cyan-400/30 disabled:opacity-40"><Plus className="h-3.5 w-3.5"/>Save proposal</button><button onClick={()=>void act(()=>MasterSystemService.createOrchestratorTask(goal.trim()),"16-role proposal created; approval is still required.")} disabled={!online||!goal.trim()||busy} className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 px-3 py-2 text-xs text-amber-100 disabled:opacity-40"><Activity className="h-3.5 w-3.5"/>Send to 16 roles</button></div><p className="mt-2 text-[10px] text-slate-500">Saving creates a pending proposal only. It does not execute or dispatch anything.</p></section>
 <section className="rounded-xl border border-white/10 bg-white/[0.025] p-3"><div className="mb-2 flex justify-between"><h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-200">Unified Field inbox</h3><span className="text-[10px] text-slate-500">{inbox.length} records</span></div><div className="space-y-2">{inbox.length===0?<p className="text-xs text-slate-500">No proposals loaded.</p>:inbox.map(t=><article key={t.taskId} className="rounded-lg border border-white/10 bg-black/20 p-3"><div className="flex items-start justify-between gap-2"><p className="text-xs text-white">{t.goal}</p><span className="shrink-0 text-[10px] text-slate-400">{t.status}/{t.approvalState}</span></div><p className="mt-1 break-all text-[10px] text-slate-500">{t.taskId}</p>{t.dispatch?.status==="dispatched"&&<p className="mt-2 text-[10px] text-emerald-300">Dispatched · {t.dispatch.meshTaskId||"recorded"}</p>}{eligible(t)&&<button disabled={busy} onClick={()=>void act(()=>MasterSystemService.dispatchApproved(t.taskId),"Explicit approval dispatch recorded.")} className="mt-2 rounded-lg border border-amber-400/30 px-3 py-1.5 text-[10px] text-amber-100 disabled:opacity-40">Approve &amp; dispatch bounded task</button>}</article>)}</div></section>
 </div>
 <div className="space-y-3">
 <section className="rounded-xl border border-white/10 bg-white/[0.025] p-3"><h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-200">Specialist council · {MASTER_AGENT_PROFILES.length}</h3><p className="mt-1 text-[10px] leading-relaxed text-slate-500">{MASTER_AGENT_BOUNDARY.note}</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{MASTER_AGENT_PROFILES.map(a=><div key={a.id} className="rounded-lg border border-white/10 bg-black/20 p-2"><p className="text-xs font-semibold">{a.name}</p><p className="mt-0.5 text-[10px] text-cyan-200/80">{a.domain}</p><p className="mt-1 text-[10px] text-slate-500">{a.specialty}</p><div className="mt-1 flex flex-wrap gap-1">{a.capabilities.map(c=><span key={c} className="rounded bg-white/5 px-1 py-0.5 text-[9px] text-slate-400">{c}</span>)}</div></div>)}</div></section>
 {orchestratorTasks.length>0&&<section className="rounded-xl border border-white/10 bg-white/[0.025] p-3"><h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-200">16-role analysis queue</h3><div className="mt-2 space-y-2">{orchestratorTasks.map(t=><article key={t.id} className="rounded-lg border border-white/10 bg-black/20 p-3"><p className="text-xs">{t.goal}</p><p className="mt-1 break-all text-[10px] text-slate-500">{t.id} · {t.state} · verification {t.verificationStatus||"not run"}</p><div className="mt-2 flex gap-2">{t.state==="proposed"&&<button disabled={busy} onClick={()=>void act(()=>MasterSystemService.approveOrchestratorTask(t.id),"Approval recorded.")} className="rounded border border-amber-400/30 px-2 py-1 text-[10px]">Approve</button>}{t.state==="approved"&&<button disabled={busy} onClick={()=>void act(()=>MasterSystemService.runOrchestratorTask(t.id),"Analysis finished; independent verification remains separate.")} className="rounded border border-cyan-400/30 px-2 py-1 text-[10px]">Run approved analysis</button>}</div>{t.results?.map(r=><div key={r.agentId} className="mt-2 border-t border-white/5 pt-2"><p className="text-[10px] font-semibold">{r.agentId} · {r.state}</p><p className="mt-1 whitespace-pre-wrap text-[10px] text-slate-500">{r.output?.slice(0,500)||r.error||""}</p></div>)}</article>)}</div></section>}
 </div></div>
 {notice&&<p className="mt-3 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-2 text-xs text-emerald-200"><CheckCircle2 className="mr-1 inline h-3.5 w-3.5"/>{notice}</p>}
 {error&&<p className="mt-3 rounded-lg border border-red-400/20 bg-red-400/5 p-2 text-xs text-red-200">{error}</p>}
 <p className="mt-4 flex items-center gap-1 text-[10px] text-slate-600"><ShieldCheck className="h-3 w-3"/>Human approval precedes bounded dispatch or specialist analysis. Analysis completion is not source verification, code execution, or deployment approval.</p>
 </div></section></div>}
 </>;
}
