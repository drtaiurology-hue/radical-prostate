const {quet,k,in:ira,dong}=require('./quet.js'),{RAC}=require('./quet.js');
const kiem=`(o,r)=>{const L=[];if(r.miss)return['thieu '+r.miss];const txt=JSON.stringify(r);if(${RAC}.test(txt.replace(/\\\\n|\\\\t/g,'')))L.push('chu rac');const N=r.n.join(' ');
 if(o.germ==='brca'&&!/BRCA/.test(N))L.push('BRCA khong nhac');
 if(o.dec!==''&&o.cn==='0'&&o.m1==='0'&&!r.gen&&r.num)L.push('Decipher khong hien');
 if(o.dec>.6&&r.v==='Nên theo dõi tích cực trước'&&!/chưa đủ để bỏ theo dõi tích cực/.test(r.gen))L.push('nguy co thap + Decipher cao: ghi chu khong noi gi them');
 if(r.v==='Phù hợp để cắt tận gốc'&&o.pet==='x'&&!/PSMA PET|chụp thêm/.test(N))L.push('chua PET khong nhac');
 if(+o.gg>=4&&o.germ==='x'&&!/gen di truyền/.test(N))L.push('nguy co cao khong nhac gen');
 return L}`;
(async()=>{const q=await quet('Trước mổ, gen và Decipher',{health:'1.5',fit:'1',mri:'0',tb:'0',vol:40,mm:14,tx:'mo'},[k('age',...(process.env.TUOI||'50,56,66,71').split(',').map(Number)),k('psa',6,12,25,45),k('t','t1','t2b','t3a'),k('gg','1','2','3','4','5'),[{taken:'',positive:''},{taken:12,positive:3},{taken:12,positive:8}],k('dec','',.2,.5,.8),k('germ','x','0','brca','khac'),k('fam','x','0','1'),[{pet:'x',petn:'0'},{pet:'0',petn:'0'},{pet:'n1',petn:'0'},{pet:'n1',petn:'1'},{pet:'m1',petn:'0'}],[{cn:'0',m1:'0'}]],'pre',kiem);ira(q,{ky:false});dong()})()
