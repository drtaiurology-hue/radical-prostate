// Khung kiểm định tổ hợp: sinh mọi tổ hợp của các ô nhập ngay trong trang thật, so từng kết quả với bảng tra viết độc lập từ EAU 2026.
// Cần Playwright và Chromium. TRANG: tệp index.html khác; LUONG: số trang chạy song song (mặc định 4)
const {chromium}=require('playwright'),path=require('path');
exports.TRANG=process.env.TRANG||path.join(__dirname,'..','index.html');
exports.RAC='/undefined|NaN|null|Infinity|\\[object|  /';
exports.BAC="const B={calm:0,go:0,warn:1,ask:2,stop:3};";
const CAI=()=>{ // chạy trong trang
  Object.defineProperty(SVGElement.prototype,'clientWidth',{get:()=>0});
  const $=i=>document.getElementById(i),R={};
  for(const e of document.querySelectorAll('#form input[type=radio]'))(R[e.name]??={})[e.value]=e;
  const T0=(()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5})();
  const iso=n=>new Date((T0-n)*864e5).toISOString().slice(0,10);
  const NGAY=new Set(['op','bd','be']);
  const dat=(k,v)=>{
    if(R[k]){if(v==null){for(const e of Object.values(R[k]))e.checked=false}else R[k][v].checked=true;return}
    if(NGAY.has(k)||/^d\d+$/.test(k)){const s=v==null||v===''?'':iso(v);$(k).value=s;$(k+'-t').value=s?s.split('-').reverse().join('/'):'';return}
    $(k).value=v==null?'':String(v).replace('.',',')};
  let soPSA=60;
  const li=id=>$(id).closest('[hidden]')&&$(id).parentElement.hidden?[]:[...$(id).children].map(x=>x.textContent);
  window.__chay=(o,tab)=>{
    for(const k in o){if(k.startsWith('__'))continue;if(k==='psaFu'){const a=o[k];for(let i=0;i<Math.max(soPSA,a.length);i++){const p=a[i];if(p){dat('d'+i,p[0]);$('v'+i).value=String(p[1]).replace('.',',')}else if($('v'+i).value||$('d'+i).value){dat('d'+i,'');$('v'+i).value=''}}soPSA=Math.max(8,a.length)}else dat(k,o[k])}
    R.tab[tab].checked=true;window.RP_PAGE.render();
    const miss=$('miss').hidden?'':$('miss-t').textContent;
    const id=tab==='pre'?'a':tab==='fu'?'c':o.tx==='ko'?'k':'b';
    if(miss)return{miss};
    const r={v:$(id+'-v').textContent,m:$(id+'-v').className.replace('verdict','').trim(),ly:$(id+'-ly')?.textContent||'',why:$(id+'-why').textContent};
    if(id==='a')Object.assign(r,{risk:$('a-risk').textContent,num:!$('a-num').hidden,ok:$('a-num').hidden?'':$('a-ok').textContent,off:$('a-off').hidden?'':$('a-off').textContent,side:$('a-side').hidden?'':$('a-sidet').textContent,serr:$('side-err').textContent+($('mri-err')?.textContent||''),serr2:$('sys-err').textContent,ln:$('a-ln').hidden?'':$('a-lnt').innerText+$('a-lnn').textContent,gen:$('a-gen').hidden?'':$('a-gn').textContent,n:li('a-notes'),toko:!$('to-ko').hidden});
    if(id==='b')Object.assign(r,{num:!$('b-num').hidden,ok:$('b-num').hidden?'':$('b-ok').textContent,sub:$('b-csub').textContent,n:li('b-notes'),pt:$('b-pt').textContent,txh:$('tx-h').textContent});
    if(id==='k')Object.assign(r,{risk:$('k-risk').textContent,w:$('k-w').textContent,n:li('k-notes'),kn:li('k-num-notes'),t:[...$('k-t').children].map(x=>x.textContent),pt:$('k-pt').textContent,txh:$('tx-h').textContent});
    if(id==='c')Object.assign(r,{f:$('c-facts').textContent,n:li('c-notes'),ss:$('c-ssub').textContent,sch:$('c-tab').hidden?'':$('c-sch').textContent,fn:li('c-fn')});
    r.mini=document.querySelector('.mini').className.replace('mini','').trim();return r};
  window.__goc=()=>{$('reset').click();for(let i=0;i<60;i++){dat('d'+i,'');$('v'+i).value=''}soPSA=0};
};
let b;
exports.dong=()=>b?.close();
exports.quet=async(ten,nen,chieu,tab,kiem,{luong=+process.env.LUONG||4,trang=exports.TRANG,loc='()=>true',ky="(o,r)=>r.miss?'THIEU '+r.miss:[r.m,r.v,r.ly].join(' | ')"}={})=>{
  b??=await chromium.launch();const n=chieu.reduce((a,d)=>a*d.length,1),t=Date.now(),loi=[];let i=0,chay=0;const K=Math.max(200,Math.min(4000,Math.ceil(n/luong/6))),L={},S={};
  await Promise.all(Array.from({length:luong},async()=>{const c=await b.newContext({timezoneId:'Asia/Ho_Chi_Minh'}),p=await c.newPage();p.on('pageerror',e=>loi.push(String(e)));
    await p.goto('file://'+trang);await p.evaluate(CAI);await p.evaluate(({nen,chieu,tab,kiem,loc,ky})=>{__goc();const k=eval('('+kiem+')'),lc=eval('('+loc+')'),kk=eval('('+ky+')');
      window.__lo=(a,z)=>{const L={},S={};let m=0;for(let i=a;i<z;i++){let x=i;const o={...nen};for(const d of chieu){Object.assign(o,d[x%d.length]);x=Math.floor(x/d.length)}if(!lc(o))continue;m++;let r;try{r=__chay(o,tab)}catch(e){r={miss:'NGOAI LE '+e}}
        for(const c of k(o,r)||[]){(L[c]??={n:0,vd:o,r}).n++}const s=kk(o,r);(S[s]??={n:0,vd:o}).n++}return{L,S,m}}},{nen,chieu,tab,kiem:kiem.toString(),loc:loc.toString(),ky:ky.toString()});
    while(i<n){const a=i;i+=K;const q=await p.evaluate(([a,z])=>__lo(a,z),[a,Math.min(n,a+K)]);chay+=q.m;for(const[X,Y]of[[L,q.L],[S,q.S]])for(const[c,v]of Object.entries(Y))X[c]?X[c].n+=v.n:X[c]=v}await c.close()}));
  console.log(`\n## ${ten}: ${chay.toLocaleString('vi')} ca, ${((Date.now()-t)/1000).toFixed(0)} giây, lỗi trang ${loi.length}`,loi.slice(0,2));if(loi.length||Object.keys(L).length)process.exitCode=1;return{L,S,n:chay,loi}};
exports.k=(ten,...vs)=>vs.map(v=>({[ten]:v}));
exports.in=(q,{ky=true}={})=>{for(const[c,v]of Object.entries(q.L).sort((a,b)=>b[1].n-a[1].n))console.log(`LOI ${c}: ${v.n} ca | vd ${JSON.stringify(v.vd)}\n     ra: ${JSON.stringify(v.r).slice(0,420)}`);if(ky)for(const[c,v]of Object.entries(q.S).sort((a,b)=>b[1].n-a[1].n))console.log(String(v.n).padStart(8),c)};
