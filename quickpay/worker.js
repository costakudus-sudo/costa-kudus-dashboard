const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};
const json = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{...cors,"Content-Type":"application/json"}});
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Costa Kudus Tech QuickPay</title><style>
:root{color-scheme:dark;--bg:#081426;--panel:#10233d;--line:#203c5e;--blue:#1687ff;--muted:#9bb0ca}*{box-sizing:border-box}body{margin:0;background:linear-gradient(135deg,#071321,#0b1d34);color:#eef5ff;font:15px system-ui,Arial}main{max-width:1100px;margin:auto;padding:28px 18px}.top{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}.brand{font-size:22px;font-weight:800;letter-spacing:.3px}.brand span{color:#47a3ff}.muted{color:var(--muted)}.panel,.stat{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:20px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:22px 0}.stat strong{display:block;font-size:25px;margin-top:8px}.layout{display:grid;grid-template-columns:350px 1fr;gap:16px}.field{margin:13px 0}label{display:block;color:#c7d6e8;margin-bottom:7px;font-size:13px}input,select{width:100%;padding:12px;border-radius:9px;border:1px solid #315174;background:#08182b;color:white;font:inherit}button{background:var(--blue);color:white;border:0;padding:12px 16px;border-radius:9px;font-weight:700;cursor:pointer}button.secondary{background:#203b5b}button:disabled{opacity:.5}table{width:100%;border-collapse:collapse;min-width:600px}th,td{text-align:left;padding:12px;border-bottom:1px solid var(--line);font-size:13px}th{color:#a9bfd8}.tablewrap{overflow:auto}.status{font-weight:700}.success{color:#49d69a}.pending{color:#ffce69}.failed{color:#ff8585}.notice{padding:12px;border-radius:9px;background:#0a1a2d;margin-top:12px;white-space:pre-wrap}.hidden{display:none}.actions{display:flex;gap:8px;align-items:center}.small{font-size:12px}@media(max-width:800px){.layout{grid-template-columns:1fr}.grid{grid-template-columns:repeat(2,1fr)}main{padding:18px 12px}}</style></head><body><main>
<div class="top"><div><div class="brand"><span>COSTA KUDUS TECH</span> QuickPay</div><div class="muted">Mobile Money collection dashboard · GHS</div></div><div class="actions"><span id="who" class="muted small">Staff access</span><button id="logout" class="secondary hidden">Sign out</button></div></div>
<section id="login" class="panel" style="max-width:430px;margin:35px auto"><h2>Staff sign in</h2><p class="muted">Enter the dashboard password configured by the administrator.</p><div class="field"><label>Dashboard password</label><input id="password" type="password" autocomplete="current-password"></div><button id="loginBtn">Continue</button><div id="loginMsg" class="notice hidden"></div></section>
<div id="app" class="hidden"><div class="grid"><div class="stat"><span class="muted">Total collected</span><strong id="total">GH₵0.00</strong></div><div class="stat"><span class="muted">Successful</span><strong id="successful">0</strong></div><div class="stat"><span class="muted">Pending</span><strong id="pending">0</strong></div><div class="stat"><span class="muted">Failed</span><strong id="failed">0</strong></div></div>
<div class="layout"><section class="panel"><h2>Collect payment</h2><form id="chargeForm"><div class="field"><label>Customer MoMo number</label><input id="phone" placeholder="0241234567" inputmode="tel" required></div><div class="field"><label>Amount (GHS)</label><input id="amount" type="number" min="0.01" step="0.01" placeholder="50.00" required></div><div class="field"><label>Mobile Money network</label><select id="network"><option value="mtn">MTN MoMo</option><option value="vod">Telecel Cash</option><option value="atl">AirtelTigo Money</option></select></div><button id="chargeBtn" type="submit" style="width:100%">Send payment prompt</button></form><div id="chargeMsg" class="notice hidden"></div><p class="muted small">The customer approves the request on their own phone. Never ask for their MoMo PIN or OTP.</p></section>
<section class="panel"><div class="top"><div><h2 style="margin:0">Transaction history</h2><p class="muted small">Search by phone or reference</p></div><button class="secondary" id="refresh">Refresh</button></div><div class="field"><input id="search" placeholder="Search transactions..."></div><div class="tablewrap"><table><thead><tr><th>Date</th><th>Customer</th><th>Network</th><th>Amount</th><th>Status</th><th>Receipt</th></tr></thead><tbody id="rows"><tr><td colspan="6">No transactions yet</td></tr></tbody></table></div></section></div></div>
</main><script>
let token=sessionStorage.getItem("qptoken")||"";
const $=id=>document.getElementById(id), money=n=>"GH₵"+(Number(n||0)/100).toFixed(2);
async function api(path,opts={}){const r=await fetch(path,{...opts,headers:{"Content-Type":"application/json","Authorization":"Bearer "+token,...opts.headers}});const d=await r.json().catch(()=>({error:"Unexpected server response"}));if(!r.ok)throw Error(d.error||d.message||"Request failed");return d}
function showApp(){ $("login").classList.add("hidden");$("app").classList.remove("hidden");$("logout").classList.remove("hidden");$("who").textContent="Authenticated staff";load()}
function msg(id,s){$(id).textContent=s;$(id).classList.remove("hidden")}
$("loginBtn").onclick=async()=>{token=$("password").value;if(!token)return;try{await api("/api/transactions");sessionStorage.setItem("qptoken",token);showApp()}catch(e){token="";msg("loginMsg",e.message)}};
$("password").addEventListener("keydown",e=>{if(e.key==="Enter")$("loginBtn").click()});
$("logout").onclick=()=>{sessionStorage.removeItem("qptoken");token="";location.reload()};
async function load(){try{const d=await api("/api/transactions");const tx=d.transactions||[];const paid=tx.filter(x=>x.status==="success");$("total").textContent=money(paid.reduce((s,x)=>s+x.amount,0));$("successful").textContent=paid.length;$("pending").textContent=tx.filter(x=>x.status==="pending").length;$("failed").textContent=tx.filter(x=>x.status==="failed").length;render(tx)}catch(e){msg("chargeMsg",e.message)}}
function render(tx){const q=$("search").value.toLowerCase();const list=tx.filter(x=>(x.phone+x.reference+x.network).toLowerCase().includes(q));$("rows").innerHTML=list.length?list.map(x=>"<tr><td>"+new Date(x.created_at).toLocaleString()+"</td><td>"+x.phone+"</td><td>"+(({mtn:"MTN",vod:"Telecel",atl:"AirtelTigo"})[x.network]||x.network)+"</td><td>"+money(x.amount)+"</td><td class=\"status "+x.status+"\">"+x.status.toUpperCase()+"</td><td><button class=\"secondary\" onclick=\"receipt('"+x.reference+"')\">Print</button></td></tr>").join(""):'<tr><td colspan="6">No matching transactions</td></tr>'}
$("search").oninput=()=>load();$("refresh").onclick=load;
$("chargeForm").onsubmit=async e=>{e.preventDefault();$("chargeBtn").disabled=true;try{const d=await api("/api/charge",{method:"POST",body:JSON.stringify({phone:$("phone").value,amount:$("amount").value,network:$("network").value})});msg("chargeMsg",d.message||"Payment request sent. Ask the customer to approve on their phone.");$("chargeForm").reset();await load()}catch(e){msg("chargeMsg",e.message)}finally{$("chargeBtn").disabled=false}};
window.receipt=async ref=>{try{const d=await api("/api/transactions");const x=d.transactions.find(t=>t.reference===ref);if(!x)return;const w=window.open("","_blank");if(!w)return;w.document.write("<h2>Costa Kudus Tech</h2><h3>Payment receipt</h3><p>Reference: "+x.reference+"</p><p>Phone: "+x.phone+"</p><p>Network: "+x.network+"</p><p>Amount: "+money(x.amount)+"</p><p>Status: "+x.status+"</p><p>Date: "+new Date(x.created_at).toLocaleString()+"</p><p>Thank you for your payment.</p>");w.document.close();w.print()}catch(e){alert(e.message)}};
if(token)showApp();
</script></body></html>`;
export default {
 async fetch(request, env) {
  if(request.method==="OPTIONS") return new Response(null,{headers:cors});
  const url=new URL(request.url);
  if(url.pathname==="/" && request.method==="GET") return new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8"}});
  if(url.pathname==="/api/webhook" && request.method==="POST") return webhook(request,env);
  if(!env.ADMIN_PASSWORD || !env.PAYSTACK_SECRET_KEY) return json({error:"QuickPay is not configured. Add the required Worker secrets."},503);
  const auth=request.headers.get("Authorization")||"";
  if(auth!=="Bearer "+env.ADMIN_PASSWORD) return json({error:"Unauthorised. Sign in again."},401);
  if(url.pathname==="/api/transactions" && request.method==="GET"){
   const {results}=await env.DB.prepare("SELECT reference,phone,network,amount,status,created_at FROM transactions ORDER BY created_at DESC LIMIT 500").all();
   return json({transactions:results});
  }
  if(url.pathname==="/api/charge" && request.method==="POST"){
   let body;try{body=await request.json()}catch{return json({error:"Invalid request body"},400)}
   const phone=String(body.phone||"").replace(/[\s-]/g,"");
   const amount=Number(body.amount);
   const network=String(body.network||"");
   if(!/^(0\d{9}|233\d{9}|\+233\d{9})$/.test(phone))return json({error:"Enter a valid Ghana mobile number."},400);
   if(!Number.isFinite(amount)||amount<=0||amount>100000)return json({error:"Enter a valid amount between GHS 0.01 and GHS 100,000."},400);
   if(!["mtn","vod","atl"].includes(network))return json({error:"Choose a supported network."},400);
   const normalized=phone.startsWith("+")?phone.slice(1):phone.startsWith("0")?"233"+phone.slice(1):phone;
   const reference="CKT"+Date.now().toString(36).toUpperCase()+crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase();
   const pesewas=Math.round(amount*100);
   await env.DB.prepare("INSERT INTO transactions (reference,phone,network,amount,status,created_at) VALUES (?,?,?,?,?,?)").bind(reference,normalized,network,pesewas,"pending",new Date().toISOString()).run();
   const response=await fetch("https://api.paystack.co/charge",{method:"POST",headers:{"Authorization":"Bearer "+env.PAYSTACK_SECRET_KEY,"Content-Type":"application/json"},body:JSON.stringify({email:env.PAYSTACK_CUSTOMER_EMAIL||"costakudustech@gmail.com",amount:pesewas,currency:"GHS",reference,mobile_money:{phone:normalized,provider:network},metadata:{business:"Costa Kudus Tech",reference}})});
   const result=await response.json().catch(()=>({}));
   if(!response.ok||!result.status){await env.DB.prepare("UPDATE transactions SET status='failed' WHERE reference=?").bind(reference).run();return json({error:result.message||"Paystack could not start this payment."},400)}
   return json({reference,message:result.data?.display_text||"Payment prompt initiated. Customer must approve on their phone."});
  }
  return json({error:"Not found"},404);
 }
};
async function webhook(request,env){
 const raw=await request.text();const signature=request.headers.get("x-paystack-signature")||request.headers.get("paystack-signature")||"";
 const secret=env.PAYSTACK_WEBHOOK_SECRET||env.PAYSTACK_SECRET_KEY;
 if(!secret)return json({error:"Webhook secret is not configured"},503);
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-512"},false,["sign"]);
 const digest=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(raw));
 const expected=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("");
 if(signature!==expected)return json({error:"Invalid signature"},401);
 let event;try{event=JSON.parse(raw)}catch{return json({error:"Invalid JSON"},400)}
 if(event.event==="charge.success"&&event.data?.reference){
  await env.DB.prepare("UPDATE transactions SET status='success' WHERE reference=? AND amount=?").bind(event.data.reference,event.data.amount).run();
 }else if(event.data?.reference && ["charge.failed","charge.abandoned"].includes(event.event)){
  await env.DB.prepare("UPDATE transactions SET status='failed' WHERE reference=?").bind(event.data.reference).run();
 }
 return json({received:true});
}
