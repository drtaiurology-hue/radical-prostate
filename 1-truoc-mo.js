const {quet,k,in:ira,dong}=require('./quet.js');
const RAC='/undefined|NaN|null|Infinity|\\[object/';
const kiem=`(o,r)=>{const L=[];if(r.miss)return['thieu'];const le=RP.lifeExpectancy(o.age)*+o.health,T=o.t,g=+o.gg,p=o.psa;
 // EAU 2026 bang 4.3, viet lai doc lap
 const la=T==='t3a'||T==='t3b'||T==='t4', cao=!la&&(p>20||g>=4), kt=!la&&!cao&&(g===3||(g===2&&p>=10)), tl=!la&&!cao&&!kt&&(g===2||p>=10), th=!la&&!cao&&!kt&&!tl;
 const E=o.m1==='1'||o.cn==='1'||T==='t4'||o.fit==='0'||le<9.95?'stop':o.pet==='m1'?'ask':o.pet==='n1'||la||cao?'warn':th?'calm':'go';
 if(r.m!==E)L.push('mau '+r.m+' thay vi '+E);if(r.mini!==E)L.push('mini lech');
 const txt=JSON.stringify(r);if(${RAC}.test(txt))L.push('chu rac');
 if(o.pet==='0'&&(o.cn==='1'||o.m1==='1')&&!/PSMA PET/.test(r.why+r.n.join()))L.push('PET am nhung hinh anh quy uoc co hach/di can, khong nhac');
 if(o.pet==='x'&&o.cn==='1'&&o.m1==='0'&&!/PSMA PET/.test(r.why+r.n.join()))L.push('cN1 chua PET, khong nhac tim di can');
 if(p>100&&r.m==='warn'&&!/PSA trên 100|PSA rất cao/.test(r.why+r.n.join()))L.push('PSA>100 van chi noi co the mo');
 const no=RP.nonop({m1:+o.m1,cn:+o.cn,t:T,le,psa:p,gg:g}),V=r.why;
 if(r.m==='stop'){if(/ạ trị/.test(V)&&no.rt===0)L.push('ly do goi y xa tri ma phan Khong mo ghi khong nen ('+no.g+')');
  if(/theo dõi chờ đợi/.test(V)&&!/xạ trị/.test(V)&&no.ww<2)L.push('ly do chi neu theo doi cho doi, phan Khong mo uu tien khac ('+no.g+')');
  if(!/theo dõi chờ đợi/.test(V)&&no.ww===2)L.push('phan Khong mo khuyen cao theo doi cho doi ma ly do khong nhac ('+no.g+')');
  if(no.ww===1&&!/theo dõi chờ đợi/.test(V+r.n.join())&&o.m1==='0')L.push('ky vong ngan ma khong nhac theo doi cho doi ('+no.g+')');}
 if((r.m==='stop'||r.m==='calm')!==r.toko)L.push('nut chon khong mo');
 if(r.num&&(o.m1==='1'||o.cn==='1'||T==='t4'||o.pet==='m1'))L.push('hien xac suat ngoai pham vi');
 return L}`;
(async()=>{const nen={mri:'0',dec:'',germ:'x',fam:'0',tx:'mo',vol:40,mm:14,tb:'0',petn:'0'};
const q=await quet('Trước mổ, lõi',nen,[[{age:50,health:'1'},{age:55,health:'1.5'},{age:65,health:'1'},{age:72,health:'1'},{age:65,health:'0.5'},{age:80,health:'1'},{age:88,health:'1'}],k('fit','1','0'),k('psa',.5,9.9,10,20,20.1,40,100,100.1,800),k('t','t1','t2a','t2b','t2c','t3a','t3b','t4'),k('gg','1','2','3','4','5'),k('cn','0','1'),k('m1','0','1'),[{taken:'',positive:''},{taken:12,positive:2},{taken:12,positive:6}],k('pet','x','0','n1','m1')],'pre',kiem);
ira(q);dong()})()
