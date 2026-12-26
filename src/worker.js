const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
const t=(v,n=200)=>String(v||"").trim().slice(0,n);

async function inv(id,env){const get=()=>env.DB.prepare("SELECT tok FROM orders WHERE id=?").bind(id).first();let r=await get();if(!r)return "";
if(!r.tok){const n=Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>x.toString(16).padStart(2,"0")).join("");await env.DB.prepare("UPDATE orders SET tok=? WHERE id=? AND tok IS NULL").bind(n,id).run();r=await get()}
return "/inv/"+id+"-"+r.tok.slice(0,8)}
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
function draw(o){
let D=null,sent=false;const N=window.WaselNative;
if(o.draft){try{D=JSON.parse(localStorage.getItem("wasel_draft"))}catch(x){}if(!D){location.replace("/");return}if(D.inv){location.replace(D.inv+"?new=1");return}Object.assign(o,D.data)}
const cv=document.getElementById("c"),x=cv.getContext("2d");
const n=o.items.length,H=Math.max(1152,720+n*76);cv.width=864;cv.height=H;
const fmt=v=>v===""?"":Number(v).toLocaleString("en-US")+" "+o.currency;
const say=(t,px,y,al,size,bold,col,max)=>{x.font=(bold?"700 ":"")+size+"px Alexandria,Tahoma,sans-serif";x.direction="rtl";x.textAlign=al;x.textBaseline="middle";x.fillStyle=col||"#1e2229";x.fillText(String(t),px,y,max)};
const box=(px,y,w,h,f)=>{if(f){x.fillStyle=f;x.fillRect(px,y,w,h)}x.strokeStyle="#d5dbd8";x.strokeRect(px,y,w,h)};
function paint(logo){
x.fillStyle="#fff";x.fillRect(0,0,864,H);
say(o.id===""?"فاتورة أولية":"رقم الفاتورة: #"+o.id,306,112,"right",24);
say("التاريخ والوقت:",306,150,"right",24);
say(o.date,306,184,"right",24,false,null,290);
say("اسم العميل: "+o.name,306,222,"right",24,false,null,270);

say("العنوان: "+o.address,792,305,"right",20,false,null,720);
if(logo){const t=document.createElement("canvas");t.width=logo.width;t.height=logo.height;const g=t.getContext("2d");g.drawImage(logo,0,0);const d=g.getImageData(0,0,t.width,t.height).data;let l=t.width,r=0,u=t.height,b=0;for(let j=0;j<t.height;j++)for(let i=0;i<t.width;i++){const p=(j*t.width+i)*4;if(d[p+3]>20&&d[p]+d[p+1]+d[p+2]<735){l=Math.min(l,i);r=Math.max(r,i);u=Math.min(u,j);b=Math.max(b,j)}}
if(r>l&&b>u){const w=r-l+1,h=b-u+1,s=Math.min(190/w,190/h);x.drawImage(t,l,u,w,h,792-w*s,60,w*s,h*s)}}else say("__BRAND__",792,150,"right",56,true,"#047857");
x.fillStyle="#d5dbd8";x.fillRect(72,330,720,2);
const W=[132,152,92,298,46];
const row=(c,y,head)=>{let px=72;c.forEach((v,i)=>{box(px,y,W[i],76,head?"#19b77c":null);const name=i==3&&!head;say(v,name?px+W[i]-14:px+W[i]/2,y+38,name?"right":"center",head?23:20,head,head?"#fff":null,W[i]-12);px+=W[i]})};
row(["الإجمالي","سعر الوحدة","الكمية","اسم المنتج","م"],355,true);
o.items.forEach((r,i)=>row([fmt(r[3]),fmt(r[2]),r[1],r[0],i+1],431+i*76));
let y=431+n*76+58;const sub=o.items.every(r=>r[3]!=="")?Math.round(o.items.reduce((s,r)=>s+r[3],0)*100)/100:o.total;
[["المجموع الفرعي:",sub],["أجور التوصيل:",o.fee],["الإجمالي النهائي:",o.total]].forEach((r,i)=>{const f=i==2?"#e3f6ed":null;box(72,y,170,69,f);box(242,y,240,69,f);say(fmt(r[1]),157,y+35,"center",20,i==2,null,146);say(r[0],462,y+35,"right",21,i==2,null,200);y+=69});
say("شكراً لتسوقكم من __STORE__",432,H-64,"center",22);
}
const done=()=>{document.getElementById("pic").src=cv.toDataURL("image/png");cv.style.display="none";if(sb)sb.disabled=document.getElementById("dl").disabled=false;if(!N&&location.search.indexOf("new=1")<0)save()};
const start=()=>{if(!o.logo){paint();done();return}const i=new Image();i.onload=()=>{paint(i);done()};i.onerror=()=>{paint();done()};i.src=o.logo};
(document.fonts?Promise.all([document.fonts.load("20px Alexandria","__BRAND__"),document.fonts.load("700 20px Alexandria","__BRAND__")]):Promise.resolve()).then(start,start);
const fname=()=>"invoice-"+(o.id||"preview");
const save=()=>{if(N){N.saveImage(cv.toDataURL("image/png"),fname()).then(()=>alert("تم حفظ الفاتورة في معرض الصور ✓"),()=>alert("تعذر حفظ الصورة"));return}const l=document.createElement("a");l.href=cv.toDataURL("image/png");l.download="invoice-"+(o.id||"preview")+".png";l.click()};
document.getElementById("dl").onclick=save;
let sb=null;if(N){const dl=document.getElementById("dl");dl.textContent="حفظ في معرض الصور";sb=document.createElement("button");sb.textContent="مشاركة الفاتورة (واتساب)";sb.disabled=dl.disabled=true;dl.after(sb);sb.onclick=()=>N.shareImage(cv.toDataURL("image/png"),fname()).catch(x=>{if(!/cancel/i.test(String(x&&x.message)))alert("تعذرت المشاركة")})}
const send=path=>{if(!o.wa){alert("رقم خدمة العملاء غير مضاف بعد");return}const first=String(o.name).trim().split(" ")[0],girls="أمل امل سارة ساره نور مريم فاطمة فاطمه زينب ريم شام هبة هبه آية ايه جودي روان دينا ليلى ليلي يارا لينا رنا دانا علا مها سلمى سمر حلا غزل بيسان شهد رغد سديم تولين ملك هديل إسراء اسراء إيمان ايمان عبير رشا منى هدى ندى ملاك جنى تالا لمى".split(" "),boys="حمزة حمزه أسامة اسامة أسامه اسامه قتيبة قتيبه طلحة طلحه عبيدة عبيده معاوية معاويه حذيفة حذيفه".split(" "),face=girls.includes(first)||(first.endsWith("ة")&&!boys.includes(first))?"👩":"👨",t=["🛍️ *طلب جديد #"+o.id+" - __STORE__*","🕒 *التاريخ والوقت:* "+o.date,"",face+" *الاسم:* "+o.name,"🏠 *العنوان:* "+o.address,...(o.map?["*الموقع على الخريطة:* "+o.map]:[]),"","📦 *المنتجات:*",...o.items.map(r=>"• "+r[0]+(r[2]===""?"":" (الكمية: "+r[1]+") — "+r[3]+" "+o.currency)),"","🚚 *أجور التوصيل:* "+o.fee+" "+o.currency,"💰 *الإجمالي النهائي:* "+o.total+" "+o.currency,"","🧾 *رابط الفاتورة المصورة:*",location.origin+path].join(String.fromCharCode(10));location.href="https://api.whatsapp.com/send?phone="+o.wa+"&text="+encodeURIComponent(t)};
const wait=(p,ms)=>Promise.race([p,new Promise(ok=>setTimeout(ok,ms))]);
const clearCart=()=>{let s={};try{s=JSON.parse(localStorage.getItem("wasel"))||{}}catch(x){}s.cart={};s.t=Math.max(Date.now(),(s.t||0)+1);try{localStorage.setItem("wasel",JSON.stringify(s))}catch(x){}return new Promise(ok=>{try{const q=indexedDB.open("wasel",1);q.onupgradeneeded=()=>q.result.createObjectStore("s");q.onerror=()=>ok();q.onsuccess=()=>{try{const tx=q.result.transaction("s","readwrite");tx.objectStore("s").put(s,"s");tx.oncomplete=tx.onerror=tx.onabort=()=>{q.result.close();ok()}}catch(x){ok()}}}catch(x){ok()}})};
const subscribe=async inv=>{try{if(Notification.permission!="granted")return;const reg=await navigator.serviceWorker.ready,k=(await(await fetch("/api/push/key",{method:"POST",body:"{}"})).json()).key,opt={userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(k.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))};let s;try{s=await reg.pushManager.subscribe(opt)}catch(x){await(await reg.pushManager.getSubscription()).unsubscribe();s=await reg.pushManager.subscribe(opt)}await fetch("/api/push",{method:"POST",body:JSON.stringify({inv,sub:s.toJSON()})})}catch(x){}};
const sh=document.getElementById("sh");
sh.onclick=async()=>{
if(!o.draft){send(location.pathname);return}
if(!o.wa){send("");return}
if(D.inv){send(D.inv);return}
sh.disabled=true;
try{
const res=await fetch("/api/order",{method:"POST",body:JSON.stringify(Object.assign({},D.body,{confirm:true,expect:o.total}))}),j=await res.json();
if(!res.ok)throw Error(j.error);
D.inv=j.inv;o.id=j.id;o.date=j.dateTime;
try{localStorage.setItem("wasel_draft",JSON.stringify(D));let l=[];try{l=JSON.parse(localStorage.getItem("wasel_orders"))||[]}catch(x){}localStorage.setItem("wasel_orders",JSON.stringify([{id:j.id,inv:j.inv,total:D.total,date:new Date().toLocaleDateString("en-GB"),dateTime:j.dateTime}].concat(l).slice(0,30)))}catch(x){}
await wait(clearCart(),800);await wait(N?N.register(j.inv):subscribe(j.inv),4000);
sent=true;sh.disabled=false;send(j.inv);
}catch(x){sh.disabled=false;alert(x instanceof TypeError?"تعذر الاتصال، تحقق من الإنترنت وحاول مرة أخرى":x.message)}};
const back=()=>{if(sent&&D.inv)location.replace(D.inv+"?new=1")};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)back()});
addEventListener("pageshow",e=>{if(e.persisted&&D&&D.inv)location.replace(D.inv+"?new=1")});
if(!N||location.search.indexOf("new=1")<0)document.getElementById(location.search.indexOf("new=1")<0?"sh":"dl").style.display="none";if(N)document.getElementById("dl").style.display="";if(location.search.indexOf("new=1")<0)document.getElementById("nt").style.display="none";
}
function page(o,s,origin){
let d=[];try{d=JSON.parse(o.detail)||[]}catch(e){}
let wa=String(s.whatsapp||"").replace(/\D/g,"").replace(/^0+/,"");if(wa.length==9&&wa[0]=="9")wa="963"+wa;
const data=JSON.stringify({draft:!!o.draft,id:o.id,date:syDateTime(o.created),name:o.name,phone:o.phone,address:o.address,map:o.map||"",fee:o.fee!=null?o.fee:(d.length?Math.round((o.total-d.reduce((x,r)=>x+r[3],0))*100)/100:0),currency:o.currency,total:o.total,items:d.length?d:[[o.items,"","",""]],logo:s.logo||"",wa}).replace(/</g,"\\u003c");
return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><script>if(["__HOST__"].indexOf(location.hostname)<0){document.documentElement.innerHTML="<meta charset=utf-8><h2 dir=rtl>هذا النظام محمي بحقوق الملكية ل__STORE__</h2>";window.stop()}</script><script>'+NATIVE+'</script><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;700&display=swap" rel="stylesheet"><style>body{font-family:Alexandria,Tahoma,sans-serif;margin:0 auto;max-width:600px;padding:12px;background:#eef3f1;text-align:center}canvas{width:100%;background:#fff}button,a{font:inherit;display:block;width:100%;padding:14px;margin:8px 0;border:0;border-radius:10px;background:#047857;color:#fff;text-decoration:none;box-sizing:border-box}a{background:#fff;color:#047857}img{width:100%}#nt{background:#f0fdf4;border:1px solid #a7e0c4;border-radius:10px;padding:12px;margin:8px 0;color:#14532d;font-size:1rem;line-height:1.8}#dl{font-size:1.25rem;font-weight:700;padding:18px}</style></head><body><button id="dl">حفظ صورة الفاتورة</button><button id="sh">أرسل الطلب لخدمة العملاء</button><div id="nt">ملاحظة: يُعتمد الطلب ويُجهز للتوصيل فور إرسال هذه الرسالة إلينا عبر واتساب.</div><canvas id="c"></canvas><img id="pic" alt="صورة الفاتورة"><scr'+'ipt>document.title="فاتورة '+o.id+'";('+draw.toString()+')('+data+')</scr'+'ipt></body></html>';
}
function xlsx(o){
let d=[];try{d=JSON.parse(o.detail)||[]}catch(e){}
const cell=(v,s)=>typeof v=="number"?'<c s="'+s+'"><v>'+v+'</v></c>':'<c s="'+s+'" t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';
const row=(c,s)=>"<row>"+c.map(v=>cell(v,s)).join("")+"</row>";
const items=d.length?d.map((r,i)=>[i+1,r[0],r[1],r[2],r[3]]):[[1,o.items,"","",o.total]];
const rows=row(["__STORE__ - فاتورة رقم "+o.id],3)+row(["التاريخ والوقت",syDateTime(o.created)],0)+row(["الزبون",o.name],0)+row(["الموبايل",o.phone],0)+row(["العنوان",o.address],0)+row([""],0)+row(["م","المنتج","الكمية","سعر القطعة","الإجمالي"],2)+items.map(r=>row(r,1)).join("")+row(["","المجموع الكلي ("+o.currency+")","","",o.total],2);
const ns='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"',rel="http://schemas.openxmlformats.org/officeDocument/2006/relationships",pk="http://schemas.openxmlformats.org/package/2006/",ct="application/vnd.openxmlformats-officedocument.spreadsheetml.";
const side=n=>"<"+n+' style="thin"/>';
return zip([
["[Content_Types].xml",'<Types xmlns="'+pk+'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+ct+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+ct+'worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="'+ct+'styles+xml"/></Types>'],
["_rels/.rels",'<Relationships xmlns="'+pk+'relationships"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
["xl/workbook.xml",'<workbook '+ns+' xmlns:r="'+rel+'"><sheets><sheet name="فاتورة" sheetId="1" r:id="rId1"/></sheets></workbook>'],
["xl/_rels/workbook.xml.rels",'<Relationships xmlns="'+pk+'relationships"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>'],
["xl/styles.xml",'<styleSheet '+ns+'><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE3F6ED"/></patternFill></fill></fills><borders count="2"><border/><border>'+["left","right","top","bottom"].map(side).join("")+'</border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf/><xf borderId="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>'],
["xl/worksheets/sheet1.xml",'<worksheet '+ns+'><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews><cols>'+[10,34,10,14,16].map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join("")+'</cols><sheetData>'+rows+'</sheetData><pageMargins left="0.5" right="0.5" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" fitToHeight="0"/></worksheet>']
]);
}
function zip(files){
const enc=new TextEncoder(),out=[],dir=[];let off=0,dl=0;
const crc=b=>{let c=-1;for(const x of b){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^(0xEDB88320&-(c&1))}return(c^-1)>>>0};
for(const [name,data] of files){
const n=enc.encode(name),b=enc.encode(data),sum=crc(b);
const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,33,true);h.setUint32(14,sum,true);h.setUint32(18,b.length,true);h.setUint32(22,b.length,true);h.setUint16(26,n.length,true);
const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint16(14,33,true);c.setUint32(16,sum,true);c.setUint32(20,b.length,true);c.setUint32(24,b.length,true);c.setUint16(28,n.length,true);c.setUint32(42,off,true);
out.push(h.buffer,n,b);dir.push(c.buffer,n);off+=30+n.length+b.length;dl+=46+n.length;
}
const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,dl,true);e.setUint32(16,off,true);
return new Blob([...out,...dir,e.buffer]);
}
const ICONS=__ICONS__;
const LOGO=__LOGO__;
const NATIVE=__NATIVE_STRING__;
// ---------- OneSignal (مفتاح REST سرّ في Cloudflare ولا يصل للتطبيقات) ----------
const OS_APP="__OS_APP_ID__",OS_ADMIN_APP="__OS_ADMIN_APP_ID__";
const OS_ID=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
async function osSend(key,appId,target,title,body){
if(!key){console.log("onesignal: ONESIGNAL_API_KEY غير مضاف");return false}
try{const r=await fetch("https://api.onesignal.com/notifications",{method:"POST",headers:{authorization:"Key "+key,"content-type":"application/json"},body:JSON.stringify({app_id:appId,target_channel:"push",headings:{en:title,ar:title},contents:{en:body,ar:body},priority:10,...target})});
const j=await r.json().catch(()=>({}));if(!r.ok||j.errors)console.log("onesignal",r.status,JSON.stringify(j.errors||j));return r.ok&&!!j.id}catch(e){console.log("onesignal",String(e));return false}}
const adminKey=env=>env.ONESIGNAL_ADMIN_API_KEY||env.ONESIGNAL_API_KEY;
async function notifyAdminsApp(env,db,id,total){const ids=(await db.prepare("SELECT sub FROM admin_os").all()).results.map(r=>r.sub);if(ids.length)await osSend(adminKey(env),OS_ADMIN_APP,{include_subscription_ids:ids},"طلب جديد #"+id,"الإجمالي: "+total)}
const enc8=new TextEncoder();
const toB=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const frB=s=>Uint8Array.from(atob(String(s).replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const join=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const PUSH_HOSTS=/(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com|push\.hicloud\.com|dbankcloud\.(com|cn))$/;
async function vapid(db){const get=()=>db.prepare("SELECT pub,priv FROM vapid WHERE id=1").first();let r=await get();if(r)return r;
const k=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
await db.prepare("INSERT OR IGNORE INTO vapid(id,pub,priv) VALUES(1,?,?)").bind(toB(await crypto.subtle.exportKey("raw",k.publicKey)),JSON.stringify(await crypto.subtle.exportKey("jwk",k.privateKey))).run();return await get()}
async function hkdf(salt,ikm,info,len){const k=await crypto.subtle.importKey("raw",ikm,"HKDF",false,["deriveBits"]);return new Uint8Array(await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-256",salt,info},k,len*8))}
async function webPush(v,sub,data,origin){
const ua=frB(sub.p256dh),auth=frB(sub.auth);
const eph=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
const as=new Uint8Array(await crypto.subtle.exportKey("raw",eph.publicKey));
const uaKey=await crypto.subtle.importKey("raw",ua,{name:"ECDH",namedCurve:"P-256"},false,[]);
const shared=new Uint8Array(await crypto.subtle.deriveBits({name:"ECDH",public:uaKey},eph.privateKey,256));
const ikm=await hkdf(auth,shared,join(enc8.encode("WebPush: info\0"),ua,as),32),salt=crypto.getRandomValues(new Uint8Array(16));
const cek=await hkdf(salt,ikm,enc8.encode("Content-Encoding: aes128gcm\0"),16),nonce=await hkdf(salt,ikm,enc8.encode("Content-Encoding: nonce\0"),12);
const key=await crypto.subtle.importKey("raw",cek,"AES-GCM",false,["encrypt"]);
const sealed=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:nonce},key,join(enc8.encode(JSON.stringify(data)),new Uint8Array([2]))));
const body=join(salt,new Uint8Array([0,0,16,0,as.length]),as,sealed);
const part=o=>toB(enc8.encode(JSON.stringify(o)));
const unsigned=part({typ:"JWT",alg:"ES256"})+"."+part({aud:new URL(sub.endpoint).origin,exp:Math.floor(Date.now()/1000)+43200,sub:origin});
const sk=await crypto.subtle.importKey("jwk",JSON.parse(v.priv),{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
const jwt=unsigned+"."+toB(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},sk,enc8.encode(unsigned)));
return fetch(sub.endpoint,{method:"POST",headers:{authorization:"vapid t="+jwt+", k="+v.pub,"content-encoding":"aes128gcm","content-type":"application/octet-stream",ttl:"86400",urgency:"high"},body,signal:AbortSignal.timeout(8000)})}
async function notifyOrder(env,db,id,status,origin,eventId,when){
const subs=(await db.prepare("SELECT endpoint,p256dh,auth FROM push_subs WHERE order_id=?").bind(id).all()).results;
const apps=(await db.prepare("SELECT sub FROM order_os WHERE order_id=?").bind(id).all()).results.map(r=>r.sub);const out={total:subs.length+apps.length,sent:0};if(!out.total)return out;
const n="طلبك رقم #"+id,msg={"جديد":n+" تم استلامه.","قيد التجهيز":n+" قيد التجهيز الآن.","قيد التوصيل":n+" خرج للتوصيل وسيصلك قريباً 🚚","تم التسليم":n+" تم تسليمه. شكراً لتسوقكم من __BRAND__ ✨","ملغي":"نعتذر منك، تم إلغاء "+n+"."}[status]||n+": "+status;
const ord=status=="تم التسليم"?await db.prepare("SELECT name,address FROM orders WHERE id=?").bind(id).first():null;
const text=ord&&String(ord.address||"").startsWith("استلام من المتجر")?"إلى: "+ord.name+" (طلب #"+id+") — مرحباً، تم تسليم طلبك من __STORE__ بنجاح. شكراً لتسوقكم معنا!":msg;
if(apps.length&&await osSend(env.ONESIGNAL_API_KEY,OS_APP,{include_subscription_ids:apps},"__STORE__",text))out.sent+=apps.length;
const v=subs.length?await vapid(db):null;
await Promise.all(subs.map(async s=>{try{const r=await webPush(v,s,{title:"__STORE__",body:text+"\n"+when,tag:"order-"+id+"-"+eventId},origin);if(r.ok)out.sent++;else{console.log("push",r.status,await r.text());if(r.status==404||r.status==410)await db.prepare("DELETE FROM push_subs WHERE endpoint=?").bind(s.endpoint).run()}}catch(e){console.log("push",String(e))}}));
return out}
const PUSH_SW=`
let badgeQ=Promise.resolve();
function bumpBadge(d){return badgeQ=badgeQ.then(async()=>{const c=await caches.open("wasel-badge"),get=async k=>{const r=await c.match("/__badge/"+k);return r?r.json():null};let n=(await get("c"))||0,a=(await get("a"))||[];if(d.admin){if(!a.includes(d.id))a.push(d.id)}else n++;await c.put("/__badge/c",new Response(JSON.stringify(n)));await c.put("/__badge/a",new Response(JSON.stringify(a)));if(self.navigator.setAppBadge)await self.navigator.setAppBadge(n+a.length)}).catch(()=>{})}
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(x){}e.waitUntil(Promise.all([self.registration.showNotification(d.title||"__STORE__",{body:d.body||"تم تحديث حالة طلبك",tag:d.tag,renotify:!!d.tag&&!d.admin,icon:"/icon-192.png?v=__ASSET_V__",dir:"rtl",lang:"ar",vibrate:[200,100,200]}),bumpBadge(d)]).then(()=>clients.matchAll({type:"window",includeUncontrolled:true})).then(l=>l.forEach(c=>c.postMessage(d.admin?"admin":"refresh"))))});
self.addEventListener("notificationclick",e=>{e.notification.close();const adm=String(e.notification.tag).startsWith("admin-");e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{const c=l.find(c=>{const u=new URL(c.url);return u.pathname=="/"&&(u.hash=="#admin")==adm});if(c){c.postMessage(adm?"admin-orders":"orders");return c.focus()}return clients.openWindow(adm?"/#admin":"/?orders")}))});`;
let migrated=false;
async function migrate(db){if(migrated)return;
await db.prepare("CREATE TABLE IF NOT EXISTS visits(day TEXT PRIMARY KEY,n INTEGER NOT NULL DEFAULT 0)").run();
try{await db.prepare("ALTER TABLE products ADD COLUMN badge TEXT DEFAULT ''").run()}catch(e){if(!/duplicate column/i.test(String(e&&e.message)))throw e}
await db.prepare("CREATE TABLE IF NOT EXISTS vapid(id INTEGER PRIMARY KEY,pub TEXT NOT NULL,priv TEXT NOT NULL)").run();
await db.prepare("CREATE TABLE IF NOT EXISTS admin_subs(endpoint TEXT PRIMARY KEY,p256dh TEXT NOT NULL,auth TEXT NOT NULL)").run();
await db.prepare("CREATE TABLE IF NOT EXISTS push_subs(order_id INTEGER NOT NULL,endpoint TEXT NOT NULL,p256dh TEXT NOT NULL,auth TEXT NOT NULL,PRIMARY KEY(order_id,endpoint))").run();
await db.prepare("CREATE TABLE IF NOT EXISTS order_events(id INTEGER PRIMARY KEY AUTOINCREMENT,order_id INTEGER NOT NULL,status TEXT NOT NULL,created INTEGER NOT NULL)").run();
await db.prepare("CREATE TABLE IF NOT EXISTS order_os(order_id INTEGER NOT NULL,sub TEXT NOT NULL,PRIMARY KEY(order_id,sub))").run();
await db.prepare("CREATE TABLE IF NOT EXISTS admin_os(sub TEXT PRIMARY KEY)").run();
migrated=true}
const syDateTime=value=>{const raw=String(value||"").trim(),normalized=raw.includes("T")?raw:raw.replace(" ","T"),ms=Date.parse(/[zZ]|[+-]\d\d:\d\d$/.test(normalized)?normalized:normalized+"Z");if(!Number.isFinite(ms))return raw;const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Damascus",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h12"}).formatToParts(ms).map(x=>[x.type,x.value]));return p.year+"/"+p.month+"/"+p.day+" - "+p.hour+":"+p.minute+" "+(p.dayPeriod==="pm"?"م":"ص")};
const syDay=ms=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Damascus",year:"numeric",month:"2-digit",day:"2-digit"}).format(ms);
async function visitStats(db){return await db.prepare("SELECT coalesce(sum(CASE WHEN day=? THEN n END),0) today,coalesce(sum(CASE WHEN day=? THEN n END),0) yesterday,coalesce(sum(n),0) total FROM visits").bind(syDay(Date.now()),syDay(Date.now()-864e5)).first()}
async function notifyAdmins(db,id,total,origin){try{const subs=(await db.prepare("SELECT endpoint,p256dh,auth FROM admin_subs").all()).results;if(!subs.length)return;const v=await vapid(db);await Promise.all(subs.map(async s=>{try{const r=await webPush(v,s,{admin:1,id,title:"طلب جديد #"+id,body:"الإجمالي: "+total,tag:"admin-order-"+id},origin);if(r.status==404||r.status==410)await db.prepare("DELETE FROM admin_subs WHERE endpoint=?").bind(s.endpoint).run()}catch(e){console.log("push",String(e))}}))}catch(e){console.log("push",String(e))}}
export default{async fetch(req,env,ctx){
const u=new URL(req.url),db=env.DB;
if(["__HOST__"].indexOf(u.hostname)<0)return new Response("هذا النظام محمي بحقوق الملكية ل__STORE__",{status:403,headers:{"content-type":"text/plain;charset=utf-8"}});
const q=(s,...v)=>db.prepare(s).bind(...v);
const all=async s=>(await q(s).all()).results;
const settings=async()=>({...Object.fromEntries((await all("SELECT * FROM settings")).map(r=>[r.k,r.v])),logo:LOGO});
try{
if(u.pathname=="/")return new Response(HTML,{headers:{"content-type":"text/html;charset=utf-8"}});
if(u.pathname=="/manifest.json")return new Response("{\"id\":\"/\",\"name\":\"__BRAND__ | متجر إلكتروني\",\"short_name\":\"__BRAND__\",\"start_url\":\"/\",\"scope\":\"/\",\"display\":\"standalone\",\"dir\":\"rtl\",\"lang\":\"ar\",\"theme_color\":\"#047857\",\"background_color\":\"#FFFFFF\",\"icons\":[{\"src\":\"/icon-192.png?v=__ASSET_V__\",\"sizes\":\"192x192\",\"type\":\"image/png\",\"purpose\":\"any\"},{\"src\":\"/icon-512.png?v=__ASSET_V__\",\"sizes\":\"512x512\",\"type\":\"image/png\",\"purpose\":\"any\"}]}",{headers:{"content-type":"application/manifest+json;charset=utf-8","cache-control":"no-cache"}});
if(u.pathname=="/apple-touch-icon.png"){const d=ICONS.iap;if(!d)return new Response("",{status:404});return new Response(Uint8Array.from(atob(d.split(",")[1]),c=>c.charCodeAt(0)),{headers:{"content-type":"image/png","cache-control":"public,max-age=3600"}})}
if(u.pathname=="/sw.js"){let h=0;for(let i=0;i<HTML.length;i++)h=(h*31+HTML.charCodeAt(i))|0;return new Response("const VERSION="+h+";"+String.fromCharCode(10)+"self.addEventListener(\"install\",e=>self.skipWaiting());\nself.addEventListener(\"activate\",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=\"wasel-v2\"&&n!=\"wasel-badge\").map(n=>caches.delete(n)))).then(()=>clients.claim())));\nself.addEventListener(\"fetch\",e=>{const r=e.request,u=new URL(r.url);if(r.method!=\"GET\")return;\nconst font=u.hostname==\"fonts.googleapis.com\"||u.hostname==\"fonts.gstatic.com\",own=u.origin==location.origin&&(u.pathname==\"/\"||u.pathname==\"/api/data\"||/\\.(css|js)$/.test(u.pathname));\nif(!font&&!own)return;\ne.respondWith(caches.open(\"wasel-v2\").then(async c=>{try{const res=await(own?fetch(r.url,{cache:\"no-store\"}):fetch(r));if(res.ok||res.type==\"opaque\")c.put(r,res.clone());return res}catch(x){const hit=await c.match(r);if(hit)return hit;throw x}}))});"+PUSH_SW,{headers:{"content-type":"text/javascript;charset=utf-8","cache-control":"no-store"}})}
if(u.pathname=="/icon-192.png"||u.pathname=="/icon-512.png"){const k=u.pathname=="/icon-192.png"?"i192":"i512",d=ICONS[k];if(!d)return new Response("",{status:404});return new Response(Uint8Array.from(atob(d.split(",")[1]),c=>c.charCodeAt(0)),{headers:{"content-type":"image/png","cache-control":"public,max-age=3600"}})}
if(u.pathname=="/og.png"){const s=await settings(),d=ICONS.i512;if(!d)return new Response("",{status:404});const [meta,b64]=d.split(",");return new Response(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),{headers:{"content-type":meta.slice(5).split(";")[0],"cache-control":"public,max-age=3600"}})}
if(u.pathname=="/draft")return new Response(page({id:"",draft:true,created:new Date().toISOString(),name:"",phone:"",address:"",map:"",fee:0,total:0,currency:"",items:"",detail:"[]"},await settings()),{headers:{"content-type":"text/html;charset=utf-8","cache-control":"no-store"}});
if(u.pathname.startsWith("/inv/")){const id=parseInt(u.pathname.slice(5),10)||0;const o=await q("SELECT * FROM orders WHERE id=?",id).first();if(!o||await inv(id,env)!=u.pathname)return new Response("Not found",{status:404});if(/^WhatsApp/i.test(req.headers.get("user-agent")||""))return new Response("<!doctype html>",{headers:{"content-type":"text/html;charset=utf-8","cache-control":"no-store"}});return new Response(page(o,await settings(),u.origin),{headers:{"content-type":"text/html;charset=utf-8","cache-control":"no-store"}})}
if(u.pathname=="/invoice"){const id=Number(u.searchParams.get("id"))||0;const o=await q("SELECT * FROM orders WHERE id=?",id).first();if(!o||!o.tok||u.searchParams.get("t")!==o.tok)return new Response("Not found",{status:404});if(u.searchParams.get("x"))return new Response(xlsx(o),{headers:{"content-type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","content-disposition":"attachment; filename=invoice-"+o.id+".xlsx","cache-control":"no-store"}});return Response.redirect(u.origin+await inv(id,env),302)}
if(u.pathname.startsWith("/api/"))await migrate(db);
if(u.pathname=="/api/data")return J({cats:await all("SELECT * FROM cats"),products:await all("SELECT * FROM products ORDER BY id DESC"),set:await settings().then(s=>(delete s.og,delete s.i192,delete s.i512,delete s.iap,s))});
if(req.method!="POST")return J({error:"غير موجود"},404);
if(u.pathname=="/api/visit"){await q("INSERT INTO visits(day,n) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET n=n+1",syDay(Date.now())).run();return J({ok:true})}
const b=await req.json();
if(u.pathname=="/api/push/key")return J({key:(await vapid(db)).pub});
if(u.pathname=="/api/push"||u.pathname=="/api/status"){
 const body=b||{};
 const owner=async v=>{const m=/^\/inv\/(\d+)-([0-9a-f]{8})$/.exec(String(v));if(!m)return null;const o=await q("SELECT id,tok,status FROM orders WHERE id=?",Number(m[1])).first();return o&&o.tok&&o.tok.slice(0,8)==m[2]?o:null};
 if(u.pathname=="/api/status"){const out={},log={};for(const v of (Array.isArray(body.invs)?body.invs:[]).slice(0,30)){const o=await owner(v);if(o){out[v]=o.status;log[v]=(await q("SELECT status,created FROM order_events WHERE order_id=? ORDER BY id",o.id).all()).results.map(x=>({s:x.status,d:syDateTime(new Date(x.created).toISOString())}))}}out._log=log;return J(out)}
 if(body.os){const o=await owner(body.inv);if(!o||!OS_ID.test(body.os))return J({error:"اشتراك غير صالح"},400);await q("INSERT OR IGNORE INTO order_os(order_id,sub) VALUES(?,?)",o.id,body.os).run();return J({ok:true})}
 const o=await owner(body.inv),s=body.sub||{},k=s.keys||{};let host="";try{const e=new URL(s.endpoint);if(e.protocol=="https:")host=e.hostname}catch(x){}
 if(!o||!PUSH_HOSTS.test(host)||String(s.endpoint).length>1000||!/^[\w-]{87}=?$/.test(k.p256dh)||!/^[\w-]{22}(==)?$/.test(k.auth))return J({error:"اشتراك غير صالح"},400);
 await q("INSERT OR REPLACE INTO push_subs(order_id,endpoint,p256dh,auth) VALUES(?,?,?,?)",o.id,s.endpoint,k.p256dh,k.auth).run();return J({ok:true})}
if(u.pathname=="/api/order"){
 const name=t(b.name,60),phone=t(b.phone,25),mp=/^https:\/\/maps\.google\.com\/\?q=-?\d{1,3}\.\d+,-?\d{1,3}\.\d+$/.test(b.map)?b.map:"",address=t(b.address)||(mp?"تم التحديد عبر الخريطة (GPS)":b.zone=="pickup"?"استلام من المتجر":"");
 if(!name||!address)return J({error:"عبّي الاسم والعنوان"},400);
 let sum=0,lines=[],det=[];
 for(const p of await all("SELECT id,name,usd,badge FROM products")){if(p.badge=="out"&&Number((b.items||{})[p.id])>0)return J({error:"نفدت كمية المنتج: "+p.name},400);const n=Math.min(999,Math.floor(Number((b.items||{})[p.id])||0));if(n>0){sum+=p.usd*n;det.push([p.name,n,p.usd]);lines.push(p.name+" × "+n)}}
 if(!lines.length)return J({error:"السلة فاضية"},400);
 const s=await settings();
 const ZN={city:"داخل مدينة الرقة",near:"الريف القريب",far:"الريف البعيد",pickup:"استلام من المتجر"};
let km=null,gf=null;
if(b.zone!="pickup"&&mp&&s.slat&&s.slng){const [la,ln]=mp.split("=")[1].split(",").map(Number),rd=Math.PI/180,h=Math.pow(Math.sin((la-s.slat)*rd/2),2)+Math.cos(s.slat*rd)*Math.cos(la*rd)*Math.pow(Math.sin((ln-s.slng)*rd/2),2);km=12742*Math.asin(Math.sqrt(h));let tr=[];try{tr=JSON.parse(s.tiers||"[]")}catch(_){}const v=tr[Math.min(tr.length,Math.max(1,Math.ceil(km)))-1];if(v!==""&&v!=null)gf=Number(v)}
let fee,full;
if(gf!=null){fee=gf;full="توصيل حسب GPS ("+km.toFixed(1)+" كم) - "+address}
else{if(!Object.keys(ZN).includes(b.zone))return J({error:"اختر نطاق التوصيل"},400);
const zv=s["z_"+b.zone];fee=b.zone=="pickup"?0:(zv==null||zv===""?null:Number(zv));
if(fee==null)return J({error:"أجور هذا النطاق غير محددة بعد"},400);
full=b.zone=="pickup"?(address==ZN.pickup?address:ZN.pickup+" - "+address):ZN[b.zone]+" - "+address}
const total=Math.round((sum*s.rate+fee)*100)/100;
 if(b.confirm!==true)return J({draft:{name,phone,address:full,map:mp,fee,currency:s.currency,total,date:syDateTime(new Date().toISOString()),items:det.map(([pn,n,usd])=>[pn,n,Math.round(usd*s.rate*100)/100,Math.round(usd*n*s.rate*100)/100])}});
 if(Number(b.expect)!==total)return J({error:"تغيرت الأسعار أو أجور التوصيل، ارجع للسلة وأرسل الطلب من جديد"},400);
 const r=await q("INSERT INTO orders(id,fee,map,name,phone,address,items,total,currency,detail) VALUES((SELECT max(coalesce(max(id),0),100)+1 FROM orders),?,?,?,?,?,?,?,?,?)",fee,/^https:\/\/maps\.google\.com\/\?q=-?\d{1,3}\.\d+,-?\d{1,3}\.\d+$/.test(b.map)?b.map:"",name,phone,full,lines.join("، "),Math.round((sum*s.rate+fee)*100)/100,s.currency,JSON.stringify(det.map(([pn,n,usd])=>[pn,n,Math.round(usd*s.rate*100)/100,Math.round(usd*n*s.rate*100)/100]))).run();
 const m=v=>Math.round(v*s.rate*100)/100+" "+s.currency;
 ctx.waitUntil(notifyAdminsApp(env,db,r.meta.last_row_id,Math.round((sum*s.rate+fee)*100)/100+" "+s.currency));
  ctx.waitUntil(notifyAdmins(db,r.meta.last_row_id,Math.round((sum*s.rate+fee)*100)/100+" "+s.currency,u.origin));
 const text=["طلب جديد رقم "+r.meta.last_row_id+" - __STORE__","",...det.map(([pn,n,usd],i)=>(i+1)+") "+pn+" | الكمية "+n+" | "+m(usd*n)),"","المجموع الكلي: "+(Math.round((sum*s.rate+fee)*100)/100)+" "+s.currency,"","الاسم: "+name,"الموبايل: "+phone,"العنوان: "+full,"",u.origin+await inv(r.meta.last_row_id,env)].join(String.fromCharCode(10));
 const created=await q("SELECT created FROM orders WHERE id=?",r.meta.last_row_id).first();return J({id:r.meta.last_row_id,inv:await inv(r.meta.last_row_id,env),dateTime:created?syDateTime(created.created):syDateTime(new Date().toISOString().slice(0,19).replace("T"," "))});
}
if(u.pathname!="/api/admin")return J({error:"غير موجود"},404);
if(decodeURIComponent(req.headers.get("x-pass")||"")!==env.ADMIN_PASS)return J({error:"كلمة السر غلط"},401);
 if(b.a=="ossub"||b.a=="osunsub"){if(!OS_ID.test(b.id))return J({error:"اشتراك غير صالح"},400);
  if(b.a=="osunsub")await q("DELETE FROM admin_os WHERE sub=?",b.id).run();
  else{const r=await q("INSERT OR IGNORE INTO admin_os(sub) VALUES(?)",b.id).run();if(r.meta.changes)ctx.waitUntil(osSend(adminKey(env),OS_ADMIN_APP,{include_subscription_ids:[b.id]},"__STORE__","تم تفعيل إشعارات الطلبات على هذا الجهاز ✓"))}
  return J({ok:true})}
 if(b.a=="unsub"){await q("DELETE FROM admin_subs WHERE endpoint=?",String(b.endpoint)).run();return J({ok:true})}
 if(b.a=="sub"){const s=b.sub||{},k=s.keys||{};let host="";try{const e=new URL(s.endpoint);if(e.protocol=="https:")host=e.hostname}catch(x){}if(!PUSH_HOSTS.test(host)||String(s.endpoint).length>1000||!/^[\w-]{87}=?$/.test(k.p256dh)||!/^[\w-]{22}(==)?$/.test(k.auth))return J({error:"اشتراك غير صالح"},400);await q("INSERT OR REPLACE INTO admin_subs(endpoint,p256dh,auth) VALUES(?,?,?)",s.endpoint,k.p256dh,k.auth).run();return J({ok:true})}
const put=(k,v)=>q("INSERT OR REPLACE INTO settings VALUES(?,?)",k,v).run();
const img=String(b.img||"");
if(img&&(!img.startsWith("data:image/")||img.length>400000))return J({error:"الصورة كبيرة أو غير مدعومة"},400);
if(b.a=="set"){if(!(Number(b.rate)>0))return J({error:"سعر الصرف لازم يكون أكبر من صفر"},400);await put("currency",t(b.currency,15));await put("rate",Number(b.rate));await put("whatsapp",t(b.whatsapp,25));for(const k of ["z_city","z_near","z_far"])if(b[k]!==undefined)await put(k,b[k]===""?"":Math.max(0,Number(b[k])||0));
if(Array.isArray(b.tiers))await put("tiers",JSON.stringify(Array.from({length:20},(x,i)=>{const v=b.tiers[i];return v===""||v==null?"":Math.max(0,Number(v)||0)})));if(typeof b.slat=="number"&&typeof b.slng=="number"&&Math.abs(b.slat)<=90&&Math.abs(b.slng)<=180){await put("slat",b.slat);await put("slng",b.slng)}}
if(b.a=="logo"&&img)await put("logo",img);if(b.a=="og"&&img)await put("og",img);if(b.a=="icons"){for(const k of ["i192","i512","iap"]){const v=String(b[k]||"");if(v.startsWith("data:image/png")&&v.length<400000)await put(k,v)}}
if(b.a=="areas"&&Array.isArray(b.areas))await put("areas",JSON.stringify(b.areas.slice(0,200).filter(x=>x&&Number.isFinite(x.lat)&&Number.isFinite(x.lng)).map(x=>({n:t(x.n,60),lat:x.lat,lng:x.lng}))));
if(b.a=="cat"){const n=t(b.name,40);if(!n)return J({error:"اكتب اسم الصنف"},400);await (b.id?q("UPDATE cats SET name=? WHERE id=?",n,b.id):q("INSERT INTO cats(name) VALUES(?)",n)).run()}
if(b.a=="product"){const n=t(b.name,80),p=Number(b.usd);if(!n||!(p>0))return J({error:"اكتب اسم المنتج وسعره"},400);
 const v=[Number(b.cat)||0,n,p,t(b.descr),["sale","out"].includes(b.badge)?b.badge:""];
 if(b.id){await q("UPDATE products SET cat=?,name=?,usd=?,descr=?,badge=? WHERE id=?",...v,b.id).run();if(img)await q("UPDATE products SET img=? WHERE id=?",img,b.id).run()}
 else{await q("INSERT INTO products(cat,name,usd,descr,badge,img) VALUES(?,?,?,?,?,?)",...v,img).run();if(v[4]!="out")ctx.waitUntil(osSend(env.ONESIGNAL_API_KEY,OS_APP,{filters:[{field:"tag",key:"app",relation:"=",value:"customer"}]},"منتج جديد في __STORE__",n))}}
if(b.a=="del"&&["cats","products"].includes(b.t))await q("DELETE FROM "+b.t+" WHERE id=?",b.id).run();
let push;if(b.a=="status"){const prev=await q("SELECT status FROM orders WHERE id=?",b.id).first(),st=t(b.status,20);await q("UPDATE orders SET status=? WHERE id=?",st,b.id).run();if(prev&&prev.status!=st)try{const now=Date.now(),ev=await q("INSERT INTO order_events(order_id,status,created) VALUES(?,?,?)",Number(b.id),st,now).run();push=await notifyOrder(env,db,Number(b.id),st,u.origin,ev.meta.last_row_id,syDateTime(new Date(now).toISOString()))}catch(e){console.log(e);push={total:1,sent:0}}}
const list=await all("SELECT * FROM orders ORDER BY id DESC LIMIT 100");for(const o of list){o.dateTime=syDateTime(o.created);o.inv=o.tok?"/inv/"+o.id+"-"+o.tok.slice(0,8):await inv(o.id,env)}return J({orders:list,visits:await visitStats(db),push});
}catch(e){console.log(e);return J({error:"خطأ تقني: "+String(e&&e.message||e)},500)}
}}