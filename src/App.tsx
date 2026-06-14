// @ts-nocheck
import { useState, useRef, useMemo, useCallback, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";

// ─── PERSIST HOOK ─────────────────────────────────────────────────────────────
function usePersist(key, def) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : def; } catch { return def; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal];
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const CURRENCIES = [
  {code:"USD",symbol:"$",name:"US Dollar"},{code:"EUR",symbol:"€",name:"Euro"},
  {code:"GBP",symbol:"£",name:"British Pound"},{code:"JPY",symbol:"¥",name:"Japanese Yen"},
  {code:"NGN",symbol:"₦",name:"Nigerian Naira"},{code:"GHS",symbol:"₵",name:"Ghanaian Cedi"},
  {code:"KES",symbol:"KSh",name:"Kenyan Shilling"},{code:"ZAR",symbol:"R",name:"South African Rand"},
  {code:"INR",symbol:"₹",name:"Indian Rupee"},{code:"AED",symbol:"د.إ",name:"UAE Dirham"},
  {code:"BRL",symbol:"R$",name:"Brazilian Real"},{code:"SGD",symbol:"S$",name:"Singapore Dollar"},
  {code:"CAD",symbol:"CA$",name:"Canadian Dollar"},{code:"AUD",symbol:"A$",name:"Australian Dollar"},
  {code:"CNY",symbol:"¥",name:"Chinese Yuan"},{code:"MXN",symbol:"MX$",name:"Mexican Peso"},
];
const CATS = [
  {id:"food",label:"Food & Drink",icon:"🍜",color:"#F87171"},
  {id:"transport",label:"Transport",icon:"🚇",color:"#FBBF24"},
  {id:"housing",label:"Housing",icon:"🏠",color:"#6C9EFF"},
  {id:"health",label:"Health",icon:"💊",color:"#34D399"},
  {id:"entertain",label:"Entertainment",icon:"🎮",color:"#A78BFA"},
  {id:"shopping",label:"Shopping",icon:"🛍️",color:"#F472B6"},
  {id:"education",label:"Education",icon:"📚",color:"#38BDF8"},
  {id:"savings",label:"Savings",icon:"💰",color:"#4ADE80"},
  {id:"other",label:"Other",icon:"📌",color:"#94A3B8"},
];
const PMS = [
  {id:"cash",label:"Cash",icon:"💵"},{id:"debit",label:"Debit Card",icon:"💳"},
  {id:"credit",label:"Credit Card",icon:"🪪"},{id:"mobile",label:"Mobile Pay",icon:"📱"},
  {id:"bank",label:"Bank Transfer",icon:"🏦"},{id:"crypto",label:"Crypto",icon:"₿"},
];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// ─── ALL 11 THEMES ────────────────────────────────────────────────────────────
const THEMES = {
  // ── Original 5 ──
  midnight:   { name:"Midnight Glass", emoji:"🌌", bg:"#08080f", glass:"rgba(255,255,255,0.08)", border:"rgba(255,255,255,0.12)", text:"#F0F4FF", sub:"rgba(240,244,255,0.48)", accent:"#6C9EFF", green:"#34D399", red:"#F87171", amber:"#FBBF24", purple:"#A78BFA", shadow:"rgba(0,0,0,0.55)", grad:"radial-gradient(ellipse at 20% 10%,#1a1240 0%,#08080f 60%),radial-gradient(ellipse at 80% 90%,#0d2040 0%,transparent 60%)", b1:"rgba(108,158,255,0.12)", b2:"rgba(167,139,250,0.10)" },
  aurora:     { name:"Aurora Borealis", emoji:"🌿", bg:"#060f0a", glass:"rgba(52,211,153,0.07)", border:"rgba(52,211,153,0.16)", text:"#e8fff4", sub:"rgba(232,255,244,0.48)", accent:"#34D399", green:"#6ee7b7", red:"#f87171", amber:"#fbbf24", purple:"#818cf8", shadow:"rgba(0,0,0,0.50)", grad:"radial-gradient(ellipse at 30% 20%,#0d2b1a 0%,#060f0a 65%),radial-gradient(ellipse at 70% 80%,#102b1a 0%,transparent 60%)", b1:"rgba(52,211,153,0.13)", b2:"rgba(16,185,129,0.08)" },
  sunset:     { name:"Sunset Warm", emoji:"🌅", bg:"#0f0804", glass:"rgba(251,146,60,0.07)", border:"rgba(251,146,60,0.16)", text:"#fff8f0", sub:"rgba(255,248,240,0.48)", accent:"#fb923c", green:"#4ade80", red:"#f87171", amber:"#fbbf24", purple:"#c084fc", shadow:"rgba(0,0,0,0.50)", grad:"radial-gradient(ellipse at 20% 10%,#2d1000 0%,#0f0804 60%),radial-gradient(ellipse at 80% 90%,#1f0d00 0%,transparent 60%)", b1:"rgba(251,146,60,0.13)", b2:"rgba(251,191,36,0.08)" },
  ocean:      { name:"Deep Ocean", emoji:"🌊", bg:"#020c1b", glass:"rgba(56,189,248,0.07)", border:"rgba(56,189,248,0.15)", text:"#e0f2fe", sub:"rgba(224,242,254,0.48)", accent:"#38bdf8", green:"#34d399", red:"#f87171", amber:"#fbbf24", purple:"#818cf8", shadow:"rgba(0,0,0,0.60)", grad:"radial-gradient(ellipse at 20% 10%,#0c2040 0%,#020c1b 60%),radial-gradient(ellipse at 80% 90%,#05192b 0%,transparent 60%)", b1:"rgba(56,189,248,0.10)", b2:"rgba(6,182,212,0.08)" },
  sakura:     { name:"Sakura Light", emoji:"🌸", bg:"#fdf2f8", glass:"rgba(255,255,255,0.75)", border:"rgba(236,72,153,0.15)", text:"#1a0a12", sub:"rgba(26,10,18,0.48)", accent:"#ec4899", green:"#059669", red:"#dc2626", amber:"#d97706", purple:"#7c3aed", shadow:"rgba(236,72,153,0.10)", grad:"linear-gradient(135deg,#fdf2f8 0%,#fce7f3 50%,#fdf4ff 100%)", b1:"rgba(236,72,153,0.06)", b2:"rgba(167,139,250,0.06)" },
  // ── New 6 ──
  alpineGreen:{ name:"Alpine Green", emoji:"🏔️", bg:"#071a0d", glass:"rgba(74,222,128,0.07)", border:"rgba(74,222,128,0.18)", text:"#ecfdf5", sub:"rgba(236,253,245,0.48)", accent:"#4ade80", green:"#86efac", red:"#fca5a5", amber:"#fde68a", purple:"#c4b5fd", shadow:"rgba(0,0,0,0.55)", grad:"radial-gradient(ellipse at 25% 15%,#0a3320 0%,#071a0d 55%),radial-gradient(ellipse at 75% 85%,#052e16 0%,transparent 60%)", b1:"rgba(74,222,128,0.14)", b2:"rgba(16,185,129,0.09)" },
  sierraBlue: { name:"Sierra Blue", emoji:"🗻", bg:"#030d1a", glass:"rgba(96,165,250,0.07)", border:"rgba(96,165,250,0.18)", text:"#eff6ff", sub:"rgba(239,246,255,0.48)", accent:"#60a5fa", green:"#34d399", red:"#f87171", amber:"#fbbf24", purple:"#a78bfa", shadow:"rgba(0,0,0,0.60)", grad:"radial-gradient(ellipse at 20% 10%,#0c1f3a 0%,#030d1a 55%),radial-gradient(ellipse at 80% 90%,#071428 0%,transparent 60%)", b1:"rgba(96,165,250,0.13)", b2:"rgba(59,130,246,0.08)" },
  darkCherry: { name:"Dark Cherry", emoji:"🍒", bg:"#0f0308", glass:"rgba(244,63,94,0.07)", border:"rgba(244,63,94,0.18)", text:"#fff1f2", sub:"rgba(255,241,242,0.48)", accent:"#f43f5e", green:"#34d399", red:"#fb7185", amber:"#fbbf24", purple:"#e879f9", shadow:"rgba(0,0,0,0.60)", grad:"radial-gradient(ellipse at 25% 15%,#2d0315 0%,#0f0308 55%),radial-gradient(ellipse at 75% 85%,#1f0210 0%,transparent 60%)", b1:"rgba(244,63,94,0.14)", b2:"rgba(236,72,153,0.08)" },
  graphite:   { name:"Graphite", emoji:"⚙️", bg:"#0a0a0a", glass:"rgba(161,161,170,0.07)", border:"rgba(161,161,170,0.16)", text:"#fafafa", sub:"rgba(250,250,250,0.46)", accent:"#a1a1aa", green:"#4ade80", red:"#f87171", amber:"#fbbf24", purple:"#c084fc", shadow:"rgba(0,0,0,0.65)", grad:"radial-gradient(ellipse at 20% 10%,#1c1c1e 0%,#0a0a0a 60%),radial-gradient(ellipse at 80% 90%,#111112 0%,transparent 60%)", b1:"rgba(161,161,170,0.10)", b2:"rgba(113,113,122,0.07)" },
  deepPurple: { name:"Deep Purple", emoji:"🔮", bg:"#080010", glass:"rgba(167,139,250,0.08)", border:"rgba(167,139,250,0.18)", text:"#faf5ff", sub:"rgba(250,245,255,0.48)", accent:"#a78bfa", green:"#34d399", red:"#f87171", amber:"#fbbf24", purple:"#c084fc", shadow:"rgba(0,0,0,0.60)", grad:"radial-gradient(ellipse at 25% 15%,#1e0040 0%,#080010 55%),radial-gradient(ellipse at 75% 85%,#16002e 0%,transparent 60%)", b1:"rgba(167,139,250,0.14)", b2:"rgba(139,92,246,0.09)" },
  brassGold:  { name:"Brass Gold", emoji:"✨", bg:"#0d0800", glass:"rgba(251,191,36,0.07)", border:"rgba(251,191,36,0.18)", text:"#fffbeb", sub:"rgba(255,251,235,0.48)", accent:"#fbbf24", green:"#4ade80", red:"#f87171", amber:"#fde68a", purple:"#c084fc", shadow:"rgba(0,0,0,0.55)", grad:"radial-gradient(ellipse at 20% 10%,#2d1f00 0%,#0d0800 55%),radial-gradient(ellipse at 80% 90%,#1a1200 0%,transparent 60%)", b1:"rgba(251,191,36,0.14)", b2:"rgba(217,119,6,0.08)" },
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const fmtAmt=(n,cur)=>{const c=CURRENCIES.find(x=>x.code===cur)||CURRENCIES[0];return `${c.symbol}${Math.abs(n).toLocaleString("en-US",{minimumFractionDigits:0,maximumFractionDigits:0})}`};
const gc=id=>CATS.find(c=>c.id===id)||CATS[CATS.length-1];
const gp=id=>PMS.find(p=>p.id===id)||PMS[0];

function exportCSV(txns){const hdr=["ID","Type","Amount","Category","Description","Merchant","Date","Payment","Account","Tags","Note"];const rows=txns.map(t=>[t.id,t.type,t.amount,t.category,`"${t.desc}"`,`"${t.merchant||""}"`,t.date,t.payment,`"${t.account||""}"`,`"${t.tags.join(",")}"`,`"${(t.note||"").replace(/"/g,"'")}"`]);const csv=[hdr,...rows].map(r=>r.join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="wallet.csv";a.click();}
function exportExcel(txns){const hdr=["ID","Type","Amount","Category","Description","Merchant","Date","Payment","Account","Tags","Note"];const rows=txns.map(t=>[t.id,t.type,t.amount,gc(t.category).label,t.desc,t.merchant||"",t.date,gp(t.payment).label,t.account||"",t.tags.join("; "),t.note||""]);const tsv=[hdr,...rows].map(r=>r.join("\t")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+tsv],{type:"application/vnd.ms-excel;charset=utf-8"}));a.download="wallet.xls";a.click();}

// ─── SEED DATA ─────────────────────────────────────────────────────────────────
function makeTxns(){
  const t=[];let id=1;const now=new Date();
  for(let m=7;m>=0;m--){
    const d=new Date(now.getFullYear(),now.getMonth()-m,1);
    const yr=d.getFullYear(),mo=String(d.getMonth()+1).padStart(2,"0");
    const inc=700+Math.round(Math.random()*400);
    t.push({id:id++,type:"income",amount:inc,category:"other",desc:"Part-time job",date:`${yr}-${mo}-01`,tags:["income"],note:"",payment:"bank",merchant:"WorkPlace Co",account:"Checking"});
    if(Math.random()>.4)t.push({id:id++,type:"income",amount:100+Math.round(Math.random()*200),category:"other",desc:"Freelance",date:`${yr}-${mo}-07`,tags:["income","freelance"],note:"",payment:"bank",merchant:"Client",account:"Savings"});
    t.push({id:id++,type:"expense",amount:420,category:"housing",desc:"Rent share",date:`${yr}-${mo}-01`,tags:["recurring"],note:"Split 3 ways",payment:"bank",merchant:"Landlord",account:"Checking"});
    t.push({id:id++,type:"expense",amount:40+Math.round(Math.random()*40),category:"food",desc:"Groceries",date:`${yr}-${mo}-03`,tags:[],note:"",payment:"debit",merchant:"Walmart",account:"Checking"});
    t.push({id:id++,type:"expense",amount:12,category:"transport",desc:"Bus pass",date:`${yr}-${mo}-04`,tags:["recurring"],note:"",payment:"mobile",merchant:"City Transit",account:"Checking"});
    t.push({id:id++,type:"expense",amount:30,category:"entertain",desc:"Subscriptions",date:`${yr}-${mo}-05`,tags:["subscription"],note:"Netflix+Spotify",payment:"credit",merchant:"Netflix",account:"Credit Card"});
    t.push({id:id++,type:"expense",amount:20+Math.round(Math.random()*60),category:"education",desc:"Study materials",date:`${yr}-${mo}-10`,tags:["study"],note:"",payment:"credit",merchant:"Amazon",account:"Credit Card"});
    if(Math.random()>.5)t.push({id:id++,type:"expense",amount:30+Math.round(Math.random()*80),category:"shopping",desc:"Clothing",date:`${yr}-${mo}-15`,tags:[],note:"",payment:"credit",merchant:"H&M",account:"Credit Card"});
    t.push({id:id++,type:"expense",amount:15+Math.round(Math.random()*25),category:"health",desc:"Pharmacy",date:`${yr}-${mo}-18`,tags:[],note:"",payment:"debit",merchant:"Pharmacy",account:"Checking"});
    if(Math.random()>.3)t.push({id:id++,type:"expense",amount:20+Math.round(Math.random()*35),category:"food",desc:"Eating out",date:`${yr}-${mo}-22`,tags:[],note:"",payment:"debit",merchant:"Campus Cafe",account:"Checking"});
  }
  return t;
}
const SEED_TXNS=makeTxns();
const SEED_ACCS=[
  {id:"chk",name:"Checking",type:"bank",balance:1240,color:"#6C9EFF",icon:"🏦"},
  {id:"sav",name:"Savings",type:"savings",balance:3800,color:"#34D399",icon:"💰"},
  {id:"cc",name:"Credit Card",type:"credit",balance:-340,color:"#F472B6",icon:"🪪"},
  {id:"cash",name:"Cash Wallet",type:"cash",balance:85,color:"#FBBF24",icon:"💵"},
];
const SEED_ASSETS=[
  {id:"a1",name:"Laptop",value:900,type:"asset",icon:"💻"},
  {id:"a2",name:"iPhone 13 Pro",value:700,type:"asset",icon:"📱"},
  {id:"a3",name:"Student Loan",value:8000,type:"liability",icon:"🎓"},
  {id:"a4",name:"Credit Card Debt",value:340,type:"liability",icon:"🪪"},
];
const SEED_DEBTS=[
  {id:"d1",name:"Student Loan",total:8000,paid:1200,rate:5.5,dueDate:"2028-06-01",icon:"🎓",color:"#6C9EFF"},
  {id:"d2",name:"Credit Card",total:340,paid:0,rate:22.9,dueDate:"2025-07-15",icon:"🪪",color:"#F472B6"},
  {id:"d3",name:"Laptop Finance",total:600,paid:300,rate:0,dueDate:"2025-12-01",icon:"💻",color:"#34D399"},
];
const SEED_BUD={food:400,transport:60,housing:500,health:100,entertain:80,shopping:150,education:200,savings:100,other:50};

// ─── TREND DATA ───────────────────────────────────────────────────────────────
function buildTrend(txns,period){
  const now=new Date(),res=[];
  if(period==="monthly"){for(let i=11;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);const key=`${d.getFullYear()}-${d.getMonth()}`;let inc=0,exp=0;txns.forEach(t=>{const td=new Date(t.date);if(`${td.getFullYear()}-${td.getMonth()}`===key){if(t.type==="income")inc+=t.amount;else exp+=t.amount;}});res.push({label:MONTHS[d.getMonth()],Income:inc,Expense:exp,Savings:Math.max(0,inc-exp)});}}
  else if(period==="quarterly"){for(let i=3;i>=0;i--){const qEnd=new Date(now.getFullYear(),now.getMonth()-i*3,1);const qStart=new Date(qEnd.getFullYear(),qEnd.getMonth()-2,1);let inc=0,exp=0;txns.forEach(t=>{const td=new Date(t.date);if(td>=qStart&&td<=qEnd){if(t.type==="income")inc+=t.amount;else exp+=t.amount;}});res.push({label:`Q${Math.floor(qEnd.getMonth()/3)+1}'${String(qEnd.getFullYear()).slice(2)}`,Income:inc,Expense:exp,Savings:Math.max(0,inc-exp)});}}
  else if(period==="halfyearly"){for(let i=1;i>=0;i--){const end=new Date(now.getFullYear(),now.getMonth()-i*6,1);const start=new Date(end.getFullYear(),end.getMonth()-5,1);let inc=0,exp=0;txns.forEach(t=>{const td=new Date(t.date);if(td>=start&&td<=end){if(t.type==="income")inc+=t.amount;else exp+=t.amount;}});res.push({label:`H${i===1?"1":"2"}'${String(end.getFullYear()).slice(2)}`,Income:inc,Expense:exp,Savings:Math.max(0,inc-exp)});}}
  else{for(let i=2;i>=0;i--){const yr=now.getFullYear()-i;let inc=0,exp=0;txns.forEach(t=>{if(new Date(t.date).getFullYear()===yr){if(t.type==="income")inc+=t.amount;else exp+=t.amount;}});res.push({label:String(yr),Income:inc,Expense:exp,Savings:Math.max(0,inc-exp)});}}
  return res;
}

function makeStory(txns,budgets,currency){
  const fmt=n=>fmtAmt(n,currency),stories=[],now=new Date(),monthly={};
  txns.forEach(t=>{const d=new Date(t.date);const k=`${d.getFullYear()}-${d.getMonth()}`;if(!monthly[k])monthly[k]={income:0,expense:0,month:d.getMonth(),year:d.getFullYear()};if(t.type==="income")monthly[k].income+=t.amount;else monthly[k].expense+=t.amount;});
  const mons=Object.values(monthly).sort((a,b)=>a.year!==b.year?a.year-b.year:a.month-b.month);
  const cur=monthly[`${now.getFullYear()}-${now.getMonth()}`]||{income:0,expense:0};
  const totalBud=Object.values(budgets).reduce((s,v)=>s+v,0);
  if(cur.expense<totalBud*0.85)stories.push({icon:"🏆",color:"#34D399",title:"Under Budget!",body:`Spent only ${fmt(cur.expense)} — ${fmt(totalBud-cur.expense)} under your ${fmt(totalBud)} budget.`});
  let streak=0;for(let i=mons.length-1;i>=0;i--){if(mons[i].expense<totalBud)streak++;else break;}
  if(streak>=2)stories.push({icon:"🔥",color:"#FBBF24",title:`${streak}-Month Budget Streak`,body:`${streak} consecutive months under budget. Real discipline!`});
  if(mons.length>=2){const prev=mons[mons.length-2];const diff=(cur.income-cur.expense)-(prev.income-prev.expense);if(diff>0)stories.push({icon:"📈",color:"#6C9EFF",title:"Saving More",body:`Saved ${fmt(diff)} more than last month!`});else if(diff<0)stories.push({icon:"📉",color:"#F87171",title:"Spending Up",body:`Saved ${fmt(Math.abs(diff))} less than last month.`});if(cur.income>prev.income)stories.push({icon:"💪",color:"#34D399",title:"Income Grew",body:`Income up ${fmt(cur.income-prev.income)} from last month!`});}
  if(cur.income>0){const rate=((cur.income-cur.expense)/cur.income)*100;if(rate>30)stories.push({icon:"🌟",color:"#A78BFA",title:`${Math.round(rate)}% Saving Rate`,body:`Saving ${Math.round(rate)}% of income — above the 20% goal!`});}
  const catSpend={};txns.forEach(t=>{if(t.type==="expense"){const d=new Date(t.date);if(d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth())catSpend[t.category]=(catSpend[t.category]||0)+t.amount;}});
  const topCat=Object.entries(catSpend).sort((a,b)=>b[1]-a[1])[0];
  if(topCat){const cat=gc(topCat[0]);stories.push({icon:cat.icon,color:cat.color,title:`Top Spend: ${cat.label}`,body:`${cat.label} is your biggest expense at ${fmt(topCat[1])} this month.`});}
  if(stories.length<3)stories.push({icon:"🎯",color:"#F472B6",title:"Track Your Net Worth",body:"Add assets & liabilities to see your full financial picture."});
  return stories.slice(0,5);
}

// ─── GLASS CARD ───────────────────────────────────────────────────────────────
const gCard=T=>({background:T.glass,backdropFilter:"blur(24px) saturate(180%)",WebkitBackdropFilter:"blur(24px) saturate(180%)",border:`1px solid ${T.border}`,borderRadius:24,padding:"18px",boxShadow:`0 8px 32px ${T.shadow},inset 0 1px 0 rgba(255,255,255,0.08)`});

// ─── UI ATOMS ─────────────────────────────────────────────────────────────────
function Btn({children,onClick,variant="primary",small,full,style={},T}){
  const p=small?"8px 16px":"12px 22px",fs=small?13:15;
  const v={
    primary:{background:`linear-gradient(135deg,${T.accent}ee,${T.purple}cc)`,color:"#fff",padding:p,borderRadius:14,fontSize:fs,boxShadow:`0 4px 18px ${T.accent}44`},
    ghost:{background:T.glass,color:T.text,padding:p,borderRadius:14,fontSize:fs,border:`1px solid ${T.border}`},
    green:{background:`linear-gradient(135deg,${T.green}ee,#05966988)`,color:"#fff",padding:p,borderRadius:14,fontSize:fs},
    danger:{background:`linear-gradient(135deg,${T.red}cc,#c2410c88)`,color:"#fff",padding:small?"6px 12px":"10px 20px",borderRadius:12,fontSize:small?12:14},
    accent:{background:`linear-gradient(135deg,${T.accent}cc,${T.accent}77)`,color:"#fff",padding:p,borderRadius:14,fontSize:fs},
  };
  return <button style={{border:"none",cursor:"pointer",fontFamily:"inherit",fontWeight:700,letterSpacing:"0.01em",transition:"all 0.18s ease",width:full?"100%":undefined,...v[variant],...style}} onClick={onClick} onMouseEnter={e=>e.currentTarget.style.transform="translateY(-1px) scale(1.02)"} onMouseLeave={e=>e.currentTarget.style.transform=""}>{children}</button>;
}
function Inp({label,value,onChange,type="text",placeholder,icon,T,ml}){
  const s={width:"100%",boxSizing:"border-box",padding:icon?"11px 14px 11px 40px":"11px 14px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:14,color:T.text,fontSize:15,fontFamily:"inherit",outline:"none",transition:"border-color 0.2s",resize:ml?"vertical":"none"};
  return <div style={{display:"flex",flexDirection:"column",gap:5}}>{label&&<label style={{fontSize:11,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.08em"}}>{label}</label>}<div style={{position:"relative"}}>{icon&&<span style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",fontSize:16,pointerEvents:"none",zIndex:1}}>{icon}</span>}{ml?<textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={3} style={s} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/>:<input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={s} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/>}</div></div>;
}
function Sel({label,value,onChange,options,T}){
  return <div style={{display:"flex",flexDirection:"column",gap:5}}>{label&&<label style={{fontSize:11,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.08em"}}>{label}</label>}<select value={value} onChange={e=>onChange(e.target.value)} style={{padding:"11px 14px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:14,color:T.text,fontSize:14,fontFamily:"inherit",outline:"none",cursor:"pointer"}}>{options.map(o=><option key={o.value} value={o.value} style={{background:T.bg||"#111"}}>{o.label}</option>)}</select></div>;
}
function Toggle({value,onChange,T}){
  return <div onClick={()=>onChange(!value)} style={{width:46,height:26,borderRadius:99,background:value?T.accent:T.border,cursor:"pointer",position:"relative",transition:"background 0.25s",flexShrink:0}}><div style={{position:"absolute",top:3,left:value?22:3,width:20,height:20,borderRadius:"50%",background:"#fff",transition:"left 0.25s cubic-bezier(.4,0,.2,1)",boxShadow:"0 2px 6px rgba(0,0,0,0.3)"}}/></div>;
}
function Ring({pct,size=72,T}){
  const r=(size-8)/2,circ=2*Math.PI*r,clr=pct>90?T.red:pct>70?T.amber:T.accent;
  return <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}><circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.border} strokeWidth={6}/><circle cx={size/2} cy={size/2} r={r} fill="none" stroke={clr} strokeWidth={6} strokeDasharray={circ} strokeDashoffset={circ*(1-Math.min(pct/100,1))} strokeLinecap="round" style={{transition:"stroke-dashoffset 0.7s cubic-bezier(.4,0,.2,1)"}}/></svg>;
}
const CTip=({active,payload,label,T,fmt})=>{
  if(!active||!payload?.length)return null;
  return <div style={{background:T.glass,backdropFilter:"blur(20px)",border:`1px solid ${T.border}`,borderRadius:14,padding:"10px 14px",fontSize:13,color:T.text}}>{label&&<div style={{color:T.sub,marginBottom:4,fontWeight:700}}>{label}</div>}{payload.map((p,i)=><div key={i} style={{color:p.color||T.accent}}>{p.name}: <strong>{typeof p.value==="number"?fmt(p.value):p.value}</strong></div>)}</div>;
};

// ─── PIN LOCK ─────────────────────────────────────────────────────────────────
function PinLock({pin,onUnlock,T}){
  const [ent,setEnt]=useState(""),[shake,setShake]=useState(false),[err,setErr]=useState("");
  function press(d){if(ent.length>=4)return;const n=ent+d;setEnt(n);if(n.length===4){if(n===pin)onUnlock();else{setShake(true);setErr("Wrong PIN");setTimeout(()=>{setEnt("");setShake(false);setErr("");},600);}}}
  return <div style={{position:"fixed",inset:0,background:T.bg||"#08080f",zIndex:300,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:28}}><div style={{fontSize:32,fontWeight:900,color:T.text}}>🎓 Student Wallet</div><div style={{fontSize:14,color:T.sub}}>Enter PIN to unlock</div><div style={{display:"flex",gap:16,animation:shake?"shake 0.4s ease":"none"}}>{[0,1,2,3].map(i=><div key={i} style={{width:16,height:16,borderRadius:"50%",background:i<ent.length?T.accent:T.border,transition:"background 0.15s"}}/>)}</div>{err&&<div style={{fontSize:13,color:T.red,fontWeight:700}}>{err}</div>}<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,width:260}}>{[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map((d,i)=><button key={i} onClick={()=>{if(d==="⌫")setEnt(p=>p.slice(0,-1));else if(d!=="")press(String(d));}} style={{height:70,borderRadius:20,border:`1px solid ${T.border}`,background:d===""?"transparent":T.glass,color:T.text,fontSize:22,fontWeight:700,fontFamily:"inherit",cursor:d===""?"default":"pointer",backdropFilter:"blur(20px)",opacity:d===""?0:1}}>{d}</button>)}</div><style>{`@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}`}</style></div>;
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App(){
  // ── Persisted settings ──
  const [themeName,setThemeName] = usePersist("sw_theme","midnight");
  const [currency,setCurrency]   = usePersist("sw_currency","USD");
  const [target,setTarget]       = usePersist("sw_target",1000);
  const [pin,setPin]             = usePersist("sw_pin","1234");
  const [pinEnabled,setPinEnabled] = usePersist("sw_pin_enabled",false);
  // ── Persisted data ──
  const [txns,setTxns]       = usePersist("sw_txns", SEED_TXNS);
  const [budgets,setBudgets] = usePersist("sw_budgets", SEED_BUD);
  const [accounts,setAccounts] = usePersist("sw_accounts", SEED_ACCS);
  const [assets,setAssets]   = usePersist("sw_assets", SEED_ASSETS);
  const [debts,setDebts]     = usePersist("sw_debts", SEED_DEBTS);
  const [dismissed,setDismissed] = usePersist("sw_dismissed",[]);

  const T = THEMES[themeName] || THEMES.midnight;
  const fmt = useCallback(n=>fmtAmt(n,currency),[currency]);

  const [locked,setLocked]   = useState(false);
  const [tab,setTab]         = useState("dashboard");
  const [showAdd,setShowAdd] = useState(false);
  const [showSet,setShowSet] = useState(false);
  const [editId,setEditId]   = useState(null);
  const [searchQ,setSearchQ] = useState("");
  const [fCat,setFCat]       = useState("all");
  const [fType,setFType]     = useState("all");
  const [fTag,setFTag]       = useState("");
  const [tPeriod,setTPeriod] = useState("monthly");
  const [tMetric,setTMetric] = useState("all");
  const nid = useRef(Math.max(...txns.map(t=>t.id||0),0)+1);

  const blankF={type:"expense",amount:"",category:"food",desc:"",date:new Date().toISOString().slice(0,10),tags:"",note:"",payment:"debit",merchant:"",account:"Checking"};
  const [form,setForm]=useState(blankF);
  const sf=k=>v=>setForm(p=>({...p,[k]:v}));

  // ── Computed ──
  const totInc=useMemo(()=>txns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0),[txns]);
  const totExp=useMemo(()=>txns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0),[txns]);
  const bal=totInc-totExp;
  const rem=target-totExp;
  const spPct=target>0?(totExp/target)*100:0;
  const totAss=useMemo(()=>assets.filter(a=>a.type==="asset").reduce((s,a)=>s+a.value,0)+accounts.filter(a=>a.balance>0).reduce((s,a)=>s+a.balance,0),[assets,accounts]);
  const totLia=useMemo(()=>assets.filter(a=>a.type==="liability").reduce((s,a)=>s+a.value,0),[assets]);
  const netW=totAss-totLia;
  const byCat=useMemo(()=>{const m={};txns.filter(t=>t.type==="expense").forEach(t=>{m[t.category]=(m[t.category]||0)+t.amount;});return CATS.map(c=>({...c,value:m[c.id]||0})).filter(c=>c.value>0);},[txns]);
  const trendData=useMemo(()=>buildTrend(txns,tPeriod),[txns,tPeriod]);
  const allTags=useMemo(()=>[...new Set(txns.flatMap(t=>t.tags))]  ,[txns]);
  const story=useMemo(()=>makeStory(txns,budgets,currency),[txns,budgets,currency]);
  const totalBudget=useMemo(()=>Object.values(budgets).reduce((s,v)=>s+v,0),[budgets]);

  const alerts=useMemo(()=>{
    const al=[];
    CATS.forEach(cat=>{
      const spent=txns.filter(t=>t.type==="expense"&&t.category===cat.id).reduce((s,t)=>s+t.amount,0);
      const bud=budgets[cat.id]||0;if(!bud)return;
      const pct=(spent/bud)*100;
      if(pct>=100&&!dismissed.includes(`${cat.id}-100`))al.push({id:`${cat.id}-100`,icon:cat.icon,title:`${cat.label} Over Budget!`,body:`Spent ${fmt(spent)} — ${Math.round(pct-100)}% over ${fmt(bud)} budget.`,color:T.red});
      else if(pct>=80&&pct<100&&!dismissed.includes(`${cat.id}-80`))al.push({id:`${cat.id}-80`,icon:cat.icon,title:`${cat.label} at ${Math.round(pct)}%`,body:`Used ${fmt(spent)} of ${fmt(bud)} budget. ${fmt(bud-spent)} left.`,color:T.amber});
    });
    if(spPct>=90&&!dismissed.includes("tot-90"))al.push({id:"tot-90",icon:"⚠️",title:"Monthly Budget Critical",body:`Used ${Math.round(spPct)}% of monthly budget.`,color:T.red});
    debts.forEach(d=>{const dl=Math.ceil((new Date(d.dueDate)-new Date())/(864e5));if(dl>0&&dl<=14&&!dismissed.includes(`debt-${d.id}`))al.push({id:`debt-${d.id}`,icon:d.icon,title:`${d.name} due in ${dl}d`,body:`Due ${d.dueDate}. Remaining: ${fmt(d.total-d.paid)}`,color:T.amber});});
    return al;
  },[txns,budgets,spPct,debts,dismissed,fmt,T]);

  const filtered=useMemo(()=>txns.filter(t=>{
    const q=searchQ.toLowerCase();
    return(!q||t.desc.toLowerCase().includes(q)||t.merchant?.toLowerCase().includes(q)||t.tags.some(x=>x.toLowerCase().includes(q)))&&(fCat==="all"||t.category===fCat)&&(fType==="all"||t.type===fType)&&(!fTag||t.tags.includes(fTag));
  }).sort((a,b)=>new Date(b.date)-new Date(a.date)),[txns,searchQ,fCat,fType,fTag]);

  function saveTxn(){
    if(!form.amount||!form.desc)return;
    const t={...form,id:editId||nid.current++,amount:parseFloat(form.amount),tags:typeof form.tags==="string"?form.tags.split(",").map(s=>s.trim()).filter(Boolean):form.tags};
    if(editId)setTxns(p=>p.map(x=>x.id===editId?t:x));else setTxns(p=>[...p,t]);
    setForm(blankF);setShowAdd(false);setEditId(null);
  }
  function openEdit(t){setForm({...t,tags:t.tags.join(", ")});setEditId(t.id);setShowAdd(true);}
  function delTxn(id){setTxns(p=>p.filter(t=>t.id!==id));}

  const tabs=[{id:"dashboard",label:"Home",icon:"⬡"},{id:"trends",label:"Trends",icon:"∿"},{id:"transactions",label:"Txns",icon:"⇌"},{id:"budgets",label:"Budget",icon:"◎"},{id:"debts",label:"Debts",icon:"🔗"},{id:"story",label:"Story",icon:"📖"}];

  if(pinEnabled&&locked)return <PinLock pin={pin} onUnlock={()=>setLocked(false)} T={T}/>;

  return (
    <div style={{background:T.grad,minHeight:"100vh",fontFamily:"-apple-system,BlinkMacSystemFont,'SF Pro Display',sans-serif",color:T.text,paddingBottom:100,position:"relative",overflowX:"hidden"}}>
      <div style={{position:"fixed",top:-80,left:-60,width:380,height:380,background:`radial-gradient(circle,${T.b1} 0%,transparent 70%)`,pointerEvents:"none",zIndex:0}}/>
      <div style={{position:"fixed",bottom:-40,right:-40,width:320,height:320,background:`radial-gradient(circle,${T.b2} 0%,transparent 70%)`,pointerEvents:"none",zIndex:0}}/>

      {/* ── HEADER ── */}
      <div style={{...gCard(T),borderRadius:"0 0 28px 28px",padding:"52px 18px 16px",position:"sticky",top:0,zIndex:50,borderTop:"none",borderLeft:"none",borderRight:"none"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:11,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:1}}>
              {THEMES[themeName]?.emoji} Student Wallet
            </div>
            <div style={{fontSize:25,fontWeight:900,letterSpacing:"-0.03em"}}>{bal>=0?"+":""}{fmt(bal)}<span style={{fontSize:12,fontWeight:500,color:T.sub,marginLeft:7}}>balance</span></div>
          </div>
          <div style={{display:"flex",gap:7,alignItems:"center"}}>
            {alerts.length>0&&<div style={{width:8,height:8,borderRadius:"50%",background:T.red,boxShadow:`0 0 8px ${T.red}`}}/>}
            <button onClick={()=>setShowSet(true)} style={{width:36,height:36,borderRadius:12,background:T.glass,border:`1px solid ${T.border}`,fontSize:16,cursor:"pointer",color:T.text}}>⚙️</button>
            <Btn onClick={()=>{setForm(blankF);setEditId(null);setShowAdd(true);}} small T={T}>＋</Btn>
          </div>
        </div>
        <div style={{marginTop:12}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:T.sub,marginBottom:4}}>
            <span>Budget <strong style={{color:T.text}}>{fmt(target)}</strong></span>
            <span style={{color:rem<0?T.red:rem<target*0.2?T.amber:T.green,fontWeight:700}}>{rem>=0?`${fmt(rem)} left`:`${fmt(Math.abs(rem))} over`}</span>
          </div>
          <div style={{height:6,background:T.border,borderRadius:99,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${Math.min(spPct,100)}%`,background:spPct>100?`linear-gradient(90deg,${T.red},${T.red}bb)`:spPct>80?`linear-gradient(90deg,${T.amber},${T.amber}bb)`:`linear-gradient(90deg,${T.accent},${T.green})`,borderRadius:99,transition:"width 0.7s ease"}}/>
          </div>
        </div>
      </div>

      <div style={{padding:"14px 14px 0",position:"relative",zIndex:1}}>

        {/* ── ALERTS ── */}
        {alerts.length>0&&tab==="dashboard"&&(
          <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:12}}>
            {alerts.map(al=>(
              <div key={al.id} style={{background:T.glass,backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)",border:`1px solid ${T.border}`,borderRadius:14,padding:"8px 10px",borderLeft:`2px solid ${al.color}`,display:"flex",gap:8,alignItems:"center"}}>
                <span style={{fontSize:14,flexShrink:0,opacity:0.9}}>{al.icon}</span>
                <div style={{flex:1,minWidth:0}}>
                  <span style={{fontSize:11,fontWeight:700,color:al.color}}>{al.title}</span>
                  <span style={{fontSize:11,color:T.sub,marginLeft:5}}>{al.body}</span>
                </div>
                <button onClick={()=>setDismissed(p=>[...p,al.id])} style={{background:"none",border:"none",color:T.sub,fontSize:13,cursor:"pointer",padding:"0 2px",flexShrink:0,lineHeight:1}}>✕</button>
              </div>
            ))}
          </div>
        )}

        {/* ── DASHBOARD ── */}
        {tab==="dashboard"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
              {[{label:"Income",val:totInc,color:T.green,icon:"↑"},{label:"Spent",val:totExp,color:T.red,icon:"↓"},{label:"Net Worth",val:netW,color:T.accent,icon:"◈"}].map(k=>(
                <div key={k.label} style={{...gCard(T),textAlign:"center",padding:"14px 8px"}}><div style={{fontSize:18,marginBottom:2}}>{k.icon}</div><div style={{fontSize:14,fontWeight:900,color:k.color}}>{fmt(k.val)}</div><div style={{fontSize:10,color:T.sub,marginTop:2}}>{k.label}</div></div>
              ))}
            </div>
            <div style={gCard(T)}>
              <div style={{fontWeight:700,fontSize:14,marginBottom:10}}>Accounts</div>
              <div style={{display:"flex",gap:10,overflowX:"auto",paddingBottom:4}}>
                {accounts.map(a=>(
                  <div key={a.id} style={{flexShrink:0,minWidth:120,background:`${a.color}18`,border:`1px solid ${a.color}33`,borderRadius:18,padding:"12px"}}>
                    <div style={{fontSize:18,marginBottom:5}}>{a.icon}</div>
                    <div style={{fontSize:12,fontWeight:700}}>{a.name}</div>
                    <div style={{fontSize:15,fontWeight:900,color:a.balance<0?T.red:a.color,marginTop:3}}>{a.balance<0?"-":""}{fmt(Math.abs(a.balance))}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{...gCard(T),display:"flex",alignItems:"center",gap:18}}>
              <Ring pct={spPct} size={76} T={T}/>
              <div style={{flex:1}}>
                <div style={{fontSize:20,fontWeight:900}}>{fmt(totExp)}</div>
                <div style={{fontSize:13,color:T.sub}}>of {fmt(target)} target</div>
                <div style={{fontSize:13,fontWeight:700,color:rem>=0?T.green:T.red,marginTop:3}}>{rem>=0?`${fmt(rem)} remaining`:`${fmt(Math.abs(rem))} over budget`}</div>
              </div>
            </div>
            {byCat.length>0&&(
              <div style={gCard(T)}>
                <div style={{fontWeight:700,fontSize:14,marginBottom:8}}>Spending Breakdown</div>
                <ResponsiveContainer width="100%" height={185}>
                  <PieChart><Pie data={byCat} dataKey="value" cx="50%" cy="50%" innerRadius={46} outerRadius={76} paddingAngle={3}>{byCat.map((c,i)=><Cell key={i} fill={c.color} stroke="none"/>)}</Pie><Tooltip content={<CTip T={T} fmt={fmt}/>}/></PieChart>
                </ResponsiveContainer>
                <div style={{display:"flex",flexWrap:"wrap",gap:"5px 12px",marginTop:4}}>
                  {byCat.map(c=><div key={c.id} style={{display:"flex",alignItems:"center",gap:5,fontSize:11}}><div style={{width:8,height:8,borderRadius:"50%",background:c.color}}/><span style={{color:T.sub}}>{c.icon}{c.label}</span><strong>{fmt(c.value)}</strong></div>)}
                </div>
              </div>
            )}
            <div style={gCard(T)}>
              <div style={{fontWeight:700,fontSize:14,marginBottom:10}}>Recent</div>
              {txns.slice(-5).reverse().map(t=>{
                const cat=gc(t.category);
                return <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:`1px solid ${T.border}`}}><div style={{width:38,height:38,borderRadius:13,background:`${cat.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0}}>{cat.icon}</div><div style={{flex:1,minWidth:0}}><div style={{fontSize:13,fontWeight:700,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{t.desc}</div><div style={{fontSize:11,color:T.sub}}>{t.merchant||cat.label} · {t.date}</div></div><div style={{fontSize:14,fontWeight:900,color:t.type==="income"?T.green:T.red,flexShrink:0}}>{t.type==="income"?"+":"-"}{fmt(t.amount)}</div></div>;
              })}
            </div>
          </div>
        )}

        {/* ── TRENDS ── */}
        {tab==="trends"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={gCard(T)}>
              <div style={{fontWeight:700,fontSize:15,marginBottom:12}}>Income, Expense & Savings</div>
              <div style={{display:"flex",gap:7,marginBottom:10,flexWrap:"wrap"}}>
                {[{v:"monthly",l:"Monthly"},{v:"quarterly",l:"Quarterly"},{v:"halfyearly",l:"Half-Yearly"},{v:"annually",l:"Annually"}].map(p=>(
                  <button key={p.v} onClick={()=>setTPeriod(p.v)} style={{padding:"7px 13px",borderRadius:99,border:`1px solid ${tPeriod===p.v?T.accent:T.border}`,background:tPeriod===p.v?T.accent:"transparent",color:tPeriod===p.v?"#fff":T.sub,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s"}}>{p.l}</button>
                ))}
              </div>
              <div style={{display:"flex",gap:7,marginBottom:14,flexWrap:"wrap"}}>
                {[{v:"all",l:"All"},{v:"Income",l:"Income"},{v:"Expense",l:"Expense"},{v:"Savings",l:"Savings"}].map(m=>(
                  <button key={m.v} onClick={()=>setTMetric(m.v)} style={{padding:"6px 12px",borderRadius:99,border:`1px solid ${tMetric===m.v?T.accent:T.border}`,background:tMetric===m.v?T.accent+"33":"transparent",color:tMetric===m.v?T.accent:T.sub,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{m.l}</button>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={trendData} margin={{top:5,right:5,bottom:0,left:-10}}>
                  <defs>
                    <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.green} stopOpacity={0.4}/><stop offset="100%" stopColor={T.green} stopOpacity={0}/></linearGradient>
                    <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.red} stopOpacity={0.4}/><stop offset="100%" stopColor={T.red} stopOpacity={0}/></linearGradient>
                    <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.accent} stopOpacity={0.4}/><stop offset="100%" stopColor={T.accent} stopOpacity={0}/></linearGradient>
                  </defs>
                  <XAxis dataKey="label" tick={{fill:T.sub,fontSize:11}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:T.sub,fontSize:10}} axisLine={false} tickLine={false} width={38} tickFormatter={v=>`${v}`}/>
                  <Tooltip content={<CTip T={T} fmt={fmt}/>}/>
                  {(tMetric==="all"||tMetric==="Income")&&<Area type="monotone" dataKey="Income" stroke={T.green} strokeWidth={2.5} fill="url(#gI)" dot={false}/>}
                  {(tMetric==="all"||tMetric==="Expense")&&<Area type="monotone" dataKey="Expense" stroke={T.red} strokeWidth={2.5} fill="url(#gE)" dot={false}/>}
                  {(tMetric==="all"||tMetric==="Savings")&&<Area type="monotone" dataKey="Savings" stroke={T.accent} strokeWidth={2.5} fill="url(#gS)" dot={false}/>}
                </AreaChart>
              </ResponsiveContainer>
              <div style={{display:"flex",gap:14,marginTop:6,flexWrap:"wrap"}}>
                {[{k:"Income",c:T.green},{k:"Expense",c:T.red},{k:"Savings",c:T.accent}].map(x=>(tMetric==="all"||tMetric===x.k)&&<span key={x.k} style={{fontSize:12,color:x.c,display:"flex",alignItems:"center",gap:4}}><span style={{display:"inline-block",width:14,height:3,background:x.c,borderRadius:9}}/>{x.k}</span>)}
              </div>
            </div>
            <div style={gCard(T)}>
              <div style={{fontWeight:700,fontSize:14,marginBottom:10}}>Bar Comparison</div>
              <ResponsiveContainer width="100%" height={190}>
                <BarChart data={trendData} barGap={3} margin={{left:-10}}>
                  <XAxis dataKey="label" tick={{fill:T.sub,fontSize:11}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:T.sub,fontSize:10}} axisLine={false} tickLine={false} width={38} tickFormatter={v=>`${v}`}/>
                  <Tooltip content={<CTip T={T} fmt={fmt}/>}/>
                  {(tMetric==="all"||tMetric==="Income")&&<Bar dataKey="Income" fill={T.green} radius={[5,5,0,0]} barSize={14}/>}
                  {(tMetric==="all"||tMetric==="Expense")&&<Bar dataKey="Expense" fill={T.red} radius={[5,5,0,0]} barSize={14}/>}
                  {(tMetric==="all"||tMetric==="Savings")&&<Bar dataKey="Savings" fill={T.accent} radius={[5,5,0,0]} barSize={14}/>}
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={gCard(T)}>
              <div style={{fontWeight:700,fontSize:14,marginBottom:10}}>Savings Curve</div>
              <ResponsiveContainer width="100%" height={155}>
                <LineChart data={trendData} margin={{left:-10}}>
                  <XAxis dataKey="label" tick={{fill:T.sub,fontSize:11}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:T.sub,fontSize:10}} axisLine={false} tickLine={false} width={38} tickFormatter={v=>`${v}`}/>
                  <Tooltip content={<CTip T={T} fmt={fmt}/>}/>
                  <Line type="monotone" dataKey="Savings" stroke={T.accent} strokeWidth={3} dot={{fill:T.accent,r:4}} activeDot={{r:6}}/>
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[
                {label:"Avg Monthly Income",val:fmt(trendData.length>0?Math.round(trendData.reduce((s,d)=>s+d.Income,0)/trendData.length):0),icon:"💚",color:T.green},
                {label:"Avg Monthly Expense",val:fmt(trendData.length>0?Math.round(trendData.reduce((s,d)=>s+d.Expense,0)/trendData.length):0),icon:"🔴",color:T.red},
                {label:"Avg Monthly Savings",val:fmt(trendData.length>0?Math.round(trendData.reduce((s,d)=>s+d.Savings,0)/trendData.length):0),icon:"🔵",color:T.accent},
                {label:"Overall Save Rate",val:`${totInc>0?Math.round(((totInc-totExp)/totInc)*100):0}%`,icon:"🎯",color:T.purple},
              ].map(s=><div key={s.label} style={{...gCard(T),textAlign:"center",padding:"14px 10px"}}><div style={{fontSize:20,marginBottom:5}}>{s.icon}</div><div style={{fontSize:16,fontWeight:900,color:s.color}}>{s.val}</div><div style={{fontSize:10,color:T.sub,marginTop:2}}>{s.label}</div></div>)}
            </div>
          </div>
        )}

        {/* ── TRANSACTIONS ── */}
        {tab==="transactions"&&(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            <Inp value={searchQ} onChange={setSearchQ} placeholder="Search name, merchant, tag…" icon="🔍" T={T}/>
            <div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:2}}>
              {["all","expense","income"].map(v=><button key={v} onClick={()=>setFType(v)} style={{flexShrink:0,padding:"6px 14px",borderRadius:99,border:`1px solid ${fType===v?T.accent:T.border}`,background:fType===v?T.accent:"transparent",color:fType===v?"#fff":T.sub,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s"}}>{v==="all"?"All":v==="expense"?"Expenses":"Income"}</button>)}
            </div>
            <div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:2}}>
              <button onClick={()=>setFCat("all")} style={{flexShrink:0,padding:"6px 12px",borderRadius:99,border:`1px solid ${fCat==="all"?T.accent:T.border}`,background:fCat==="all"?T.accent+"33":"transparent",color:fCat==="all"?T.accent:T.sub,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>All</button>
              {CATS.map(c=><button key={c.id} onClick={()=>setFCat(fCat===c.id?"all":c.id)} style={{flexShrink:0,padding:"6px 12px",borderRadius:99,border:`1px solid ${fCat===c.id?c.color:T.border}`,background:fCat===c.id?c.color+"33":"transparent",color:fCat===c.id?c.color:T.sub,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{c.icon} {c.label}</button>)}
            </div>
            {allTags.length>0&&<div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:2}}>
              <button onClick={()=>setFTag("")} style={{flexShrink:0,padding:"5px 12px",borderRadius:99,border:`1px solid ${!fTag?T.purple:T.border}`,background:!fTag?T.purple+"33":"transparent",color:!fTag?T.purple:T.sub,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>All Tags</button>
              {allTags.map(tag=><button key={tag} onClick={()=>setFTag(fTag===tag?"":tag)} style={{flexShrink:0,padding:"5px 12px",borderRadius:99,border:`1px solid ${fTag===tag?T.purple:T.border}`,background:fTag===tag?T.purple+"33":"transparent",color:fTag===tag?T.purple:T.sub,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>#{tag}</button>)}
            </div>}
            <div style={{display:"flex",gap:8}}>
              <Btn onClick={()=>exportCSV(filtered)} small variant="ghost" T={T} style={{flex:1}}>📄 CSV</Btn>
              <Btn onClick={()=>exportExcel(filtered)} small variant="ghost" T={T} style={{flex:1}}>📊 Excel</Btn>
            </div>
            <div style={gCard(T)}>
              <div style={{fontSize:12,color:T.sub,marginBottom:10}}>{filtered.length} transactions</div>
              {filtered.length===0&&<div style={{textAlign:"center",color:T.sub,padding:"24px 0"}}>No transactions found.</div>}
              {filtered.map((t,i)=>{
                const cat=gc(t.category),pm=gp(t.payment);
                return <div key={t.id} style={{padding:"11px 0",borderBottom:i<filtered.length-1?`1px solid ${T.border}`:"none"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:42,height:42,borderRadius:14,background:`${cat.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,flexShrink:0}}>{cat.icon}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13,fontWeight:700}}>{t.desc}</div>
                      <div style={{fontSize:11,color:T.sub,marginTop:1}}>{t.merchant&&`${t.merchant} · `}{pm.icon} · {t.date}</div>
                      {t.note&&<div style={{fontSize:11,color:T.sub,marginTop:2,fontStyle:"italic"}}>"{t.note}"</div>}
                      {t.tags.length>0&&<div style={{display:"flex",gap:4,marginTop:4,flexWrap:"wrap"}}>{t.tags.map(tag=><span key={tag} style={{fontSize:10,fontWeight:700,padding:"2px 7px",borderRadius:99,background:T.glass,color:T.accent,border:`1px solid ${T.border}`}}>#{tag}</span>)}</div>}
                    </div>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4,flexShrink:0}}>
                      <div style={{fontSize:14,fontWeight:900,color:t.type==="income"?T.green:T.red}}>{t.type==="income"?"+":"-"}{fmt(t.amount)}</div>
                      <div style={{display:"flex",gap:4}}>
                        <button onClick={()=>openEdit(t)} style={{background:T.glass,border:`1px solid ${T.border}`,borderRadius:8,color:T.accent,fontSize:11,padding:"2px 7px",cursor:"pointer",fontFamily:"inherit",fontWeight:700}}>✎</button>
                        <button onClick={()=>delTxn(t.id)} style={{background:"rgba(248,113,113,0.1)",border:`1px solid ${T.red}44`,borderRadius:8,color:T.red,fontSize:11,padding:"2px 7px",cursor:"pointer",fontFamily:"inherit",fontWeight:700}}>✕</button>
                      </div>
                    </div>
                  </div>
                </div>;
              })}
            </div>
          </div>
        )}

        {/* ── BUDGETS TAB ── */}
        {tab==="budgets"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {/* Summary bar */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
              {[
                {label:"Total Budget",val:fmt(totalBudget),color:T.accent,icon:"◎"},
                {label:"Total Spent",val:fmt(totExp),color:T.red,icon:"↓"},
                {label:"Remaining",val:fmt(Math.max(0,totalBudget-totExp)),color:totalBudget-totExp<0?T.red:T.green,icon:"✓"},
              ].map(k=><div key={k.label} style={{...gCard(T),textAlign:"center",padding:"14px 8px"}}><div style={{fontSize:18,marginBottom:2}}>{k.icon}</div><div style={{fontSize:14,fontWeight:900,color:k.color}}>{k.val}</div><div style={{fontSize:10,color:T.sub,marginTop:2}}>{k.label}</div></div>)}
            </div>

            {/* Monthly target */}
            <div style={gCard(T)}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <div style={{fontWeight:700,fontSize:15}}>Monthly Spending Target</div>
              </div>
              <div style={{display:"flex",gap:10,alignItems:"center"}}>
                <div style={{flex:1}}>
                  <input type="number" value={target} onChange={e=>setTarget(parseFloat(e.target.value)||0)}
                    style={{width:"100%",padding:"11px 14px",background:T.glass,border:`1px solid ${T.accent}`,borderRadius:14,color:T.accent,fontSize:18,fontWeight:800,fontFamily:"inherit",outline:"none",boxSizing:"border-box"}}/>
                </div>
                <div style={{textAlign:"center"}}>
                  <Ring pct={spPct} size={56} T={T}/>
                  <div style={{fontSize:10,color:T.sub,marginTop:2}}>{Math.round(spPct)}%</div>
                </div>
              </div>
              <div style={{marginTop:10,fontSize:12,color:rem<0?T.red:T.green,fontWeight:700}}>
                {rem>=0?`✓ ${fmt(rem)} remaining this month`:`⚠️ ${fmt(Math.abs(rem))} over target`}
              </div>
            </div>

            {/* Per-category budgets — fully editable */}
            <div style={gCard(T)}>
              <div style={{fontWeight:700,fontSize:15,marginBottom:4}}>Category Budgets</div>
              <div style={{fontSize:12,color:T.sub,marginBottom:14}}>Edit any budget — changes save automatically</div>
              {CATS.map(cat=>{
                const spent=txns.filter(t=>t.type==="expense"&&t.category===cat.id).reduce((s,t)=>s+t.amount,0);
                const bud=budgets[cat.id]||0;
                const pct=bud>0?(spent/bud)*100:0;
                // green < 80%, amber 80–99%, red >= 100%
                const statusClr = bud===0 ? T.sub : pct>=100 ? T.red : pct>=80 ? T.amber : T.green;
                const barClr    = bud===0 ? T.border : pct>=100 ? T.red : pct>=80 ? T.amber : T.green;
                const budRem=bud-spent;
                return (
                  <div key={cat.id} style={{borderBottom:`1px solid ${T.border}`,paddingBottom:16,marginBottom:16}}>
                    {/* Row 1: icon + name + status */}
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                      <div style={{width:40,height:40,borderRadius:13,background:`${cat.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,flexShrink:0}}>{cat.icon}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:14,fontWeight:700}}>{cat.label}</div>
                        <div style={{fontSize:11,marginTop:1}}>
                          {bud>0
                            ? <span style={{color:statusClr,fontWeight:600}}>{Math.round(pct)}% used · {budRem>=0?`${fmt(budRem)} left`:`${fmt(Math.abs(budRem))} over`}</span>
                            : <span style={{color:T.sub}}>No budget set</span>}
                        </div>
                      </div>
                      <div style={{textAlign:"right",flexShrink:0}}>
                        <div style={{fontSize:15,fontWeight:900,color:statusClr}}>{fmt(spent)}</div>
                        <div style={{fontSize:10,color:T.sub}}>spent</div>
                      </div>
                    </div>
                    {/* Progress bar */}
                    {bud>0&&<div style={{height:6,background:T.border,borderRadius:99,overflow:"hidden",marginBottom:10}}>
                      <div style={{height:"100%",width:`${Math.min(pct,100)}%`,background:`linear-gradient(90deg,${barClr}bb,${barClr})`,borderRadius:99,transition:"width 0.6s ease"}}/>
                    </div>}
                    {/* Editable budget input */}
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{fontSize:12,color:T.sub,flexShrink:0}}>Budget:</div>
                      <div style={{position:"relative",flex:1}}>
                        <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",fontSize:13,color:T.sub,pointerEvents:"none"}}>{CURRENCIES.find(c=>c.code===currency)?.symbol||"$"}</span>
                        <input type="number" value={budgets[cat.id]||""} onChange={e=>setBudgets(p=>({...p,[cat.id]:parseFloat(e.target.value)||0}))}
                          placeholder="0"
                          style={{width:"100%",boxSizing:"border-box",padding:"8px 10px 8px 24px",background:T.glass,border:`1px solid ${bud>0?cat.color+"55":T.border}`,borderRadius:12,color:T.text,fontSize:14,fontWeight:700,fontFamily:"inherit",outline:"none",transition:"border-color 0.2s"}}
                          onFocus={e=>e.target.style.borderColor=cat.color}
                          onBlur={e=>e.target.style.borderColor=bud>0?cat.color+"55":T.border}
                        />
                      </div>
                      {bud>0&&<button onClick={()=>setBudgets(p=>({...p,[cat.id]:0}))} style={{background:"rgba(248,113,113,0.1)",border:`1px solid ${T.red}44`,borderRadius:10,color:T.red,fontSize:12,padding:"7px 10px",cursor:"pointer",fontFamily:"inherit",fontWeight:700,flexShrink:0}}>✕</button>}
                    </div>
                    {/* Status tag — only show when 80%+ */}
                    {pct>=80&&bud>0&&(
                      <div style={{display:"inline-flex",alignItems:"center",gap:4,marginTop:7,padding:"3px 9px",borderRadius:99,background:`${statusClr}18`,border:`1px solid ${statusClr}44`}}>
                        <span style={{fontSize:10}}>{pct>=100?"🚨":"⚠️"}</span>
                        <span style={{fontSize:10,fontWeight:700,color:statusClr}}>{pct>=100?"Over budget":"Approaching limit — "+Math.round(pct)+"%"}</span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Total row */}
              <div style={{paddingTop:4,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{fontSize:13,fontWeight:700,color:T.sub}}>Total Budget</div>
                <div style={{fontSize:16,fontWeight:900,color:T.accent}}>{fmt(totalBudget)}</div>
              </div>
            </div>

            {/* Budget Plans */}
            <BudgetPlans budgets={budgets} setBudgets={setBudgets} fmt={fmt} T={T}/>
          </div>
        )}

        {/* ── DEBTS ── */}
        {tab==="debts"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <div style={{...gCard(T),textAlign:"center"}}><div style={{fontSize:11,color:T.sub,marginBottom:4,textTransform:"uppercase",letterSpacing:"0.08em"}}>Total Debt</div><div style={{fontSize:20,fontWeight:900,color:T.red}}>{fmt(debts.reduce((s,d)=>s+(d.total-d.paid),0))}</div></div>
              <div style={{...gCard(T),textAlign:"center"}}><div style={{fontSize:11,color:T.sub,marginBottom:4,textTransform:"uppercase",letterSpacing:"0.08em"}}>Paid Off</div><div style={{fontSize:20,fontWeight:900,color:T.green}}>{fmt(debts.reduce((s,d)=>s+d.paid,0))}</div></div>
            </div>
            {debts.map(d=>{
              const pct=d.total>0?(d.paid/d.total)*100:0;
              const dl=Math.ceil((new Date(d.dueDate)-new Date())/(864e5));
              return <DebtCard key={d.id} debt={d} setDebts={setDebts} T={T} fmt={fmt}/>;
            })}
            <AddEditDebt setDebts={setDebts} T={T}/>
          </div>
        )}

        {/* ── STORY ── */}
        {tab==="story"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{fontSize:13,color:T.sub,fontWeight:600}}>Your financial story this month 📖</div>
            {story.map((s,i)=>(
              <div key={i} style={{...gCard(T),borderLeft:`3px solid ${s.color}`,padding:"16px"}}>
                <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
                  <span style={{fontSize:28,flexShrink:0}}>{s.icon}</span>
                  <div><div style={{fontSize:15,fontWeight:800,color:s.color,marginBottom:4}}>{s.title}</div><div style={{fontSize:13,color:T.sub,lineHeight:1.6}}>{s.body}</div></div>
                </div>
              </div>
            ))}
            <div style={gCard(T)}>
              <div style={{fontWeight:700,fontSize:14,marginBottom:12}}>This Month At a Glance</div>
              {[{label:"Total Income",val:fmt(totInc),color:T.green},{label:"Total Expenses",val:fmt(totExp),color:T.red},{label:"Net Savings",val:fmt(Math.max(0,bal)),color:T.accent},{label:"Budget Used",val:`${Math.round(spPct)}%`,color:spPct>100?T.red:spPct>80?T.amber:T.green},{label:"Transactions",val:txns.length,color:T.text},{label:"Net Worth",val:fmt(netW),color:T.purple}].map(row=>(
                <div key={row.label} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:`1px solid ${T.border}`}}><span style={{fontSize:13,color:T.sub}}>{row.label}</span><span style={{fontSize:14,fontWeight:800,color:row.color}}>{row.val}</span></div>
              ))}
            </div>
            <div style={{display:"flex",gap:8}}>
              <Btn onClick={()=>exportCSV(txns)} variant="ghost" T={T} style={{flex:1}}>📄 Export CSV</Btn>
              <Btn onClick={()=>exportExcel(txns)} variant="primary" T={T} style={{flex:1}}>📊 Export Excel</Btn>
            </div>
          </div>
        )}
      </div>

      {/* ── BOTTOM NAV ── */}
      <div style={{...gCard(T),position:"fixed",bottom:0,left:0,right:0,padding:"10px 4px 26px",borderRadius:"24px 24px 0 0",zIndex:50,borderBottom:"none",borderLeft:"none",borderRight:"none",display:"flex",justifyContent:"space-around"}}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,background:"none",border:"none",cursor:"pointer",color:tab===t.id?T.accent:T.sub,fontFamily:"inherit",transition:"color 0.2s",padding:"4px 8px",position:"relative"}}>
            <span style={{fontSize:19,filter:tab===t.id?`drop-shadow(0 0 8px ${T.accent})`:"none",transition:"filter 0.3s"}}>{t.icon}</span>
            <span style={{fontSize:9,fontWeight:700,letterSpacing:"0.04em"}}>{t.label}</span>
            {t.id==="dashboard"&&alerts.length>0&&<span style={{position:"absolute",top:0,right:4,width:7,height:7,borderRadius:"50%",background:T.red}}/>}
          </button>
        ))}
      </div>

      {/* ── ADD / EDIT MODAL ── */}
      {showAdd&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",backdropFilter:"blur(14px)",zIndex:100,display:"flex",alignItems:"flex-end"}} onClick={e=>{if(e.target===e.currentTarget){setShowAdd(false);setEditId(null);}}}>
          <div style={{...gCard(T),width:"100%",borderRadius:"28px 28px 0 0",padding:"20px 16px 44px",borderBottom:"none",borderLeft:"none",borderRight:"none",maxHeight:"92vh",overflowY:"auto"}}>
            <div style={{width:36,height:4,background:T.border,borderRadius:99,margin:"0 auto 16px"}}/>
            <div style={{fontSize:16,fontWeight:800,marginBottom:16}}>{editId?"Edit Transaction":"New Transaction"}</div>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div style={{display:"flex",gap:8}}>
                {["expense","income"].map(v=><button key={v} onClick={()=>setForm(p=>({...p,type:v}))} style={{flex:1,padding:"10px",borderRadius:14,border:"none",fontFamily:"inherit",fontWeight:800,fontSize:13,cursor:"pointer",transition:"all 0.2s",background:form.type===v?(v==="expense"?`linear-gradient(135deg,${T.red}cc,#c2410c88)`:`linear-gradient(135deg,${T.green}cc,#05966988)`):T.glass,color:form.type===v?"#fff":T.sub}}>{v==="expense"?"↓ Expense":"↑ Income"}</button>)}
              </div>
              <Inp label="Amount" value={form.amount} onChange={sf("amount")} type="number" placeholder="0.00" icon="💵" T={T}/>
              <Inp label="Description" value={form.desc} onChange={sf("desc")} placeholder="What was this?" icon="📝" T={T}/>
              <Inp label="Merchant / Vendor" value={form.merchant} onChange={sf("merchant")} placeholder="e.g. Walmart, Amazon…" icon="🏪" T={T}/>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                <label style={{fontSize:11,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.08em"}}>Category</label>
                <div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:4}}>{CATS.map(c=><button key={c.id} onClick={()=>setForm(p=>({...p,category:c.id}))} style={{flexShrink:0,padding:"7px 11px",borderRadius:12,border:`1px solid ${form.category===c.id?c.color:T.border}`,background:form.category===c.id?c.color+"33":T.glass,color:form.category===c.id?c.color:T.sub,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{c.icon} {c.label}</button>)}</div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                <label style={{fontSize:11,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.08em"}}>Payment Method</label>
                <div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:4}}>{PMS.map(pm=><button key={pm.id} onClick={()=>setForm(p=>({...p,payment:pm.id}))} style={{flexShrink:0,padding:"7px 11px",borderRadius:12,border:`1px solid ${form.payment===pm.id?T.accent:T.border}`,background:form.payment===pm.id?T.accent+"33":T.glass,color:form.payment===pm.id?T.accent:T.sub,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{pm.icon} {pm.label}</button>)}</div>
              </div>
              <Sel label="Account" value={form.account} onChange={sf("account")} options={SEED_ACCS.map(a=>({value:a.name,label:`${a.icon} ${a.name}`}))} T={T}/>
              <Inp label="Date" value={form.date} onChange={sf("date")} type="date" T={T}/>
              <Inp label="Tags (comma separated)" value={form.tags} onChange={sf("tags")} placeholder="recurring, study, fun…" icon="🏷️" T={T}/>
              <Inp label="Note" value={form.note} onChange={sf("note")} placeholder="Any extra details…" icon="📓" T={T} ml/>
              <div style={{display:"flex",gap:8,marginTop:4}}>
                <Btn onClick={()=>{setShowAdd(false);setEditId(null);}} variant="ghost" style={{flex:1}} T={T}>Cancel</Btn>
                <Btn onClick={saveTxn} variant={form.type==="income"?"green":"primary"} style={{flex:1}} T={T}>{editId?"Save Changes":`Add ${form.type==="income"?"Income":"Expense"}`}</Btn>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── SETTINGS ── */}
      {showSet&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",backdropFilter:"blur(14px)",zIndex:100,display:"flex",alignItems:"flex-end"}} onClick={e=>{if(e.target===e.currentTarget)setShowSet(false);}}>
          <div style={{...gCard(T),width:"100%",borderRadius:"28px 28px 0 0",padding:"20px 16px 44px",borderBottom:"none",borderLeft:"none",borderRight:"none",maxHeight:"92vh",overflowY:"auto"}}>
            <div style={{width:36,height:4,background:T.border,borderRadius:99,margin:"0 auto 16px"}}/>
            <div style={{fontSize:16,fontWeight:800,marginBottom:18}}>⚙️ Settings</div>
            <div style={{display:"flex",flexDirection:"column",gap:18}}>

              {/* THEMES — scrollable 2-col grid */}
              <div>
                <div style={{fontSize:11,fontWeight:800,color:T.sub,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:8}}>Theme / Skin <span style={{color:T.accent,fontWeight:700,fontSize:10}}>({Object.keys(THEMES).length} themes)</span></div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  {Object.entries(THEMES).map(([key,th])=>(
                    <button key={key} onClick={()=>setThemeName(key)}
                      style={{padding:"12px",borderRadius:16,border:`2px solid ${themeName===key?th.accent:T.border}`,background:themeName===key?th.accent+"22":T.glass,cursor:"pointer",fontFamily:"inherit",textAlign:"left",transition:"all 0.2s",position:"relative"}}>
                      {themeName===key&&<div style={{position:"absolute",top:8,right:10,fontSize:11,color:th.accent,fontWeight:800}}>✓</div>}
                      <div style={{fontSize:20,marginBottom:4}}>{th.emoji}</div>
                      <div style={{fontSize:12,fontWeight:700,color:T.text,marginBottom:5}}>{th.name}</div>
                      <div style={{display:"flex",gap:4}}>{[th.accent,th.green,th.red,th.purple,th.amber].map((c,i)=><div key={i} style={{width:14,height:14,borderRadius:"50%",background:c,border:"1px solid rgba(255,255,255,0.1)"}}/>)}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* CURRENCY */}
              <div>
                <div style={{fontSize:11,fontWeight:800,color:T.sub,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:8}}>Currency</div>
                <Sel value={currency} onChange={setCurrency} options={CURRENCIES.map(c=>({value:c.code,label:`${c.symbol} ${c.code} — ${c.name}`}))} T={T}/>
              </div>

              {/* SECURITY */}
              <div>
                <div style={{fontSize:11,fontWeight:800,color:T.sub,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:8}}>Security</div>
                <div style={{background:T.glass,borderRadius:18,padding:"0 14px",border:`1px solid ${T.border}`}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 0",borderBottom:`1px solid ${T.border}`}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:17}}>🔐</span><span style={{fontSize:14,fontWeight:600,color:T.text}}>PIN Lock</span></div>
                    <Toggle value={pinEnabled} onChange={setPinEnabled} T={T}/>
                  </div>
                  {pinEnabled&&<div style={{padding:"10px 0",display:"flex",flexDirection:"column",gap:8}}>
                    <Inp label="Change PIN (4 digits)" value={pin} onChange={v=>{if(/^\d{0,4}$/.test(v))setPin(v);}} type="password" icon="🔑" placeholder="4-digit PIN" T={T}/>
                    <Btn onClick={()=>{setShowSet(false);setLocked(true);}} small variant="ghost" T={T}>🔒 Lock Now</Btn>
                  </div>}
                </div>
              </div>

              {/* ACCOUNT BALANCES */}
              <div>
                <div style={{fontSize:11,fontWeight:800,color:T.sub,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:8}}>Account Balances</div>
                <div style={{background:T.glass,borderRadius:18,padding:"0 14px",border:`1px solid ${T.border}`}}>
                  {accounts.map(a=>(
                    <div key={a.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:`1px solid ${T.border}`}}>
                      <span style={{fontSize:18}}>{a.icon}</span>
                      <span style={{flex:1,fontSize:13,fontWeight:600}}>{a.name}</span>
                      <input type="number" value={a.balance} onChange={e=>setAccounts(p=>p.map(x=>x.id===a.id?{...x,balance:parseFloat(e.target.value)||0}:x))}
                        style={{width:90,padding:"5px 8px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:10,color:a.balance<0?T.red:T.green,fontSize:13,fontFamily:"inherit",outline:"none",fontWeight:700}}/>
                    </div>
                  ))}
                </div>
              </div>

              {/* DATA RESET */}
              <div>
                <div style={{fontSize:11,fontWeight:800,color:T.sub,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:8}}>Data</div>
                <div style={{background:T.glass,borderRadius:18,padding:"12px 14px",border:`1px solid ${T.border}`,display:"flex",flexDirection:"column",gap:8}}>
                  <div style={{fontSize:12,color:T.sub}}>{txns.length} transactions stored locally in your browser.</div>
                  <div style={{display:"flex",gap:8}}>
                    <Btn onClick={()=>exportCSV(txns)} small variant="ghost" T={T} style={{flex:1}}>📄 Export CSV</Btn>
                    <Btn onClick={()=>exportExcel(txns)} small variant="ghost" T={T} style={{flex:1}}>📊 Export Excel</Btn>
                  </div>
                  <Btn onClick={()=>{
                    if(window.confirm("Reset ALL data to defaults? This cannot be undone.")){
                      ["sw_txns","sw_budgets","sw_accounts","sw_assets","sw_debts","sw_dismissed"].forEach(k=>localStorage.removeItem(k));
                      setTxns(SEED_TXNS);
                      setBudgets(SEED_BUD);
                      setAccounts(SEED_ACCS);
                      setAssets(SEED_ASSETS);
                      setDebts(SEED_DEBTS);
                      setDismissed([]);
                    }
                  }} small variant="danger" T={T} style={{width:"100%"}}>⚠️ Reset All Data</Btn>
                </div>
              </div>

              <Btn onClick={()=>setShowSet(false)} variant="ghost" full T={T}>Close Settings</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DEBT CARD (edit + delete + pay) ─────────────────────────────────────────
function DebtCard({debt:d,setDebts,T,fmt}){
  const [editing,setEditing]=useState(false);
  const [payAmt,setPayAmt]=useState("");
  const [f,setF]=useState({name:d.name,total:String(d.total),paid:String(d.paid),rate:String(d.rate),dueDate:d.dueDate,icon:d.icon,color:d.color});
  const pct=d.total>0?(d.paid/d.total)*100:0;
  const dl=Math.ceil((new Date(d.dueDate)-new Date())/(864e5));
  const iStyle={padding:"9px 12px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:12,color:T.text,fontSize:13,fontFamily:"inherit",outline:"none",width:"100%",boxSizing:"border-box"};

  function save(){
    setDebts(p=>p.map(x=>x.id===d.id?{...x,name:f.name,total:parseFloat(f.total)||0,paid:parseFloat(f.paid)||0,rate:parseFloat(f.rate)||0,dueDate:f.dueDate||x.dueDate,icon:f.icon,color:f.color}:x));
    setEditing(false);
  }
  function pay(){
    if(!payAmt)return;
    setDebts(p=>p.map(x=>x.id===d.id?{...x,paid:Math.min(x.total,x.paid+parseFloat(payAmt))}:x));
    setPayAmt("");
  }
  function remove(){
    if(window.confirm(`Remove "${d.name}"?`)) setDebts(p=>p.filter(x=>x.id!==d.id));
  }

  return (
    <div style={{background:T.glass,backdropFilter:"blur(24px) saturate(180%)",WebkitBackdropFilter:"blur(24px) saturate(180%)",border:`1px solid ${T.border}`,borderRadius:24,padding:"18px",boxShadow:`0 8px 32px ${T.shadow},inset 0 1px 0 rgba(255,255,255,0.08)`,borderLeft:`3px solid ${d.color}`}}>
      {!editing ? (
        <>
          {/* Header row */}
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
            <span style={{fontSize:24,flexShrink:0}}>{d.icon}</span>
            <div style={{flex:1}}>
              <div style={{fontSize:15,fontWeight:800}}>{d.name}</div>
              <div style={{fontSize:12,color:T.sub}}>{d.rate>0?`${d.rate}% APR · `:"0% interest · "}Due {d.dueDate}{dl>0?` (${dl}d left)`:dl===0?" (due today)":" (⚠️ overdue)"}</div>
            </div>
            <div style={{display:"flex",gap:6,flexShrink:0}}>
              <button onClick={()=>setEditing(true)} style={{background:T.glass,border:`1px solid ${T.border}`,borderRadius:10,color:T.accent,fontSize:12,padding:"5px 10px",cursor:"pointer",fontFamily:"inherit",fontWeight:700}}>✎ Edit</button>
              <button onClick={remove} style={{background:"rgba(248,113,113,0.1)",border:`1px solid ${T.red}44`,borderRadius:10,color:T.red,fontSize:12,padding:"5px 10px",cursor:"pointer",fontFamily:"inherit",fontWeight:700}}>✕</button>
            </div>
          </div>
          {/* Amounts */}
          <div style={{display:"flex",gap:10,marginBottom:10}}>
            <div style={{flex:1,background:T.glass,border:`1px solid ${T.border}`,borderRadius:14,padding:"10px",textAlign:"center"}}>
              <div style={{fontSize:16,fontWeight:900,color:T.red}}>{fmt(d.total-d.paid)}</div>
              <div style={{fontSize:10,color:T.sub,marginTop:2}}>Remaining</div>
            </div>
            <div style={{flex:1,background:T.glass,border:`1px solid ${T.border}`,borderRadius:14,padding:"10px",textAlign:"center"}}>
              <div style={{fontSize:16,fontWeight:900,color:T.green}}>{fmt(d.paid)}</div>
              <div style={{fontSize:10,color:T.sub,marginTop:2}}>Paid</div>
            </div>
            <div style={{flex:1,background:T.glass,border:`1px solid ${T.border}`,borderRadius:14,padding:"10px",textAlign:"center"}}>
              <div style={{fontSize:16,fontWeight:900,color:T.text}}>{fmt(d.total)}</div>
              <div style={{fontSize:10,color:T.sub,marginTop:2}}>Total</div>
            </div>
          </div>
          {/* Progress */}
          <div style={{height:8,background:T.border,borderRadius:99,overflow:"hidden",marginBottom:6}}>
            <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${T.green},${d.color})`,borderRadius:99,transition:"width 0.7s ease"}}/>
          </div>
          <div style={{fontSize:11,color:T.green,fontWeight:700,marginBottom:12}}>{Math.round(pct)}% paid off</div>
          {/* Payment row */}
          <div style={{display:"flex",gap:6,alignItems:"center"}}>
            <span style={{fontSize:12,color:T.sub,flexShrink:0}}>Log payment:</span>
            <input type="number" value={payAmt} onChange={e=>setPayAmt(e.target.value)} placeholder="Amount…"
              style={{flex:1,padding:"8px 10px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:10,color:T.text,fontSize:13,fontFamily:"inherit",outline:"none"}}/>
            <button onClick={pay} style={{padding:"8px 14px",background:`linear-gradient(135deg,${T.green}dd,#05966988)`,border:"none",borderRadius:10,color:"#fff",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",flexShrink:0}}>Pay</button>
          </div>
        </>
      ) : (
        <>
          <div style={{fontSize:14,fontWeight:800,marginBottom:12}}>Edit Debt</div>
          <div style={{display:"flex",flexDirection:"column",gap:9}}>
            <div style={{display:"flex",gap:8}}>
              <input value={f.icon} onChange={e=>setF(p=>({...p,icon:e.target.value}))} style={{width:48,padding:"9px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:12,color:T.text,fontSize:20,textAlign:"center",fontFamily:"inherit",outline:"none"}}/>
              <input value={f.name} onChange={e=>setF(p=>({...p,name:e.target.value}))} placeholder="Debt name" style={{...iStyle,flex:1}}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              <div><label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:3}}>Total Owed</label><input type="number" value={f.total} onChange={e=>setF(p=>({...p,total:e.target.value}))} style={iStyle}/></div>
              <div><label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:3}}>Already Paid</label><input type="number" value={f.paid} onChange={e=>setF(p=>({...p,paid:e.target.value}))} style={iStyle}/></div>
              <div><label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:3}}>APR %</label><input type="number" value={f.rate} onChange={e=>setF(p=>({...p,rate:e.target.value}))} placeholder="0" style={iStyle}/></div>
              <div><label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:3}}>Due Date</label><input type="date" value={f.dueDate} onChange={e=>setF(p=>({...p,dueDate:e.target.value}))} style={iStyle}/></div>
            </div>
            <div>
              <label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:5}}>Colour</label>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                {["#6C9EFF","#34D399","#F87171","#FBBF24","#A78BFA","#F472B6","#38BDF8","#fb923c","#4ade80"].map(c=>(
                  <div key={c} onClick={()=>setF(p=>({...p,color:c}))} style={{width:28,height:28,borderRadius:"50%",background:c,cursor:"pointer",border:f.color===c?`3px solid ${T.text}`:"3px solid transparent",transition:"border 0.15s"}}/>
                ))}
              </div>
            </div>
            <div style={{display:"flex",gap:8,marginTop:4}}>
              <button onClick={()=>setEditing(false)} style={{flex:1,padding:"10px",borderRadius:12,border:`1px solid ${T.border}`,background:T.glass,color:T.sub,fontFamily:"inherit",fontWeight:700,cursor:"pointer"}}>Cancel</button>
              <button onClick={save} style={{flex:1,padding:"10px",borderRadius:12,border:"none",background:`linear-gradient(135deg,${T.accent}dd,${T.purple}bb)`,color:"#fff",fontFamily:"inherit",fontWeight:700,cursor:"pointer"}}>Save Changes</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function AddEditDebt({setDebts,T}){
  const [open,setOpen]=useState(false);
  const [f,setF]=useState({name:"",total:"",paid:"",rate:"",dueDate:"",icon:"💳",color:"#6C9EFF"});
  const iStyle={padding:"9px 12px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:12,color:T.text,fontSize:13,fontFamily:"inherit",outline:"none",width:"100%",boxSizing:"border-box"};
  function add(){
    if(!f.name||!f.total)return;
    setDebts(p=>[...p,{id:`d${Date.now()}`,name:f.name,total:parseFloat(f.total),paid:parseFloat(f.paid)||0,rate:parseFloat(f.rate)||0,dueDate:f.dueDate||"2026-12-31",icon:f.icon,color:f.color}]);
    setF({name:"",total:"",paid:"",rate:"",dueDate:"",icon:"💳",color:"#6C9EFF"});
    setOpen(false);
  }
  if(!open) return <button onClick={()=>setOpen(true)} style={{width:"100%",padding:"14px",borderRadius:18,border:`2px dashed ${T.border}`,background:"transparent",color:T.sub,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>＋ Add Debt / Loan</button>;
  return (
    <div style={{background:T.glass,backdropFilter:"blur(24px)",border:`1px solid ${T.border}`,borderRadius:24,padding:"18px",display:"flex",flexDirection:"column",gap:10}}>
      <div style={{fontSize:15,fontWeight:800,color:T.text,marginBottom:2}}>New Debt / Loan</div>
      <div style={{display:"flex",gap:8}}>
        <input value={f.icon} onChange={e=>setF(p=>({...p,icon:e.target.value}))} style={{width:48,padding:"9px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:12,color:T.text,fontSize:20,textAlign:"center",fontFamily:"inherit",outline:"none"}}/>
        <input value={f.name} onChange={e=>setF(p=>({...p,name:e.target.value}))} placeholder="Debt name…" style={{...iStyle,flex:1}}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <div><label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:3}}>Total Owed</label><input type="number" value={f.total} onChange={e=>setF(p=>({...p,total:e.target.value}))} placeholder="0.00" style={iStyle}/></div>
        <div><label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:3}}>Already Paid</label><input type="number" value={f.paid} onChange={e=>setF(p=>({...p,paid:e.target.value}))} placeholder="0.00" style={iStyle}/></div>
        <div><label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:3}}>APR %</label><input type="number" value={f.rate} onChange={e=>setF(p=>({...p,rate:e.target.value}))} placeholder="0" style={iStyle}/></div>
        <div><label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:3}}>Due Date</label><input type="date" value={f.dueDate} onChange={e=>setF(p=>({...p,dueDate:e.target.value}))} style={iStyle}/></div>
      </div>
      <div>
        <label style={{fontSize:10,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",display:"block",marginBottom:5}}>Colour</label>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {["#6C9EFF","#34D399","#F87171","#FBBF24","#A78BFA","#F472B6","#38BDF8","#fb923c","#4ade80"].map(c=>(
            <div key={c} onClick={()=>setF(p=>({...p,color:c}))} style={{width:28,height:28,borderRadius:"50%",background:c,cursor:"pointer",border:f.color===c?`3px solid ${T.text}`:"3px solid transparent",transition:"border 0.15s"}}/>
          ))}
        </div>
      </div>
      <div style={{display:"flex",gap:8,marginTop:4}}>
        <button onClick={()=>setOpen(false)} style={{flex:1,padding:"10px",borderRadius:12,border:`1px solid ${T.border}`,background:T.glass,color:T.sub,fontFamily:"inherit",fontWeight:700,cursor:"pointer"}}>Cancel</button>
        <button onClick={add} style={{flex:1,padding:"10px",borderRadius:12,border:"none",background:`linear-gradient(135deg,${T.accent}dd,${T.purple}bb)`,color:"#fff",fontFamily:"inherit",fontWeight:700,cursor:"pointer"}}>Add Debt</button>
      </div>
    </div>
  );
}

// ─── BUDGET PLANS COMPONENT ───────────────────────────────────────────────────
const DEFAULT_PLANS = [
  {id:"tight",  label:"Student Tight", emoji:"🎓", desc:"Bare essentials, max saving",  vals:{food:200,transport:40,housing:450,health:50,entertain:30,shopping:50,education:100,savings:50,other:30}},
  {id:"standard",label:"Standard",     emoji:"📦", desc:"Balanced everyday budget",     vals:{food:400,transport:60,housing:500,health:100,entertain:80,shopping:150,education:200,savings:100,other:50}},
  {id:"comfort", label:"Comfort",       emoji:"💸", desc:"More room for enjoyment",       vals:{food:600,transport:100,housing:700,health:150,entertain:200,shopping:250,education:100,savings:200,other:100}},
];

function BudgetPlans({budgets,setBudgets,fmt,T}){
  const [plans,setPlans]=useState(()=>{
    try{const s=localStorage.getItem("sw_budget_plans");return s?JSON.parse(s):DEFAULT_PLANS;}catch{return DEFAULT_PLANS;}
  });
  const [showCreate,setShowCreate]=useState(false);
  const [editPlan,setEditPlan]=useState(null); // plan id being edited
  const [newPlan,setNewPlan]=useState({label:"",emoji:"📋",desc:"",vals:{food:0,transport:0,housing:0,health:0,entertain:0,shopping:0,education:0,savings:0,other:0}});

  useEffect(()=>{try{localStorage.setItem("sw_budget_plans",JSON.stringify(plans));}catch{}},[plans]);

  function savePlan(){
    if(!newPlan.label)return;
    if(editPlan){
      setPlans(p=>p.map(x=>x.id===editPlan?{...newPlan,id:editPlan}:x));
      setEditPlan(null);
    } else {
      setPlans(p=>[...p,{...newPlan,id:`plan_${Date.now()}`}]);
    }
    setNewPlan({label:"",emoji:"📋",desc:"",vals:{food:0,transport:0,housing:0,health:0,entertain:0,shopping:0,education:0,savings:0,other:0}});
    setShowCreate(false);
  }
  function startEdit(plan){
    setNewPlan({label:plan.label,emoji:plan.emoji,desc:plan.desc,vals:{...plan.vals}});
    setEditPlan(plan.id);
    setShowCreate(true);
  }
  function deletePlan(id){
    if(window.confirm("Delete this plan?")) setPlans(p=>p.filter(x=>x.id!==id));
  }

  const iStyle={padding:"8px 10px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:12,color:T.text,fontSize:13,fontFamily:"inherit",outline:"none",width:"100%",boxSizing:"border-box"};

  return (
    <div style={{background:T.glass,backdropFilter:"blur(24px) saturate(180%)",WebkitBackdropFilter:"blur(24px) saturate(180%)",border:`1px solid ${T.border}`,borderRadius:24,padding:"18px",boxShadow:`0 8px 32px ${T.shadow}`}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
        <div>
          <div style={{fontWeight:700,fontSize:15}}>Budget Plans</div>
          <div style={{fontSize:11,color:T.sub,marginTop:2}}>Apply a preset or create your own</div>
        </div>
        <button onClick={()=>{setEditPlan(null);setNewPlan({label:"",emoji:"📋",desc:"",vals:{food:0,transport:0,housing:0,health:0,entertain:0,shopping:0,education:0,savings:0,other:0}});setShowCreate(true);}}
          style={{padding:"7px 14px",borderRadius:12,border:`1px solid ${T.border}`,background:T.glass,color:T.accent,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>＋ New</button>
      </div>

      {/* Plan cards */}
      <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom: showCreate?14:0}}>
        {plans.map(plan=>(
          <div key={plan.id} style={{display:"flex",alignItems:"center",gap:10,padding:"12px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:16,transition:"border-color 0.2s"}}>
            <div style={{fontSize:22,flexShrink:0}}>{plan.emoji}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:700}}>{plan.label}</div>
              <div style={{fontSize:11,color:T.sub,marginTop:1}}>{plan.desc} · <strong style={{color:T.accent}}>{fmt(Object.values(plan.vals).reduce((s,v)=>s+v,0))}</strong>/mo</div>
            </div>
            <div style={{display:"flex",gap:6,flexShrink:0}}>
              <button onClick={()=>startEdit(plan)} style={{padding:"5px 10px",borderRadius:10,border:`1px solid ${T.border}`,background:T.glass,color:T.sub,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>✎</button>
              {!["tight","standard","comfort"].includes(plan.id)&&<button onClick={()=>deletePlan(plan.id)} style={{padding:"5px 10px",borderRadius:10,border:`1px solid ${T.red}44`,background:"rgba(248,113,113,0.08)",color:T.red,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>✕</button>}
              <button onClick={()=>setBudgets(plan.vals)} style={{padding:"5px 12px",borderRadius:10,border:"none",background:`linear-gradient(135deg,${T.accent}dd,${T.purple}bb)`,color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Apply</button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit form */}
      {showCreate&&(
        <div style={{marginTop:8,padding:"16px",background:T.glass,border:`1px solid ${T.accent}55`,borderRadius:18,display:"flex",flexDirection:"column",gap:10}}>
          <div style={{fontSize:14,fontWeight:800,color:T.accent}}>{editPlan?"Edit Plan":"Create Custom Plan"}</div>
          <div style={{display:"flex",gap:8}}>
            <input value={newPlan.emoji} onChange={e=>setNewPlan(p=>({...p,emoji:e.target.value}))} style={{width:48,padding:"9px",background:T.glass,border:`1px solid ${T.border}`,borderRadius:12,color:T.text,fontSize:20,textAlign:"center",fontFamily:"inherit",outline:"none"}} placeholder="📋"/>
            <input value={newPlan.label} onChange={e=>setNewPlan(p=>({...p,label:e.target.value}))} placeholder="Plan name…" style={{...iStyle,flex:1}}/>
          </div>
          <input value={newPlan.desc} onChange={e=>setNewPlan(p=>({...p,desc:e.target.value}))} placeholder="Short description…" style={iStyle}/>
          <div style={{fontSize:11,fontWeight:700,color:T.sub,textTransform:"uppercase",letterSpacing:"0.07em",marginTop:4}}>Set amounts per category</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {CATS.map(cat=>(
              <div key={cat.id}>
                <label style={{fontSize:11,fontWeight:600,color:T.sub,display:"block",marginBottom:3}}>{cat.icon} {cat.label}</label>
                <input type="number" value={newPlan.vals[cat.id]||""} onChange={e=>setNewPlan(p=>({...p,vals:{...p.vals,[cat.id]:parseFloat(e.target.value)||0}}))}
                  placeholder="0" style={iStyle}/>
              </div>
            ))}
          </div>
          <div style={{fontSize:12,color:T.accent,fontWeight:700,textAlign:"right"}}>
            Total: {fmt(Object.values(newPlan.vals).reduce((s,v)=>s+v,0))}/mo
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>{setShowCreate(false);setEditPlan(null);}} style={{flex:1,padding:"10px",borderRadius:12,border:`1px solid ${T.border}`,background:T.glass,color:T.sub,fontFamily:"inherit",fontWeight:700,cursor:"pointer"}}>Cancel</button>
            <button onClick={savePlan} style={{flex:1,padding:"10px",borderRadius:12,border:"none",background:`linear-gradient(135deg,${T.accent}dd,${T.purple}bb)`,color:"#fff",fontFamily:"inherit",fontWeight:700,cursor:"pointer"}}>{editPlan?"Save Changes":"Create Plan"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

