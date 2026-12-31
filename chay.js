// Chạy lần lượt các bộ kiểm. Dùng: node kiem-dinh/chay.js [số bộ, ví dụ 1 4]. Khoảng 10 phút với 4 trang song song
const {spawnSync}=require('child_process'),fs=require('fs'),chon=process.argv.slice(2);
let hong=0,ca=0;
for(const f of fs.readdirSync(__dirname).filter(f=>/^\d-/.test(f)&&(!chon.length||chon.includes(f[0]))).sort()){
  const r=spawnSync(process.execPath,[__dirname+'/'+f],{encoding:'utf8',maxBuffer:1e9}),ra=r.stdout.split('\n');
  ca+=+(ra.find(x=>x.startsWith('## '))?.match(/: ([\d.]+) ca/)?.[1].replace(/\./g,'')||0);
  console.log(ra.filter(x=>/^(##|LOI)/.test(x)).map(x=>x.slice(0,300)).join('\n')||r.stderr.slice(0,600));if(r.status)hong++;
}
console.log(`\n${ca.toLocaleString('vi')} tổ hợp, ${hong?hong+' bộ còn lỗi':'không bộ nào có lỗi'}`);process.exitCode=hong?1:0;
