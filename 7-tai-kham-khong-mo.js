const {quet,k,in:ira,dong}=require('./quet.js'),{RAC}=require('./quet.js');
const M=['0,1','0,4','1,2','2,6','8','22','70'],v=(ds)=>ds.reduce((a,d)=>a.flatMap(x=>M.map(m=>[...x,[d,m]])),[[]]);
const chuoi=[...v([20]),...v([140,20]),...v([320,140,20]),...v([400,300,140,20]).filter((_,i)=>i%2===0)].map(psaFu=>({psaFu}));
const kiem=`(o,r)=>{const so=s=>+s.replace(',','.'),B={calm:0,go:0,warn:1,ask:2,stop:3},L=[];if(r.miss)return['thieu '+r.miss];const P=o.psaFu.map(([d,s])=>({d:-d,v:so(s)})),n=P.length,z=P[n-1],N=r.why+' '+r.ly+' '+r.n.join(' ');
 if(${RAC}.test(JSON.stringify(r).replace(/\\\\n|\\\\t/g,'')))L.push('chu rac');
 const le=RP.lifeExpectancy(o.age)*+o.health,no=RP.nonop({m1:+o.m1,cn:+o.cn,t:o.t,le,psa:o.psa,gg:+o.gg});
 if(o.ktx!=='rt'&&!no[o.ktx]&&B[r.m]<2)L.push('huong '+o.ktx+' khong trong khuyen cao ('+no.g+(no.short?' ngan':'')+') ma tai kham mau '+r.m);
 if(o.ktx!=='rt'&&!no[o.ktx]&&!/khuyến cáo cho người bệnh này|không nằm trong khuyến cáo/.test(N))L.push('huong '+o.ktx+' khong trong khuyen cao ma tai kham khong nhac');
 if(o.ktx==='as'&&z.v>20&&B[r.m]<2)L.push('AS, PSA '+z.v+' ma mau '+r.m);
 if(o.ktx==='rt'&&n===1&&/Chưa có thất bại/.test(r.v)&&z.v>=2)L.push('RT, mot lan PSA '+z.v+' da ket luan chua that bai');
 const na=Math.min(...P.map(p=>p.v));if(o.ktx==='sys'&&n>1&&z.v>2&&z.v>=1.5*na&&B[r.m]<2)L.push('ADT, PSA cao hon nadir tu 50% ma mau '+r.m);if(o.ktx==='rt'&&n>1&&z.v>na&&z.v>=P[n-2].v&&B[r.m]<1)L.push('RT, PSA tren nadir va khong giam ma mau '+r.m);if(o.ktx==='rt'&&o.petf==='m'&&B[r.m]<2)L.push('RT PET M1 mau '+r.m);
 if(o.ktx==='rt'&&/tới tới|chưa tới ngưỡng/.test(r.v)&&z.v>=Math.min(...P.map(p=>p.v))+2)L.push('RT vuot nadir+2 ma noi chua toi');
 if(o.ktx==='sys'&&z.v>4&&P[n-1].d+o.bd>=210&&(o.m1==='1')&&!/7 tháng|đáp ứng kém|chưa đạt|mức thấp nhất từ 50%|tiến triển khi đang/.test(N+r.v))L.push('ADT tu 7 thang, PSA tren 4 ma khong nhac dap ung kem, mau '+r.m);
 if(z.v<70&&o.petf==='x'&&o.sym==='0'){const q=__chay({...o,psaFu:[...o.psaFu.slice(0,-1),[o.psaFu[n-1][0],'200']]},'fu');if(!q.miss&&B[q.m]<B[r.m])L.push('PSA cuoi tang len 200 ma mau NHE DI ('+o.ktx+'): '+r.m+' '+r.v+' -> '+q.m+' '+q.v)}
 if(z.v>.1){const q=__chay({...o,psaFu:[...o.psaFu.slice(0,-1),[o.psaFu[n-1][0],'200']]},'fu');if(!q.miss&&B[q.m]<2)L.push('PSA cuoi 200 ma mau '+q.m+' ('+o.ktx+', '+(n)+' lan do): '+q.v)}
 return L}`;
(async()=>{console.log(chuoi.length,'chuỗi PSA');const q=await quet('Tái khám, không mổ',{fit:'1',mri:'0',tb:'0',petn:'0',pet:'x',dec:'',germ:'x',fam:'0',tx:'ko',taken:'',positive:'',health:'1'},[chuoi,[{ktx:'as',bd:450,be:'',adt:'x'},{ktx:'rt',bd:480,be:430,adt:'d'},{ktx:'rt',bd:480,be:'',adt:'x'},{ktx:'ww',bd:450,be:'',adt:'x'},{ktx:'sys',bd:450,be:'',adt:'x'}],[{age:65,psa:8,t:'t2a',gg:'1',cn:'0',m1:'0'},{age:65,psa:8,t:'t2a',gg:'4',cn:'0',m1:'0'},{age:88,psa:14,t:'t2a',gg:'2',cn:'0',m1:'0'},{age:65,psa:60,t:'t3a',gg:'4',cn:'0',m1:'1'}],k('petf','x','m'),k('sym','0','1')],'fu',kiem);ira(q);dong()})()
