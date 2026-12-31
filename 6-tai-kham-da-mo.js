const {quet,k,in:ira,dong}=require('./quet.js'),{RAC}=require('./quet.js');
const M=['<0,1','0,03','0,07','0,1','0,15','0,25','0,6','2','15'],v=(ds)=>ds.reduce((a,d)=>a.flatMap(x=>M.map(m=>[...x,[d,m]])),[[]]);
const day=(op,ds)=>v(ds).map(psaFu=>({op,psaFu}));
const chuoi=[...day(900,[20]),...day(900,[858,20]),...day(900,[858,140,20]),...day(900,[320,140,20]),...day(900,[500,140,20]),...day(900,[320,80,45,20].slice(0,0).concat([400,200,100,20])).filter((_,i)=>i%3===0),...day(20,[6]),...day(100,[55]),...day(100,[88,55,10])];
const so=`(s)=>s.startsWith('<')?0:+s.replace(',','.')`;
const kiem=`(o,r)=>{const so=${so},B={calm:0,go:0,warn:1,ask:2,stop:3},L=[];if(r.miss)return['thieu '+r.miss];const P=o.psaFu.map(([d,s])=>({d:o.op-d,v:so(s)})),n=P.length,z=P[n-1],N=r.why+' '+r.ly+' '+r.n.join(' '),rt=o.rt==='1';
 if(${RAC}.test(JSON.stringify(r).replace(/\\\\n|\\\\t/g,'')))L.push('chu rac');
 let up=0;for(let i=n-1;i>0&&P[i].v>P[i-1].v;i--)up++;
 const nd=z.v<.1,bao=o.node==='1'&&!rt,ton=!P.some(p=>p.v<.1)&&P[0].d<=90,som=ton&&z.d<28;
 if(!nd&&!rt&&!som&&o.petf!=='m'){const bcr=up>=2&&!ton;
  if(bcr&&r.m!=='stop'&&!/nguy cơ thấp/.test(r.v))L.push('BCR mau '+r.m);
  if(ton&&r.m!=='stop')L.push('ton du mau '+r.m);}
 if(!nd&&o.petf==='m'&&!som&&r.m!=='stop')L.push('PET M1 mau '+r.m);
 if(nd&&/chưa cần thăm dò hay điều trị thêm/.test(r.why)&&'bnm'.includes(o.petf))L.push('khong do duoc + PET duong tinh ma noi chua can tham do');
 if(nd&&/chưa cần thăm dò hay điều trị thêm/.test(r.why)&&bao&&o.nodes>=3)L.push('pN1 tu 3 hach chua xa, noi chua can dieu tri them, trai voi tab Dieu tri');
 if(o.m1==='1'&&!/di căn/.test(N))L.push('M1 truoc mo, tai kham khong nhac');
 if(o.m1==='1'&&r.m==='go')L.push('M1 ma mau xanh la');
 const gi=rt&&n>1&&z.v<P[n-2].v;if(!nd&&!som&&z.v>.4&&B[r.m]<(gi?1:2))L.push('PSA '+z.v+' ma chi '+r.m+' ['+r.v+']'+(rt?' da xa':''));
 if(!nd&&n>1&&P[n-2].v>=.1&&z.v>=.2&&P[n-2].v>=.2&&!som&&B[r.m]<(rt?1:2))L.push('hai lan lien tiep tu 0,2 ma chi '+r.m+(rt?' da xa':''));
 if(/PSA-DT trên 12 tháng/.test(r.why)&&/không tăng/.test(r.f))L.push('noi PSA-DT tren 12 thang ma o so lieu ghi khong tang');
 if(/không tăng/.test(r.v)&&n>1&&z.v>P[n-2].v)L.push('noi khong tang ma lan cuoi cao hon lan truoc');
 if(o.age===88&&/ứu vớt/.test(r.why)&&!/ỳ vọng sống/.test(N))L.push('ky vong song ngan ma van khuyen xa cuu vot, khong nhac');
 if(/Vẫn xạ cứu vớt sớm/.test(N)&&/cho phép theo dõi/.test(r.why))L.push('ghi chu vi pham: nguy co thap cho theo doi nhung ghi chu bat xa');
 if(!som&&n&&z.v<15&&o.petf==='x'&&o.m1==='0'){const o2={...o,psaFu:[...o.psaFu.slice(0,-1),[o.psaFu[n-1][0],'60']]},q=__chay(o2,'fu');if(!q.miss&&B[q.m]<B[r.m])L.push('PSA cuoi tang len 60 ma mau NHE DI: '+r.m+' '+r.v+' -> '+q.m+' '+q.v)}
 return L}`;
(async()=>{console.log(chuoi.length,'chuỗi PSA');const q=await quet('Tái khám sau mổ',{health:'1',fit:'1',mri:'0',tb:'0',petn:'0',psa:9,t:'t2a',gg:'3',cn:'0',pet:'x',dec:'',germ:'x',fam:'0',tx:'mo',taken:'',positive:'',epe:'0',svi:'0',sm:'0',psa1:'x',free:0,decp:'',sym:'0'},[chuoi,k('rt','0','1'),k('petf','x','0','n','m'),[{pgg:'3',m1:'0',node:'0',nodes:'',age:62},{pgg:'4',m1:'0',node:'1',nodes:3,age:62},{pgg:'2',m1:'0',node:'0',nodes:'',age:88},{pgg:'3',m1:'1',node:'0',nodes:'',age:62}]],'fu',kiem);ira(q);dong()})()
