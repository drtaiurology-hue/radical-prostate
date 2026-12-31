const {quet,k,in:ira,dong}=require('./quet.js'),{RAC}=require('./quet.js');
const kiem=`(o,r)=>{const L=[];if(r.miss)return['thieu '+r.miss];const le=RP.lifeExpectancy(o.age)*+o.health,T=o.t,g=+o.gg,p=o.psa,N=r.why+r.w+r.n.join(' ')+r.kn.join(' ');
 const la=/^t[34]/.test(T),cao=!la&&(p>20||g>=4),kt=!la&&!cao&&(g===3||(g===2&&p>=10)),tl=!la&&!cao&&!kt&&(g===2||p>=10),ngan=le<9.95,f2=(la+(g>=4)+(p>=40))>=2;
 const nh=o.m1==='1'?'m1':o.cn==='1'?'n1':la?'la':cao?'cao':kt?'kt':tl?'tl':'th';
 const EV={m1:'Điều trị toàn thân',n1:'Xạ trị kèm ADT dài hạn và abiraterone',la:'Xạ trị kèm ADT dài hạn',cao:ngan?'Theo dõi chờ đợi':'Xạ trị kèm ADT dài hạn',kt:ngan?'Theo dõi chờ đợi':'Xạ trị kèm ADT ngắn hạn',tl:ngan?'Theo dõi chờ đợi':'Xạ trị, hoặc theo dõi tích cực nếu chọn lọc',th:ngan?'Theo dõi chờ đợi':'Theo dõi tích cực'}[nh];
 if(r.v!==EV)L.push('ket luan '+r.v+' thay vi '+EV);
 let E=nh==='m1'||nh==='n1'?'stop':nh==='la'?(f2?'stop':'warn'):ngan?(nh==='cao'?'warn':'calm'):{cao:f2?'stop':'warn',kt:'warn',tl:'go',th:'calm'}[nh];
 const OK={m1:['sys','rt'],n1:['rt','sys'],la:['rt','sys'],cao:['rt','sys'],kt:['rt'],tl:['rt','as'],th:['as']}[nh].slice();if(ngan&&nh!=='m1'){const i=OK.indexOf('as');if(i>=0)OK.splice(i,1);OK.push('ww');if((nh==='kt'||nh==='tl')&&le<=5)OK.splice(OK.indexOf('rt'),1)}
 const B={calm:0,go:0,warn:1,ask:2,stop:3},len=(m)=>{if(B[m]>B[E])E=m};
 if(nh!=='m1'&&nh!=='n1'){if(o.pet==='n1')len('warn');if(o.pet==='m1')len('ask')}
 const lech=o.ktx&&!OK.includes(o.ktx);if(lech)len('ask');
 if(lech!==/không nằm trong khuyến cáo/.test(r.w)&&!!o.ktx)L.push('canh bao huong chon: '+nh+(ngan?' ngan ':' ')+o.ktx);
 if(o.ktx==='rt'&&!lech){const can={m1:'d',n1:'d',la:'d',cao:'d',kt:'n',tl:'n'}[nh];
  if(can&&o.adt==='0'&&nh!=='tl'&&!/không kèm ADT|thiếu ADT/i.test(r.w+r.ly))L.push('xa tri khong ADT o nhom can ADT, khong canh bao: '+nh);
  if(can==='d'&&o.adt==='n'&&!/ADT/.test(r.w+r.ly))L.push('xa tri kem ADT ngan o nhom can ADT dai: '+nh);
  if((nh==='kt'||nh==='tl')&&o.adt==='d'&&!/ADT/.test(r.w+r.ly))L.push('ADT dai o nhom chi can ngan: '+nh);}
 if(r.m!==E&&!/ADT/.test(r.ly))L.push('mau '+r.m+' thay vi '+E+' '+nh);
 if(${RAC}.test(JSON.stringify(r).replace(/\\\\n|\\\\t/g,'')))L.push('chu rac');
 return L}`;
(async()=>{const q=await quet('Điều trị, không mổ',{fit:'1',mri:'0',tb:'0',petn:'0',dec:'',germ:'x',fam:'0',tx:'ko',taken:'',positive:'',bd:400,be:''},[[{age:65,health:'1'},{age:65,health:'0.5'},{age:88,health:'1'}],k('psa',6,10,20,20.1,40,150),k('t','t1','t2b','t3a','t4'),k('gg','1','2','3','4','5'),[{cn:'0',m1:'0'},{cn:'1',m1:'0'},{cn:'0',m1:'1'}],k('pet','x','0','n1','m1'),[{ktx:null,adt:'x'},{ktx:'as',adt:'x'},{ktx:'ww',adt:'x'},{ktx:'sys',adt:'x'},{ktx:'rt',adt:'x'},{ktx:'rt',adt:'0'},{ktx:'rt',adt:'n'},{ktx:'rt',adt:'d'}]],'post',kiem);ira(q);dong()})()
