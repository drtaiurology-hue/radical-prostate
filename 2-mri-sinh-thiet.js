const {quet,k,in:ira,dong}=require('./quet.js'),{RAC}=require('./quet.js');
const kiem=`(o,r)=>{const L=[];if(r.miss)return['thieu '+r.miss];const txt=JSON.stringify(r);if(${RAC}.test(txt.replace(/\\\\n|\\\\t/g,'')))L.push('chu rac');
 const m=o.mri==='1'?Math.max(+o.mrr,+o.mrl):-1,g=+o.gg,sides=[+o.ggr,+o.ggl];
 if(o.mri==='1'&&o.pir==='2'&&m>=2&&!/PI-RADS/.test(r.serr))L.push('PI-RADS 1-2 ma MRI ghi ngoai vo bao, khong nhac');
 if(o.mri==='1'&&(o.pir==='4'||o.pir==='5')&&m===0&&!/PI-RADS/.test(r.serr))L.push('PI-RADS 4-5 ma hai ben khong thay u, khong nhac');
 if(o.mri==='1'&&o.tb==='1'&&g===1&&o.syscs>0&&!/hệ thống/.test(r.serr+r.serr2))L.push('ISUP cao nhat 1 ma co mau he thong ISUP tu 2, khong nhac');
 if(o.mri==='1'&&(Math.max(...sides)!==g)&&!r.serr)L.push('ISUP ben lech, khong nhac');
 if(o.mri==='1'&&Math.max(...sides)!==g&&/Với ngưỡng 20%/.test(r.side))L.push('ISUP ben lech ma van tinh');
 if(r.v==='Nên theo dõi tích cực trước'&&m>=2&&!/sinh thiết lại|hội chẩn lại|sinh thiết nhắm/.test(r.n.join()+r.why))L.push('nguy co thap + MRI ngoai vo bao/tui tinh, khong nhac sinh thiet lai');
 return L}`;
(async()=>{const q=await quet('Trước mổ, MRI và sinh thiết từng bên',{age:65,health:'1',fit:'1',cn:'0',m1:'0',taken:12,positive:5,pet:'x',petn:'0',dec:'',germ:'x',fam:'0',tx:'mo',vol:40,mm:14,sys:12},[k('psa',6,15),k('t','t2a','t3a'),k('mri','1'),k('pir','x','2','4'),k('mrr','0','1','2','3'),k('mrl','0','1','2','3'),k('gg','1','2','3','4','5'),k('ggr','0','1','2','3','4','5'),k('ggl','0','2','5'),[{tb:'0'},{tb:'1',ggt:'1',syscs:0},{tb:'1',ggt:'3',syscs:4}]],'pre',kiem,{loc:`o=>Math.max(+o.ggr,+o.ggl)<=+o.gg+1`});ira(q);dong()})()
