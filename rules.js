"use strict";
/* The process itself: what can be asked for, how risky it is, who may do what, and what each action changes.
   No screens here. ui.js draws the pages and calls these functions. */

/* ---------- 1. What can be asked for ---------- */
const N="Non-sensitive",Z="Sensitive",W="Company-wide",R="Narrow",OTHER="Another tool";
const o=(id,label,p,s,d,can,narrow="",repos=false)=>({id,label,p,s,d,can,narrow,repos});
const ACCESS={
"Code repository":[
 o("r1","Read merged pull requests in one repository","Read",R,N,["Read merged pull requests in one repository"]),
 o("r2","Edit pull requests in chosen repositories","Change",R,N,["Add labels and comments to pull requests","Work only in the repositories you name"],"r1",true),
 o("r5","Edit code in chosen repositories","Change",R,N,["Change code in the repositories you name"],"r2",true),
 o("r3","Read all repositories","Read",W,Z,["Read all of Kestrel's code"],"r1"),
 o("r4","Admin rights on all repositories","Admin",W,Z,["Change or delete code in every repository","Add and remove people","Turn off security settings"],"r2")],
"CRM":[
 o("c1","Read weekly sales totals, no customer records","Read",R,N,["Read sales totals by region"]),
 o("c2","Add new leads","Add",R,N,["Add leads, without seeing existing ones"]),
 o("c3","Read customer records","Read",R,Z,["Read customer names, contacts and deals"],"c1"),
 o("c4","Edit customer records","Change",R,Z,["Read and change customer names, contacts and deals"],"c3"),
 o("c5","Admin rights on the whole CRM","Admin",W,Z,["Read, change or delete every customer record","Add and remove people"],"c3")],
"Slack":[
 o("s1","Post to one channel","Add",R,N,["Post messages in one channel"]),
 o("s2","Read and post in every channel","Change",W,Z,["Read every message, including private channels","Post anywhere"],"s1")],
"Support desk":[
 o("t1","Read ticket counts by category, no customer details","Read",R,N,["Read ticket counts"]),
 o("t2","Open new tickets in one queue","Add",R,N,["Open tickets in one queue"]),
 o("t3","Read full tickets, including customer details","Read",R,Z,["Read customer messages and contact details"],"t1"),
 o("t4","Admin rights on the support desk","Admin",W,Z,["Read, change or delete every ticket","Add and remove people"],"t3")],
"Billing system":[
 o("b1","Read failed payment events","Read",R,Z,["Read which customer payments failed, and why"]),
 o("b2","Read all invoices","Read",R,Z,["Read every customer's invoices"]),
 o("b3","Update payment status","Change",R,Z,["Change whether an invoice is marked as paid"],"b1"),
 o("b4","Admin rights on the billing system","Admin",W,Z,["Change or delete invoices and payments","Add and remove people"],"b1")],
"Data warehouse":[
 o("d1","Read one table with no sensitive data","Read",R,N,["Read one table"]),
 o("d2","Read all sales and product tables","Read",R,Z,["Read sales and product data"],"d1"),
 o("d3","Change any table","Change",W,Z,["Change or delete data in every table"],"d2")],
"Monitoring":[
 o("m1","Read service uptime","Read",R,N,["Read uptime figures"]),
 o("m2","Change alert rules","Change",R,N,["Change who is alerted, and when"],"m1")],
"HR system":[
 o("h1","Read names, teams and start dates","Read",R,Z,["Read basic details for every employee"]),
 o("h2","Admin rights on the HR system","Admin",W,Z,["Read or change every employee record"],"h1")],
"Marketing platform":[
 o("k1","Read campaign spend totals","Read",R,N,["Read spend totals"]),
 o("k2","Send email to any customer list","Change",W,Z,["Email every customer"],"k1")]};
const optOf=(tool,id)=>(ACCESS[tool]||[]).find(x=>x.id===id);

/* ---------- 2. Risk rules ---------- */
const riskOf=a=>a.p==="Admin"||a.s===W?"High":a.p==="Change"||a.d===Z?"Medium":"Low";
const whyRisk=a=>a.p==="Admin"?"It has admin rights.":a.s===W?"It reaches everything in the tool.":a.p==="Change"?"It can change or delete things that already exist.":a.d===Z?"It reads sensitive data.":a.p==="Add"?"It only adds new items to one place.":"It only reads data that isn't sensitive.";
const RANK={Low:0,Medium:1,High:2},LIMIT={Low:365,Medium:182,High:90},LENGTHS=[[30,"30 days"],[90,"90 days"],[182,"6 months"],[365,"1 year"]];
const TARGET={Low:"2 minutes",Medium:"4 working hours",High:"1 working day"};
const CODE="271828";
/* Only a low-risk key that nothing depends on stops at its date. For every other key the date is a review, and it keeps working until a person decides */
const stopsAlone=(risk,prod)=>risk==="Low"&&prod==="No",STAYS="It won't stop by itself.";

/* ---------- 3. Time. The story is set on Wednesday 23 December 2026, 15:00 ---------- */
const BASE=Date.UTC(2026,11,23,15,0),MIN=6e4,HOUR=36e5,DAY=864e5;
const now=()=>BASE+Math.min(Math.max(0,Date.now()-S.t0),2*HOUR)+S.skip*MIN;
const ms=d=>d?Date.parse(d.length===10?d+"T00:00:00Z":d.replace(" ","T")+":00Z"):null;
const isWork=t=>{const d=new Date(t);return d.getUTCDay()%6!==0&&d.getUTCHours()>=9&&d.getUTCHours()<17;};
function addWork(t,hours){let left=hours*60;while(left>0){t+=MIN;if(isWork(t-MIN))left--;}return t;}
function nextDayEnd(t){const d=new Date(t);do d.setUTCDate(d.getUTCDate()+1);while(d.getUTCDay()%6===0);d.setUTCHours(17,0,0,0);return d.getTime();}
const fmtD=t=>t==null?"None yet":new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const fmtT=t=>new Date(t).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",timeZone:"UTC"});
function when(t){const a=Math.floor(t/DAY),b=Math.floor(now()/DAY);return a===b?"today, "+fmtT(t):a===b+1?"tomorrow, "+fmtT(t):a===b-1?"yesterday, "+fmtT(t):new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"UTC"})+", "+fmtT(t);}
const daysTo=t=>Math.ceil((t-now())/DAY),unusedDays=k=>k.used?Math.floor((now()-k.used)/DAY):0;
const span=m=>m==null?"":m<60?`${Math.max(1,Math.round(m))} min`:`${(m/60).toFixed(1).replace(".0","")} working hours`;

/* ---------- 4. Shared state. Kept in this browser, so two open windows see the same thing ---------- */
const STORE="kestrel-keys-1";
let S=null;
function seed(){
 const s={t0:Date.now(),saved:Date.now(),skip:0,rev:1,people:DATA.people.map(p=>({...p,away:false})),tools:JSON.parse(JSON.stringify(DATA.tools)),weekly:DATA.weekly,keys:[],reqs:[],notes:[],log:[]};
 s.keys=DATA.keys.map(k=>({...k,created:ms(k.created),used:ms(k.used),end:ms(k.end),state:"active",rev:1,hist:[]}));
 DATA.unlisted.forEach(u=>{const a=optOf(u.tool,u.opt);s.keys.push({...u,p:a.p,s:a.s,d:a.d,team:(DATA.people.find(p=>p.name===u.creator)||{}).team||"Unknown",owner:"",os:"Unlisted",why:"Unknown",created:ms(u.created),found:ms(u.found),used:ms("2026-12-22"),prod:"Unknown",dep:"Unknown",end:null,words:u.does,state:"unlisted",rev:1,hist:[{t:ms(u.found)+9*HOUR,who:"Weekly check",text:"Found in the tool, but not in the register."}]});});
 const OUT={"Approved":"approved","Existing key used":"shared","Narrower access accepted":"approved","Declined":"declined","Withdrawn":"withdrawn","Waiting":"waiting"};
 s.reqs=DATA.history.map(h=>{const t=ms(h.sent),st=OUT[h.out],who=h.decided==="Automatic"?"The rules":h.decided;
  const r={id:h.id,by:h.by,owner:h.by,tool:h.tool,opt:h.opt,why:h.why,sent:t,urgent:h.urgent,inc:h.urgent?"INC-2207":"",prod:h.urgent?"Yes":"No",days:LIMIT[h.risk],kind:"new",status:st,risk:h.risk,oks:[],hist:[{t,who:h.by,text:"Sent the request."},...(st==="waiting"?[{t,who:"The rules",text:h.match?"The same job as deploy-alerts, so a person decides. Sent to Jonas Weber.":"Medium risk. Sent to Mei Tan or Tomas Vega."}]:[])],followers:[],rev:1,mins:h.mins,auto:h.decided==="Automatic",decided:h.decided,old:true,narrow:h.out==="Narrower access accepted",dup:h.match?{key:h.match,kind:"same",why:h.why}:null,wide:""};
  if(st!=="waiting")r.hist.push({t:t+(h.mins||1)*MIN,who,text:h.out==="Narrower access accepted"?"Offered narrower access, and the requester accepted.":h.out==="Existing key used"?"An existing key already did this, so no new key was made.":h.out==="Declined"?"Declined. The purpose needs one table, not all of them. Ask for that table instead.":h.out==="Withdrawn"?"Withdrew the request.":"Approved."});
  if(st==="declined")r.no={why:"The purpose needs one table, not all of them.",next:"Ask for that table instead. It's approved automatically.",by:h.decided};
  return r;});
 s.reqs.push({id:"R-37",by:"Arjun Mehta",owner:"Arjun Mehta",tool:"Code repository",opt:"r4",why:"A script that adds labels to pull requests for the web team.",wide:"Admin is the quickest to set up, and I may need more repositories later.",sent:ms("2026-12-23 11:20"),urgent:false,inc:"",prod:"No",days:90,kind:"new",status:"waiting",risk:"High",oks:[],followers:[],rev:1,mins:null,dup:null,hist:[{t:ms("2026-12-23 11:20"),who:"Arjun Mehta",text:"Sent the request."},{t:ms("2026-12-23 11:20"),who:"The rules",text:"High risk. Sent to Mei Tan or Tomas Vega, and also the security team."}]});
 [["Mei Tan","Arjun Mehta asks for admin rights on all repositories.","decide/R-37","2026-12-23 11:20"],["Mei Tan","Hugo Laurent asks to edit code in chosen repositories.","decide/R-36","2026-12-23 13:42"],["Omar Haddad","Kofi Mensah's Slack request has had no answer for more than 4 working hours. You can answer it.","decide/R-35","2026-12-23 10:10"],["Arjun Mehta","The weekly check found arjun-local-bot, which isn't in the register. Please register it.","key/U-01","2026-12-21 09:00"],["Yuki Sato","The weekly check found sato-forms, which isn't in the register. Please register it.","key/U-04","2026-12-21 09:00"],["Mei Tan","Your key dependency-scanner needs a review by 6 Jan 2027. Renew it or turn it off.","key/K-027","2026-12-07 09:00"],["Arjun Mehta","Your key release-notes-gen ends on 15 Jan 2027. Renew it or turn it off.","key/K-013","2026-12-16 09:00"],["Helen Brandt","3 keys in your team have no confirmed owner. Please name one for each.","turnoff","2026-12-21 09:00"]].forEach(([to,text,go,t],i)=>s.notes.push({id:i+1,to,text,go,t:ms(t),read:false}));
 return s;
}
const mem={};
const store={get(){try{return localStorage.getItem(STORE);}catch{return mem.v;}},set(v){try{localStorage.setItem(STORE,v);}catch{mem.v=v;}}};
function load(){let s=null;try{s=JSON.parse(store.get()||"null");}catch{}
 if(!s||Date.now()-s.saved>12*HOUR){s=seed();store.set(JSON.stringify(s));}S=s;return S;}
function save(){S.rev++;S.saved=Date.now();store.set(JSON.stringify(S));}
function reset(){S=seed();store.set(JSON.stringify(S));}

/* ---------- 5. People, roles and permissions ---------- */
const person=n=>S.people.find(p=>p.name===n),active=n=>{const p=person(n);return!!p&&!p.left;};
const keyOf=id=>S.keys.find(k=>k.id===id),reqOf=id=>S.reqs.find(r=>r.id===id);
const accOf=x=>x.cust||optOf(x.tool,x.opt)||{label:x.does||"Access to a tool that isn't on the list yet",p:x.p||"Read",s:x.s||R,d:x.d||Z,can:[x.does||"To be confirmed by IT"]};
const adminsOf=t=>(S.tools[t]||[]).filter(active),toolsOf=n=>Object.keys(S.tools).filter(t=>adminsOf(t).includes(n));
const withRole=r=>S.people.filter(p=>p.role===r&&!p.left).map(p=>p.name),SECURITY=()=>withRole("Security");
const teamOf=n=>S.people.filter(p=>p.mgr===n&&p.name!==n).map(p=>p.name),teamName=n=>person(n)?.team;
const isMgr=n=>/^Manager/.test(person(n)?.job||""),mgrFor=team=>S.people.find(p=>p.team===team&&/^Manager/.test(p.job)&&!p.left)?.name||"Elena Park";
const is=(n,role)=>role==="admin"?toolsOf(n).length>0:role==="manager"?isMgr(n):person(n)?.role===role;
const canSee=(n,k)=>is(n,"Security")||k.owner===n||k.creator===n||adminsOf(k.tool).includes(n)||(isMgr(n)&&teamName(n)===k.team)||is(n,"Emergency approver");
/* High-risk requests are hidden from people who aren't involved, for the same reason high-risk keys are */
const canSeeReq=(n,r)=>(r.askedRisk||r.risk)!=="High"||r.by===n||r.owner===n||r.followers.includes(n)||is(n,"Security")||is(n,"Emergency approver")||adminsOf(r.tool).includes(n)||(isMgr(n)&&teamName(n)===teamName(r.by));
const asks=r=>{const l=r.tool===OTHER?"a key for "+r.otherName:accOf(r).label,x=l.charAt(0).toLowerCase()+l.slice(1);return r.tool===OTHER||/^admin/.test(x)?"asks for "+x:"asks to "+x;};
const list=a=>a.length<2?a[0]||"":a.slice(0,-1).join(", ")+" or "+a[a.length-1];

/* The level says how far someone's power reaches, not how senior they are. Level 4 is split, so no single role can do everything */
const POWERS={
 "Requester":{lv:1,reach:"their own keys",can:["Ask for a key and follow the request","Renew or hand over their own keys","Turn off their own low-risk keys that nothing depends on"],cant:"Approve any request"},
 "Manager":{lv:2,reach:"their team's keys",can:["See all of their team's keys","Name an owner when someone leaves","Turn off the team's low-risk keys that nothing depends on"],cant:"Approve requests"},
 "Tool admin":{lv:3,reach:"every key in their tool",can:["Approve or decline medium-risk requests","Approve high-risk requests together with security","Offer narrower access","Turn off any key in their tool"],cant:"Decide their own request, or approve high risk alone"},
 "Emergency approver":{lv:4,reach:"the whole company, for urgent requests only",can:["See every key","Approve an urgent request nobody has answered for 10 minutes"],cant:"Decide normal requests, or turn keys off"},
 "IT":{lv:4,reach:"the whole company, for people and rights only",can:["Add people and mark who is leaving","Give or remove approval rights, with a one-time code","Add new tools"],cant:"Approve keys, see other people's high-risk keys, or give rights to themselves"},
 "Security":{lv:4,reach:"the whole company, for keys only",can:["See every key","Approve high-risk requests together with the tool admin","Cover when a tool admin is away or late","Turn off any key, and stop leaked ones"],cant:"Approve high risk alone, or change who can approve"}};
const rolesOf=n=>{const x=["Security","IT","Emergency approver"].filter(r=>is(n,r));if(is(n,"admin"))x.push("Tool admin");if(isMgr(n))x.push("Manager");return x.length?x:["Requester"];};
const levelOf=n=>Math.max(...rolesOf(n).map(r=>POWERS[r].lv));
const roleTxt=n=>rolesOf(n).map(r=>r==="Tool admin"?`Tool admin for ${toolsOf(n).join(" and ")}`:r).join(", ");

/* ---------- 6. Who decides a request ---------- */
const same=r=>r.dup?.kind==="same";
function slotsOf(r){
 if(r.tool===OTHER)return["it"];
 if(r.risk==="High")return["admin","security"];
 if(r.risk==="Medium")return[r.urgent?"either":"admin"];
 return same(r)?["admin"]:[];
}
const dueOf=r=>r.urgent?r.sent+15*MIN:addWork(r.sent,r.risk==="High"?8:4);
const late=r=>r.status==="waiting"&&now()>dueOf(r);
/* Nobody decides their own request. People who are away or have left are skipped. If a tool has nobody else, security covers it. */
function peopleFor(r,slot){
 const ok=n=>active(n)&&n!==r.by&&n!==r.owner&&!person(n).away;
 if(slot==="it")return withRole("IT").filter(ok);
 const adm=(S.tools[r.tool]||[]).filter(ok),sec=SECURITY().filter(ok);
 let p=slot==="security"?sec:slot==="either"?[...adm,...sec]:adm.length?[...adm]:[...sec];
 if(slot==="admin"&&!r.urgent&&late(r))p=[...p,...sec];
 if(r.urgent&&now()-r.sent>=10*MIN)p=[...p,...withRole("Emergency approver").filter(ok)];
 return[...new Set(p)];
}
const openSlots=r=>r.status==="waiting"?slotsOf(r).filter(s=>!r.oks.some(x=>x.slot===s)):[];
const mySlot=(n,r)=>r.oks.some(x=>x.by===n)?null:openSlots(r).find(s=>peopleFor(r,s).includes(n))||null;
const canDecide=(n,r)=>!!mySlot(n,r);
function whoHas(r){const T="the security team";
 return openSlots(r).map(s=>{if(s==="security")return T;const a=peopleFor(r,s).filter(n=>s==="it"||(S.tools[r.tool]||[]).includes(n));return list([...a,...(s==="either"||!a.length||(s==="admin"&&late(r))?[T]:[])]);}).join(openSlots(r).length>1?", and also ":"");}
const everyoneFor=r=>[...new Set(slotsOf(r).flatMap(s=>peopleFor(r,s)))];

/* ---------- 7. Finding keys that already do the job ---------- */
const SAY={ticket:"support",tickets:"support",repo:"repository",github:"repository",git:"repository",customer:"customers crm",client:"customers crm",invoice:"billing",money:"billing",payments:"payment",employee:"people hr",staff:"people hr",message:"slack",messages:"slack",alert:"alerts",email:"marketing",database:"warehouse",data:"warehouse",sales:"crm"};
function searchKeys(q,n,f={}){
 const words=q.toLowerCase().split(/[^a-z0-9-]+/).filter(Boolean),hit=(hay,w)=>(w==="repo"||w==="git"?false:(" "+hay.replace(/[-#]/g," ")).includes(" "+w.replace(/-/g," ")))||(SAY[w]||"").split(" ").some(x=>x&&hay.includes(x));
 let hidden=0;const out=[];
 for(const k of S.keys){if(!["active","unlisted","paused"].includes(k.state))continue;
  const top=(k.name+" "+k.tool+" "+k.id).toLowerCase(),hay=(top+" "+k.does+" "+k.words+" "+(k.why==="Unknown"?"":k.why)+" "+k.owner).toLowerCase();
  if(!words.every(w=>hit(hay,w)))continue;if(f.tool&&k.tool!==f.tool)continue;if(f.owner&&(k.os==="Confirmed")!==(f.owner==="yes"))continue;
  if(!canSee(n,k)&&(riskOf(k)==="High"||k.state==="unlisted")){hidden++;continue;}
  out.push([words.reduce((a,w)=>a+(hit(top,w)?3:2),0)+(k.os==="Confirmed"?.5:0),k]);}
 return{hidden,keys:out.sort((a,b)=>b[0]-a[0]).map(x=>x[1])};
}
const matchKeys=(tool,opt)=>S.keys.filter(k=>k.tool===tool&&k.opt===opt&&k.state==="active"&&k.os==="Confirmed"&&!k.temp).slice(0,2);
const matchReqs=(tool,opt)=>S.reqs.filter(r=>r.tool===tool&&r.opt===opt&&["waiting","question","offer","share"].includes(r.status));

/* ---------- 8. Actions ---------- */
function note(to,text,go){if(!active(to))return;S.notes.push({id:(S.notes.at(-1)?.id||0)+1,to,text,go,t:now(),read:false});}
const noteAll=(tos,text,go)=>[...new Set(tos)].forEach(n=>note(n,text,go));
function did(x,who,text){x.hist.push({t:now(),who,text});x.rev=(x.rev||0)+1;S.log.push({t:now(),who,text:`${x.name||x.id}: ${text}`,id:x.id});if(S.log.length>60)S.log.shift();}
/* Two people can press a button at the same moment. Read the latest copy first, and only act if nothing changed since the page was drawn. */
function change(find,seen,fn){load();const x=find();if(!x||(seen!=null&&x.rev!==seen))return{conflict:x};const r=fn(x);save();return{done:x,r};}
const nextId=(p,arr)=>p+String(Math.max(...arr.filter(x=>x.id.startsWith(p)).map(x=>+x.id.slice(2)))+1).padStart(p==="K-"?3:2,"0");

function sendRequest(by,f){
 load();
 const own=S.reqs.find(r=>r.by===by&&r.tool===f.tool&&f.tool!==OTHER&&r.opt===f.opt&&["waiting","question","offer","share"].includes(r.status)&&r.why===f.why);
 if(own)return own; /* the same person pressing Send twice makes one request, not two */
 const a=f.tool===OTHER?null:optOf(f.tool,f.opt),risk=a?riskOf(a):"None";
 const r={id:nextId("R-",S.reqs),by,owner:f.owner||by,tool:f.tool,opt:f.opt,why:f.why.trim(),wide:(f.wide||"").trim(),prod:f.prod,days:+f.days||LIMIT[risk]||90,urgent:!!f.urgent&&risk!=="Low"&&risk!=="None",inc:f.inc||"",
  kind:f.kind||"new",ref:f.ref||"",dup:f.dup||null,otherName:(f.otherName||"").trim(),otherWhat:(f.otherWhat||"").trim(),risk,status:"waiting",oks:[],followers:[],rev:1,mins:null,sent:now(),opened:f.opened||now(),hist:[],name:""};
 S.reqs.push(r);did(r,by,r.kind==="renew"?"Asked to renew the key.":r.kind==="register"?"Sent the key for approval.":"Sent the request.");
 if(r.dup?.kind==="share"){r.status="share";const k=keyOf(r.dup.key);did(r,"The rules",`${k.name} already does this. Asked its owner, ${k.owner}, to share it.`);note(k.owner,`${by} asks to use your key ${k.name}. Can it cover this?`,"request/"+r.id);}
 else if(!slotsOf(r).length){did(r,"The rules","Low risk, so approved automatically.");r.auto=true;if(r.dup?.kind==="different")note(keyOf(r.dup.key)?.owner,`${by} got a new key like ${keyOf(r.dup.key)?.name}, for a different job: "${r.dup.why}"`,"request/"+r.id);deliver(r);}
 else{did(r,"The rules",`${risk==="None"?"The tool isn't on the list":risk+" risk"+(r.urgent?", urgent":"")}. Sent to ${whoHas(r)}.`);noteAll(everyoneFor(r),`${r.urgent?"Urgent: ":""}${by} ${asks(r)}${r.tool===OTHER?"":" ("+r.tool+")"}.`,"decide/"+r.id);}
 save();return r;
}
function endFor(r){return r.urgent?nextDayEnd(now()):now()+r.days*DAY;}
function deliver(r){
 const a=accOf(r);let k;
 if(r.kind==="renew"){k=keyOf(r.ref);k.end=now()+r.days*DAY;did(k,r.oks.map(x=>x.by).join(" and ")||r.by,`Renewed. ${dateTxt(k)}`);}
 else if(r.kind==="register"){k=keyOf(r.ref);Object.assign(k,{state:"active",os:"Confirmed",owner:r.owner,why:r.why,prod:r.prod,end:now()+r.days*DAY,dep:r.prod==="Yes"?r.why:r.prod==="No"?"Nothing known":"Unknown"});did(k,r.oks.map(x=>x.by).join(" and ")||r.by,"Added to the register.");}
 else{k={id:nextId("K-",S.keys),name:(r.by.split(" ")[0]+"-"+(r.scope||a.label)).toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,30).replace(/-$/,""),tool:r.tool,does:a.label+(r.scope?": "+r.scope:""),p:a.p,s:a.s,d:a.d,creator:r.by,team:teamName(r.owner),owner:r.owner,os:"Confirmed",why:r.why,created:now(),used:null,prod:r.prod,dep:r.prod==="Yes"?r.why:r.prod==="No"?"Nothing known":"Unknown",end:endFor(r),opt:r.opt,cust:r.cust,words:r.why+" "+a.label,state:"active",temp:r.urgent,rev:1,hist:[]};S.keys.push(k);did(k,"The rules",`Created from request ${r.id}. Owner: ${k.owner}.`);}
 r.keyId=k.id;r.status="approved";r.done=now();r.mins=r.mins??Math.max(1,Math.round((now()-(r.auto?r.opened:r.sent))/MIN));
 did(r,"The rules",`Key delivered to ${r.owner}. ${dateTxt(k)}`);
 note(r.by,`Your key for ${r.tool} is ready.`,"request/"+r.id);r.followers.forEach(n=>note(n,`The request you followed (${r.id}) was approved. Ask ${r.owner} to share the key.`,"key/"+k.id));
 if(r.urgent)noteAll([...adminsOf(r.tool),...SECURITY()],`${k.name} is a temporary key. Review it before ${when(k.end)}.`,"key/"+k.id);
}
function approve(r,n){const slot=mySlot(n,r);if(!slot)return;r.oks.push({slot,by:n,t:now()});did(r,n,"Approved.");
 if(openSlots(r).length){note(r.by,`${n} approved your request. Now waiting for ${whoHas(r)}.`,"request/"+r.id);}else{r.decided=r.oks.map(x=>x.by).join(" and ");deliver(r);}}
function decline(r,n,why,next){Object.assign(r,{status:"declined",no:{why,next,by:n},done:now(),decided:n,mins:Math.max(1,Math.round((now()-r.sent)/MIN))});did(r,n,`Declined. ${why}`);noteAll([r.by,...r.followers],`${n} declined ${r.by===n?"the":"your"} request ${r.id}. ${next}`,"request/"+r.id);}
function offer(r,n,x){r.status="offer";r.offer={...x,by:n};did(r,n,`Offered narrower access instead: ${optOf(r.tool,x.opt).label.toLowerCase()}.`);note(r.by,`${n} offers narrower access. It's already approved, so you only need to accept.`,"request/"+r.id);}
function acceptOffer(r){Object.assign(r,{opt:r.offer.opt,scope:r.offer.scope,days:+r.offer.days,asked:r.opt,askedRisk:r.risk,narrow:true});r.risk=riskOf(accOf(r));r.decided=r.offer.by;did(r,r.by,"Accepted the narrower access.");deliver(r);note(r.offer.by,`${r.by} accepted your offer.`,"request/"+r.id);}
function refuseOffer(r,why){r.status="waiting";r.refused=why;r.oks=[];r.sent=now();did(r,r.by,`Turned down the offer: ${why}`);noteAll(everyoneFor(r),`${r.by} turned down the narrower access and explained why.`,"decide/"+r.id);}
function ask(r,n,text){r.status="question";r.q={by:n,text,t:now()};did(r,n,`Asked: ${text}`);note(r.by,`${n} has a question about ${r.id}.`,"request/"+r.id);}
function answer(r,text){r.status="waiting";const pause=now()-r.q.t;r.sent+=pause;r.q.answer=text;did(r,r.by,`Answered: ${text}`);note(r.q.by,`${r.by} answered your question.`,"decide/"+r.id);}
function shareReply(r,n,yes){const k=keyOf(r.dup.key);if(yes){Object.assign(r,{status:"shared",done:now(),mins:Math.max(1,Math.round((now()-r.sent)/MIN)),keyId:k.id});did(r,n,`Agreed to share ${k.name}. No new key was needed.`);did(k,n,`Now also used by ${r.by}.`);note(r.by,`${n} agreed to share ${k.name}. You don't need a new key.`,"request/"+r.id);}
 else{r.dup={...r.dup,kind:"cleared"};r.status="waiting";did(r,n,`Said ${k.name} can't cover this.`);if(!slotsOf(r).length){r.decided=n;deliver(r);}else noteAll(everyoneFor(r),`${r.by} ${asks(r)}.`,"decide/"+r.id);}}
function insist(r,why){r.dup={...r.dup,kind:"same",why};r.status="waiting";r.sent=now();did(r,r.by,`Still wants a separate key: ${why}`);noteAll(everyoneFor(r),`${r.by} wants a second key for the same job. ${why}`,"decide/"+r.id);}
function withdraw(r,n){r.status="withdrawn";r.done=now();did(r,n,"Withdrew the request.");noteAll(everyoneFor(r),`${r.by} withdrew ${r.id}. Nothing to do.`,"request/"+r.id);}
function remind(r){r.reminded=true;did(r,r.by,"Sent a reminder.");r.rev--;/* doesn't change what the approver is reading */noteAll(everyoneFor(r),`Reminder: ${r.by} is waiting for an answer.`,"decide/"+r.id);}
function follow(r,n){if(!r.followers.includes(n))r.followers.push(n);did(r,n,"Is following this request instead of sending the same one.");r.rev--;note(r.by,`${n} needs the same key and is following your request.`,"request/"+r.id);}
function setTool(r,n,name,adm,p,d){S.tools[name]=[adm];r.tool=name;r.cust={label:r.otherWhat,p,s:p==="Admin"?W:R,d,can:[r.otherWhat],narrow:""};r.risk=riskOf(r.cust);r.days=Math.min(r.days,LIMIT[r.risk]);did(r,n,`Added ${name} to the list, with ${adm} as its tool admin.`);if(!slotsOf(r).length){r.auto=true;deliver(r);}else{did(r,"The rules",`${r.risk} risk. Sent to ${whoHas(r)}.`);noteAll(everyoneFor(r),`${r.by} asks for a key for ${name}. You are now its tool admin.`,"decide/"+r.id);}}

/* Keys: renewing, handing over and turning off */
const isSafe=k=>stopsAlone(riskOf(k),k.prod);
const dateTxt=k=>isSafe(k)?`It ends ${fmtD(k.end)}.`:`Review it by ${fmtD(k.end)}. ${STAYS}`;
function nameOwner(k,n,owner,why,prod){k.owner=owner;k.os="Confirmed";k.team=teamName(owner);if(why)k.why=why;if(prod){k.prod=prod;k.dep=prod==="Yes"?k.dep==="Unknown"||k.dep==="Nothing known"?why:k.dep:prod==="No"?"Nothing known":k.dep;}k.end=k.end||now()+LIMIT[riskOf(k)]*DAY;did(k,n,`Named ${owner} as the owner. ${dateTxt(k)}`);if(owner!==n)note(owner,`${n} made you the owner of ${k.name}.`,"key/"+k.id);}
function renew(k,n){k.end=now()+LIMIT[riskOf(k)]*DAY;did(k,n,`Renewed. ${dateTxt(k)}`);}
function pause(k,n,why){k.state="paused";k.asked=null;k.gone=now()+30*DAY;did(k,n,`Turned off.${why?" "+why:""} It can be restored until ${fmtD(k.gone)}, then it's deleted.`);noteAll([k.owner,...adminsOf(k.tool)].filter(x=>x&&x!==n),`${n} turned off ${k.name}. It can be restored until ${fmtD(k.gone)}.`,"key/"+k.id);}
/* After 30 days off, the key itself is deleted. Its record stays, so people can still see who had it and why */
function remove(k){k.state="deleted";did(k,"The rules","Deleted, because nobody restored it in 30 days. The record stays.");k.hist.at(-1).t=k.gone;}
function restore(k,n){k.state=k.os==="Unlisted"?"unlisted":"active";k.gone=null;did(k,n,"Restored. It works again.");noteAll([k.owner,...adminsOf(k.tool)].filter(x=>x&&x!==n),`${n} restored ${k.name}.`,"key/"+k.id);}
function askOff(k,n,why){k.asked={by:n,why};did(k,n,`Asked for it to be turned off. ${why}`);noteAll(adminsOf(k.tool),`${n} asks you to turn off ${k.name}. ${k.prod==="No"?"":"Something may depend on it."}`,"key/"+k.id);}
function keepKey(k,n){k.asked=null;k.temp=false;k.checked=now();k.end=now()+LIMIT[riskOf(k)]*DAY;did(k,n,`Reviewed and kept as a normal key. ${dateTxt(k)}`);if(k.owner)note(k.owner,`${n} reviewed ${k.name} and kept it. ${dateTxt(k)}`,"key/"+k.id);}
function leak(k,n,where){k.leak={t:now(),by:n,where,stage:"open"};did(k,n,`Reported it as leaked. Seen in: ${where}.`);noteAll([...SECURITY(),...adminsOf(k.tool),k.owner||mgrFor(k.team)].filter(Boolean),`Leaked key: ${k.name} (${k.tool}). Decide whether to stop it now.`,"key/"+k.id);}
function replaceKey(k,n){const c={...k,id:nextId("K-",S.keys),name:k.name+"-new",creator:n,created:now(),used:now(),leak:null,rev:1,hist:[],owner:k.owner||n,os:"Confirmed",end:now()+LIMIT[riskOf(k)]*DAY};S.keys.push(c);did(c,n,`Replaces ${k.name}, which leaked.`);k.leak.stage="replaced";k.leak.next=c.id;did(k,n,`Replacement ${c.id} is working. The leaked key can be stopped now.`);return c;}
function stopLeaked(k,n){k.state="stopped";k.leak.stage="stopped";k.leak.off=now();did(k,n,"Stopped for good. It can't be restored.");noteAll([...SECURITY(),k.owner||mgrFor(k.team)].filter(x=>x&&x!==n),`${n} stopped the leaked key ${k.name}.`,"key/"+k.id);}

/* People: joining, leaving and approval rights */
function addPerson(n,x){const p={name:x.name.trim(),job:x.job.trim(),team:x.team,mgr:mgrFor(x.team),left:false,role:"",away:false};S.people.push(p);did({id:p.name,hist:[]},n,"Added as a new person.");return p;}
function giveRights(n,who,tool){S.tools[tool].push(who);did({id:tool,hist:[]},n,`${who} can now approve requests.`);note(who,`You can now approve requests for ${tool}.`,"approvals");noteAll(SECURITY().filter(x=>x!==n),`${n} gave ${who} approval rights for ${tool}.`,"people");}
function takeRights(n,who,tool){S.tools[tool]=S.tools[tool].filter(x=>x!==who);did({id:tool,hist:[]},n,`${who} can no longer approve requests.`);note(who,`You no longer approve requests for ${tool}.`,"notices");noteAll(SECURITY().filter(x=>x!==n),`${n} removed ${who}'s approval rights for ${tool}.`,"people");}
function leaving(n,who){
 const p=person(who),keys=S.keys.filter(k=>k.owner===who&&["active","paused"].includes(k.state)),tools=toolsOf(who),open=S.reqs.filter(r=>r.by===who&&["waiting","question","offer","share"].includes(r.status)),boss=active(p.mgr)?p.mgr:"Elena Park";
 p.left=true;keys.forEach(k=>{k.os="Left";k.was=who;k.owner="";k.team=p.team;did(k,"The rules",`${who} left. ${boss} must name a new owner by ${fmtD(now()+7*DAY)}.`);});
 open.forEach(r=>{r.status="withdrawn";r.done=now();did(r,"The rules",`Closed because ${who} left.`);});
 tools.forEach(t=>{S.tools[t]=S.tools[t].filter(x=>x!==who);if(!adminsOf(t).length)noteAll([...withRole("IT"),...SECURITY()],`${t} has nobody to approve requests. Security covers it until you name someone.`,"people");});
 if(keys.length)note(boss,`${who} is leaving. Name a new owner for ${keys.length} key${keys.length>1?"s":""} by ${fmtD(now()+7*DAY)}.`,"turnoff");
 did({id:who,hist:[]},n,"Marked as leaving Kestrel.");return{keys:keys.length,tools:tools.length,open:open.length,boss};
}

/* ---------- 9. What needs attention ---------- */
/* Why a key is on the turn-off list, most serious first */
function reasons(k){const x=[];
 if(k.state==="stopped"||k.state==="deleted")return x;
 if(k.leak&&k.leak.stage!=="stopped")x.push(["leak","Leaked"]);
 if(k.state==="unlisted")x.push(["unlisted","Not in the register"]);
 if(k.state==="paused"){x.push(["paused",`Off. Can be restored until ${fmtD(k.gone)}`]);return x;}
 if(k.asked)x.push(["asked",`${k.asked.by} asked to turn it off`]);
 if(k.temp)x.push(["temp",`Temporary. Review by ${when(k.end)}`]);
 if(k.state==="active"&&k.os!=="Confirmed")x.push(["owner","No confirmed owner"]);
 if(k.end&&!k.temp&&daysTo(k.end)<=30)x.push(["end",`${isSafe(k)?"Ends":"Review due"} in ${daysTo(k.end)} days`]);
 if(unusedDays(k)>=90&&!(k.checked>k.used))x.push(["unused",`Unused for ${unusedDays(k)} days`]);
 return x;}
const REASONS={leak:"Leaked",unlisted:"Not in the register",asked:"Asked to turn off",temp:"Temporary",owner:"No confirmed owner",end:"Ends or needs review soon",unused:"Unused 90+ days",paused:"Turned off"};
const overdueReg=k=>k.state==="unlisted"&&(!active(k.creator)||now()>k.found+7*DAY);
/* Whose move is it? */
function mover(k){const c=reasons(k)[0]?.[0],adm=adminsOf(k.tool).filter(n=>n!==k.creator||k.state!=="unlisted"),a=adm.length?adm:SECURITY();
 if(!c||c==="paused")return[];if(c==="leak")return[...new Set([...SECURITY(),...adminsOf(k.tool)])];if(c==="unlisted")return overdueReg(k)?a:[k.creator];if(c==="asked"||c==="temp")return a;if(c==="owner")return[mgrFor(k.team)];return[k.owner];}
/* Everyone who can turn this key off. The owner and their manager only can if nothing depends on it */
const stoppers=k=>[...new Set([...adminsOf(k.tool),...(isSafe(k)&&k.state!=="unlisted"?[k.owner,mgrFor(k.team)].filter(active):[]),"the security team"])];
/* What this person can do with this key */
function keyActs(n,k){const x=[],own=k.owner===n,adm=adminsOf(k.tool).includes(n),sec=is(n,"Security"),mg=isMgr(n)&&teamName(n)===k.team,c=reasons(k).map(r=>r[0]);
 if(["stopped","deleted"].includes(k.state))return x;
 if(k.leak&&k.leak.stage!=="stopped"){if(adm||sec){if(k.leak.stage==="open"&&k.prod!=="No")x.push("replace");x.push("stopnow");}return x;}
 if(k.state==="paused"){if(own||adm||sec||mg)x.push("restore");return x;}
 if(k.state==="unlisted"){if(k.creator===n&&!overdueReg(k))x.push("register");if((adm&&k.creator!==n)||sec){if(overdueReg(k))x.push("name");x.push("pause");}x.push("leak");return x;}
 if(k.os!=="Confirmed"&&mg)x.push("name");if((k.temp||k.asked)&&(adm||sec)&&!own)x.push("keep");
 if(own&&!k.temp&&(c.includes("end")||c.includes("unused")))x.push("renew");if(own||(mg&&k.os==="Confirmed"))x.push("transfer");
 if(adm||sec||((own||mg)&&isSafe(k)))x.push("pause");else if((own||mg)&&!k.asked)x.push("askoff");
 x.push("leak");return x;}
/* The list on each person's Home page. Worked out fresh every time, so it can't show something already done */
function tasks(n){const x=[],p=(tone,text,sub,go,btn)=>x.push({tone,text,sub,go,btn});
 S.keys.filter(k=>k.leak&&k.leak.stage!=="stopped"&&mover(k).includes(n)).forEach(k=>p("bad",`Leaked key: ${k.name}`,`${k.tool}. Decide whether to stop it now`,"key/"+k.id,"Open"));
 S.reqs.filter(r=>canDecide(n,r)).sort((a,b)=>b.urgent-a.urgent||dueOf(a)-dueOf(b)).forEach(r=>p(r.urgent||late(r)?"bad":"warn",`${r.urgent?"Urgent: ":""}${r.by} ${asks(r)}`,`${r.tool===OTHER?"Tool not on the list":r.tool}. ${late(r)?"Was due":"Answer by"} ${when(dueOf(r))}`,"decide/"+r.id,"Decide"));
 S.reqs.filter(r=>r.status==="share"&&keyOf(r.dup.key).owner===n).forEach(r=>p("warn",`${r.by} asks to use your key ${keyOf(r.dup.key).name}`,r.why,"request/"+r.id,"Answer"));
 S.reqs.filter(r=>r.by===n&&r.status==="offer").forEach(r=>p("warn",`${r.offer.by} offers you narrower access`,`${r.tool}. Already approved, so you only need to accept`,"request/"+r.id,"See offer"));
 S.reqs.filter(r=>r.by===n&&r.status==="question").forEach(r=>p("warn",`${r.q.by} has a question`,r.q.text,"request/"+r.id,"Answer"));
 const mine=S.keys.filter(k=>!k.leak&&mover(k).includes(n)),none=mine.filter(k=>reasons(k)[0][0]==="owner");
 mine.filter(k=>!none.includes(k)).forEach(k=>{const c=reasons(k)[0];p("warn",`${k.name}: ${c[1].charAt(0).toLowerCase()+c[1].slice(1)}`,{unlisted:overdueReg(k)?"Nobody registered it in time. Decide what happens":`Register it by ${fmtD(k.found+7*DAY)}. It takes a minute`,asked:k.asked?.why||"",temp:"Keep it as a normal key, or turn it off. It works until you decide",end:"Renew it or turn it off",unused:"Do you still need it?"}[c[0]]||"","key/"+k.id,c[0]==="unlisted"&&!overdueReg(k)?"Register":"Review");});
 if(none.length)p("warn",`${none.length} key${none.length>1?"s":""} in your team ${none.length>1?"have":"has"} no confirmed owner`,none.slice(0,3).map(k=>k.name).join(", ")+(none.length>3?" and more":""),"turnoff","Name owners");
 if(is(n,"IT"))Object.keys(S.tools).filter(t=>!adminsOf(t).length).forEach(t=>p("bad",`${t} has nobody to approve requests`,"Security covers it until you name someone","people","Name someone"));
 return x;}
const median=a=>{a=a.filter(x=>x!=null).sort((x,y)=>x-y);const m=a.length>>1;return a.length?a.length%2?a[m]:(a[m-1]+a[m])/2:null;};
function stats(){const q=S.reqs,done=q.filter(r=>r.mins!=null),un=S.keys.filter(k=>k.state==="unlisted").length,wk=S.weekly.at(-1),reg=S.keys.filter(k=>k.state==="active");
 return{total:q.length,auto:median(q.filter(r=>r.auto).map(r=>r.mins)),med:median(done.filter(r=>(r.askedRisk||r.risk)==="Medium"&&!r.urgent).map(r=>r.mins)),high:median(done.filter(r=>(r.askedRisk||r.risk)==="High").map(r=>r.mins)),urgent:median(done.filter(r=>r.urgent).map(r=>r.mins)),
  waiting:q.filter(r=>r.status==="waiting"),autoN:q.filter(r=>r.auto).length,shared:q.filter(r=>r.status==="shared").length,un,unShare:un/wk.found,prev:S.weekly.at(-2),owned:reg.filter(k=>k.os==="Confirmed").length,reg:reg.length};}
