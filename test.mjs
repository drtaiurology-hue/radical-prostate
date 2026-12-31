import {createRequire} from 'module'; import {readFileSync} from 'fs'; import assert from 'assert';
const RP = createRequire(import.meta.url)('./engine.js'), fx = JSON.parse(readFileSync(new URL('./mskcc-fixtures.json', import.meta.url)));
const r = x => Math.min(99, Math.max(1, Math.round(100 * x)));   // MSKCC hiển thị số nguyên, chặn 1-99
let n = 0; const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
for (const {in: c, msk: m} of fx.pre) { const o = RP.preop(c), k = JSON.stringify(c);
  eq(r(o.bfs(5)), m.b5, k + ' b5'); eq(r(o.bfs(10)), m.b10, k + ' b10'); eq(r(o.css(15)), m.css15, k + ' css15');
  for (const f of ['ocd', 'ece', 'lni', 'svi']) eq(r(o[f]), m[f], k + ' ' + f); }
for (const {in: c, msk: m} of fx.post) { const o = RP.postop(c), k = JSON.stringify(c);
  for (const y of [2, 5, 7, 10]) if (m['b' + y] != null) eq(r(o.bfs(y)), m['b' + y], k + ' b' + y);
  eq(r(o.css(15)), m.css15, k + ' css15'); }
// CAPRA-S: điểm biên và tổng tối đa 12
const base = {psa: 6, pgg: 1, sm: 0, epe: 0, svi: 0, lni: 0};
eq(RP.capras(base).total, 0); eq(RP.capras({...base, psa: 6.01}).total, 1); eq(RP.capras({...base, psa: 10.01}).total, 2); eq(RP.capras({...base, psa: 20.01}).total, 3);
eq(RP.capras({...base, pgg: 2}).total, 1); eq(RP.capras({...base, pgg: 3}).total, 2); eq(RP.capras({...base, pgg: 4}).total, 3); eq(RP.capras({...base, pgg: 5}).total, 3);
eq(RP.capras({psa: 30, pgg: 5, sm: 1, epe: 1, svi: 1, lni: 1}).total, 12); eq(RP.capras({psa: 30, pgg: 5, sm: 1, epe: 1, svi: 1, lni: 1}).group, 2);
// Nhóm nguy cơ EAU 2026, bảng 4.3
const g = (psa, gg, t = 't1', cn = 0) => RP.eau({psa, gg, t, cn});
eq(g(9.9, 1), 0); eq(g(10, 1), 1); eq(g(20, 1), 1); eq(g(9.9, 2), 1); eq(g(10, 2), 2); eq(g(5, 3), 2); eq(g(20.1, 1), 3); eq(g(5, 4), 3); eq(g(5, 1, 't3a'), 4); eq(g(5, 1, 't2a', 1), 4);
// PSA-DT: dãy nhân đôi mỗi 6 tháng
const d = 30.4375 * 6; assert(Math.abs(RP.psadt([{t: 0, v: .1}, {t: d, v: .2}, {t: 2 * d, v: .4}]).months - 6) < 1e-9); n++;
eq(RP.psadt([{t: 0, v: .2}, {t: 90, v: .1}]).months, Infinity); eq(RP.psadt([{t: 0, v: .2}]), null);
// Tính đơn điệu: xác suất không tái phát giảm theo thời gian, theo độ biệt hóa
for (let y = 1; y < 15; y++) { const o = RP.preop({age: 65, psa: 12, gg: 3, t: 't2a'}); assert(o.bfs(y) > o.bfs(y + 1) && o.css(y) > o.css(y + 1)); } n++;
// Mức phù hợp phẫu thuật
const c0 = {m1: 0, cn: 0, t: 't2a', fit: 1, le: 15, psa: 12, gg: 3}, C = o => RP.candidate({...c0, ...o});
eq(C({}), 'unfint'); eq(C({m1: 1, cn: 1}), 'm1'); eq(C({cn: 1}), 'n1'); eq(C({t: 't4'}), 't4'); eq(C({fit: 0}), 'unfit'); eq(C({le: 9.9}), 'short'); eq(C({le: 10}), 'unfint');
eq(C({psa: 6, gg: 1}), 'low'); eq(C({psa: 6, gg: 2}), 'favint'); eq(C({gg: 4}), 'high'); eq(C({t: 't3a'}), 'la');
// Sau mổ
const a0 = {psa1: 0, lni: 0, nodes: 0, pgg: 3, epe: 1, svi: 0}, A = o => RP.adjuvant({...a0, ...o});
eq(A({}), 'watch'); eq(A({pgg: 4}), 'art'); eq(A({pgg: 5, epe: 0}), 'watch'); eq(A({pgg: 4, epe: 0, svi: 1}), 'art'); eq(A({lni: 1, nodes: 2}), 'n1low'); eq(A({lni: 1, nodes: 3}), 'n1high'); eq(A({psa1: 1, lni: 1, nodes: 3}), 'persist');
// Di căn xa đã biết đứng trước mọi hướng sau mổ; PSA đo trước tuần thứ 4 chưa phải PSA tồn dư; cN1 chưa nạo hạch không được coi là pN0
eq(A({m1: 1}), 'm1'); eq(A({m1: 1, psa1: 1}), 'm1'); eq(A({m1: 1, lni: 1, nodes: 1}), 'm1'); eq(A({psa1: 1, som: 1}), 'som'); eq(A({psa1: 0, som: 1}), 'watch'); eq(A({cn: 1, node: 'x'}), 'cnx'); eq(A({cn: 1, node: '0'}), 'watch'); eq(A({cn: 1, node: '1', lni: 1, nodes: 3}), 'n1high'); eq(A({cn: 1, node: 'x', psa1: 1}), 'persist');
// PSA có lần giảm: chỉ xếp nguy cơ thấp khi từ mức thấp nhất trở đi còn đủ 3 lần đo và PSA-DT vẫn trên 12 tháng
const G = (...v) => RP.dtDai(v.map(([t, x]) => ({t, v: x})));
eq(G([0, .6], [180, .25], [300, .6]), false); eq(G([0, .6], [120, .2], [240, .3], [360, .45]), false); eq(G([0, .3], [120, .29], [240, .3], [360, .31]), true); eq(G([0, .2], [180, .22], [360, .24]), true); eq(G([0, .2], [180, .2], [360, .2]), false);
// Diễn biến PSA, ngày mổ = 0
const S = (...v) => RP.status(v.map(([t, x]) => ({t, v: x})), 0);
eq(S(), 'none'); eq(S([42, 0]), 'clear'); eq(S([42, 0], [180, .02], [360, .04]), 'clear'); eq(S([42, .01], [180, .02], [360, .04]), 'ultra');
eq(S([14, .4]), 'early'); eq(S([42, .3]), 'persist'); eq(S([42, .3], [90, .5]), 'persist'); eq(S([42, .15], [120, 0]), 'clear');
eq(S([42, 0], [180, .15]), 'check'); eq(S([42, 0], [180, .15], [270, .25]), 'bcr'); eq(S([42, 0], [180, .25], [270, .2]), 'check'); eq(S([42, 0], [180, 0], [270, .3], [330, .5]), 'bcr'); eq(S([200, .3]), 'check'); eq(S([42, 0], [180, .4], [270, .3], [360, .35]), 'bcr');
const D = (...v) => RP.dtPoints(v.map(([t, x]) => ({t, v: x}))).length;
eq(D([42, 0], [400, .12], [520, .19], [638, .31]), 3); eq(D([100, .1], [520, .19], [638, .31]), 2); eq(D([500, .12], [510, .15], [638, .31]), 2); eq(D([400, .2], [500, 0], [600, .2]), 1);
eq(RP.bcrRisk(5, 3), 1); eq(RP.bcrRisk(12, 3), 1); eq(RP.bcrRisk(12.1, 3), 0); eq(RP.bcrRisk(20, 4), 1); eq(RP.bcrRisk(null, 3), null); eq(RP.bcrRisk(Infinity, 2), 0);
// Không mổ: mức của theo dõi tích cực, xạ trị, theo dõi chờ đợi, toàn thân
const O = o => { const r = RP.nonop({m1: 0, cn: 0, t: 't1', le: 15, psa: 6, gg: 1, ...o}); return r.g + ' ' + r.as + r.rt + r.ww + r.sys + (r.short ? ' ngắn' : '') + (r.abi ? ' abi' : ''); };
eq(O({}), 'low 2000'); eq(O({gg: 2}), 'favint 1200'); eq(O({psa: 12}), 'favint 1200'); eq(O({gg: 3}), 'unfint 0200'); eq(O({gg: 4}), 'high 0201'); eq(O({t: 't3a'}), 'la 0201'); eq(O({t: 't4'}), 'la 0201');
eq(O({le: 9.94}), 'low 0020 ngắn'); eq(O({le: 9.96}), 'low 2000'); eq(O({le: 8, gg: 2}), 'favint 0120 ngắn'); eq(O({le: 5, gg: 3}), 'unfint 0020 ngắn'); eq(O({le: 7, gg: 4}), 'high 0121 ngắn'); eq(O({le: 4, gg: 4}), 'high 0121 ngắn'); eq(O({le: 7, t: 't3b'}), 'la 0211 ngắn');
eq(O({cn: 1}), 'n1 0201 abi'); eq(O({cn: 1, le: 6}), 'n1 0211 ngắn abi'); eq(O({m1: 1, cn: 1}), 'm1 0102'); eq(O({m1: 1, le: 4}), 'm1 0102 ngắn'); eq(O({m1: 1, le: null, t: null, psa: null, gg: null}), 'm1 0102');
eq(O({gg: 4, t: 't3a'}), 'la 0201 abi'); eq(O({gg: 4, psa: 40}), 'high 0201 abi'); eq(O({gg: 4, psa: 39.9}), 'high 0201'); eq(O({t: 't4', psa: 60}), 'la 0201 abi');
// Phoenix: nadir cộng 2 ng/mL
const X = (...v) => { const r = RP.phoenix(v.map(([t, x]) => ({t, v: x}))); return [r.nadir.v, r.fail, r.up].join(); };
eq(X([0, 5], [180, 1], [360, .4], [540, .3]), '0.3,,false'); eq(X([0, 5], [180, .4], [360, 2.39]), '0.4,,true'); eq(X([0, 5], [180, .4], [360, 2.4]), '0.4,360,true'); eq(X([0, .5], [180, 2.6], [360, .2]), '0.5,180,false'); eq(X([10, 3]), '3,,false'); eq(X([0, 0], [180, 0], [360, 2]), '0,360,true');
// Tiến triển PSA khi đang dùng ADT
const Z = (...v) => RP.crpc(v.map(([t, x]) => ({t, v: x})));
eq(Z([0, 40], [90, 1], [120, 1.6], [150, 2.2], [180, 3]), true); eq(Z([0, 40], [90, 1], [120, 1.6], [150, 1.8], [180, 1.9]), false); eq(Z([90, 1], [120, 1.6], [150, 2.2]), false); eq(Z([90, 1], [94, 1.6], [98, 2.2], [102, 3]), false); eq(Z([90, 10], [120, 11], [150, 12], [180, 13]), false); eq(Z([90, 1], [120, 3], [150, 2.5], [180, 4]), false); eq(Z([90, 1], [120, 1.2], [150, 1.6], [180, 2.1]), true);
// Kỳ vọng sống: cùng số với công cụ Kỳ vọng sống 10 năm
assert(Math.abs(RP.lifeExpectancy(65) - 14.6) < 1.5); n++;
// Nhóm nguy cơ NCCN 5.2026
const K = (psa, gg, t = 't1', pos = 2, neg = 10, o = {}) => RP.nccn({psa, gg, t, cn: 0, m1: 0, pos, neg, ...o});
eq(K(9.9, 1, 't2a'), 'low'); eq(K(10, 1), 'fav'); eq(K(20, 1), 'fav'); eq(K(5, 2), 'fav'); eq(K(5, 1, 't2b'), 'fav'); eq(K(5, 2, 't1', 6, 6), 'unfav'); eq(K(5, 2, 't1', 5, 7), 'fav');
eq(K(12, 2), 'unfav'); eq(K(5, 3), 'unfav'); eq(K(5, 2, 't2c'), 'unfav'); eq(K(5, 2, 't1', null, null), 'int'); eq(K(12, 3, 't1', null, null), 'unfav');
eq(K(20.1, 1), 'high'); eq(K(5, 4), 'high'); eq(K(5, 1, 't3a'), 'high'); eq(K(41, 1), 'high'); eq(K(41, 4), 'vhigh'); eq(K(5, 5, 't3b'), 'vhigh'); eq(K(40, 4), 'high');
eq(K(5, 1, 't1', 2, 10, {cn: 1}), null); eq(K(5, 1, 't1', 2, 10, {m1: 1}), null);
// Briganti 2019: ca tính tay ở phụ lục D.3 của Chilukuri 2026 (logit -2,0089; 11,8%; sau PET âm tính 7,8%)
const near = (a, b, e, m) => { assert(Math.abs(a - b) <= e, `${m}: ${a} khác ${b}`); n++; };
const bg = RP.briganti19({psa: 15, mri: 1, gg: 3, mm: 13, pct: 30}); near(Math.log(bg / (1 - bg)), -2.0089, 2e-4, 'Briganti logit'); near(bg, .118, 5e-4, 'Briganti'); near(RP.bayes(bg, 0, [.4, .95]), .078, 5e-4, 'Bayes');
eq(RP.briganti19({psa: 9, mri: 1, gg: 1, mm: 10, pct: 0}), RP.briganti19({psa: 9, mri: 1, gg: 2, mm: 10, pct: 0})); eq(RP.briganti19({psa: 9, mri: 2, gg: 4, mm: 10, pct: 0}), RP.briganti19({psa: 9, mri: 2, gg: 5, mm: 10, pct: 0}));
// Bayes phải cho lại giá trị tiên đoán đo được ở từng tầng của Van Bergen 2025: trung bình 22/174 người pN1, cao 64/260
const VB = [.477, .954]; near(RP.bayes(22 / 174, 1, VB), .588, .02, 'PPV TB'); near(1 - RP.bayes(22 / 174, 0, VB), .924, .01, 'NPV TB'); near(RP.bayes(64 / 260, 1, VB), .775, .01, 'PPV cao'); near(1 - RP.bayes(64 / 260, 0, VB), .85, .01, 'NPV cao');
const ap = RP.afterPet(.118, 0); assert(ap[0] < ap[1] && ap[1] < .118 && RP.afterPet(.118, 1)[0] > .118); n++;
// Soeterik: cộng tay hệ số, và tăng dần theo từng yếu tố
near(RP.epeSide({d: .3, mri: 1, gg: 3}), 1 / (1 + Math.exp(3.065 - .2457 - .857 - 1.494)), 1e-12, 'Soeterik'); near(RP.epeSide({d: 0, mri: 0, gg: 0}), 1 / (1 + Math.exp(3.065)), 1e-12, 'Soeterik nền'); eq(RP.epeSide({d: .1, mri: 2, gg: 2}), RP.epeSide({d: .1, mri: 3, gg: 2}));
for (let i = 0; i < 5; i++) assert(RP.epeSide({d: .2, mri: 1, gg: i}) < RP.epeSide({d: .2, mri: 1, gg: i + 1})); n++;
// Decipher
eq(RP.decCls(.44), 0); eq(RP.decCls(.45), 1); eq(RP.decCls(.6), 1); eq(RP.decCls(.61), 2);
const cg = (r, d) => RP.clinGen(r, d)?.pts + '/' + RP.clinGen(r, d)?.tier; eq(cg('low', .2), '0/0'); eq(cg('fav', .2), '1/0'); eq(cg('low', .7), '2/1'); eq(cg('unfav', .5), '3/1'); eq(cg('high', .2), '3/1'); eq(cg('unfav', .7), '4/2'); eq(cg('vhigh', .9), '5/2'); eq(RP.clinGen('int', .5), null); eq(RP.clinGen('low', null), null);
eq(RP.decPost(.3)[1], 5.5); eq(RP.decPost(.5)[0], 5.8); eq(RP.decPost(.8)[1], 26.7);
// PET trong quyết định mổ: hình ảnh quy ước, cT4, sức khỏe và kỳ vọng sống xét trước
eq(C({pet: 'x'}), 'unfint'); eq(C({pet: '0'}), 'unfint'); eq(C({pet: 'n1'}), 'min1'); eq(C({pet: 'm1'}), 'mim1'); eq(C({pet: 'm1', m1: 1}), 'm1'); eq(C({pet: 'n1', cn: 1}), 'n1'); eq(C({pet: 'n1', le: 8}), 'short'); eq(C({pet: 'n1', t: 't4'}), 't4');
eq([.49, .5, 1, 2, 5].map(RP.petYield).join(), '38,57,84,86,97');
// Danh mục tài liệu: số ghi trên nút khớp số mục, và mọi số trích dẫn trong trang đều có mục tương ứng
const page = readFileSync(new URL('./index.html', import.meta.url), 'utf8'), refs = page.split('<ol class="refs">')[1].split('</ol>')[0].match(/<li>/g).length;
eq(page.match(/(Xem|Ẩn) \d+ tài liệu/g).join(), `Xem ${refs} tài liệu,Ẩn ${refs} tài liệu`);
const cited = new Set([...page.matchAll(/\[(\d{1,2}(?:,\d{1,2})*)\]/g)].flatMap(m => m[1].split(',').map(Number)).filter(Boolean)); eq(Math.max(...cited), refs);
// Bản chạy khi mất mạng: mã các tệp trong sw.js phải khớp tệp thật
const {line, NAMES} = await import('./sw-hash.mjs'), sw = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
eq(sw.match(/^const FILES = .*$/m)[0], line(), 'Đã sửa tệp mà chưa chạy: node sw-hash.mjs');
for (const i of JSON.parse(readFileSync(new URL('./manifest.webmanifest', import.meta.url))).icons) assert(NAMES.includes(i.src)); n++;
console.log(n + ' phép kiểm đều đạt');
