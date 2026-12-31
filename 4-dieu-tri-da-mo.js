const {quet,k,in:ira,dong}=require('./quet.js'),{RAC,BAC}=require('./quet.js');
const kiem=`(o,r)=>{${BAC}const L=[];if(r.miss)return(o.op!==''&&o.free*30.4>o.op+30?[]:['thieu '+r.miss]);const N=r.n.join(' ')+r.why+r.ly,txt=JSON.stringify(r);if(${RAC}.test(txt.replace(/\\\\n|\\\\t/g,'')))L.push('chu rac');
 const n=o.node==='1',pt3=o.epe==='1'||o.svi==='1',g=+o.pgg;
 let E=o.psa1==='1'?'stop':n?(o.nodes<=2?'ask':'stop'):g>=4&&pt3?'warn':(pt3||o.sm==='1'||o.psa1==='x')?'warn':null;
 if(E===null){const c=(o.psa<=6?0:o.psa<=10?1:o.psa<=20?2:3)+[0,1,2,3,3][g-1]+(o.sm==='1'?2:0);E=c>=6?'warn':'go'}
 const qua=o.op!==''&&o.op<28&&o.psa1==='1';
 if(r.m!==E&&!(o.m1==='1'||o.cn==='1'||o.pet==='m1'||o.pet==='n1')&&!qua)L.push('mau '+r.m+' thay vi '+E);
 if(qua&&o.m1==='0'&&!/quá sớm/.test(r.v))L.push('PSA do truoc 4 tuan ma ket luan con do duoc');
 if(o.m1==='1'&&B[r.m]<3)L.push('M1 da mo ma mau '+r.m);
 if(o.m1==='1'&&!/di căn xa/.test(N))L.push('M1 da mo, khong nhac di can');
 if(o.m1==='1'&&/Không dùng ADT bổ trợ/.test(N))L.push('M1 da mo ma ghi khong dung ADT');
 if(o.m1==='0'&&o.cn==='1'&&!n&&!/hạch chậu trên CT|cN1/.test(N))L.push('cN1 da mo ma '+(o.node==='x'?'pNx':'pN0')+', khong nhac');
 if(o.m1==='0'&&o.cn==='0'&&(o.pet==='m1')&&!/PSMA PET/.test(N))L.push('PET nghi di can xa truoc mo, sau mo khong nhac');
 if(o.m1==='0'&&o.cn==='0'&&o.pet==='n1'&&!n&&!/PSMA PET/.test(N))L.push('PET N1 truoc mo ma '+(o.node==='x'?'pNx':'pN0')+', khong nhac');
 if(o.op!==''&&o.free*30.4>o.op+31&&!r.miss)L.push('so thang chua tai phat dai hon thoi gian tu khi mo');
 if(o.psa1==='1'&&o.free>0&&!/nghi tái phát/.test(N))L.push('PSA con do duoc ma van ghi '+'chua tai phat');
 if(o.node==='x'&&/pN0/.test(N)&&!/pNx/.test(N))L.push('pNx nhung ghi chu noi pN0');
 return L}`;
(async()=>{const q=await quet('Điều trị, đã mổ',{age:65,health:'1',fit:'1',mri:'0',t:'t2a',gg:'3',taken:'',positive:'',petn:'0',dec:'',germ:'x',fam:'0',tx:'mo',decp:''},[k('psa',5,8,15,25,101),k('pgg','1','2','3','4','5'),k('epe','0','1'),k('svi','0','1'),k('sm','0','1'),[{node:'x',nodes:''},{node:'0',nodes:''},{node:'1',nodes:1},{node:'1',nodes:2},{node:'1',nodes:3},{node:'1',nodes:5}],k('psa1','x','0','1'),k('free',0,24),k('op','',10,45,200,900,1600),[{m1:'0',cn:'0',pet:'x'},{m1:'0',cn:'0',pet:'n1'},{m1:'0',cn:'0',pet:'m1'},{m1:'0',cn:'1',pet:'x'},{m1:'1',cn:'0',pet:'x'}]],'post',kiem);ira(q);dong()})()
