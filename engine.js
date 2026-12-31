/* Phần tính toán, không phụ thuộc giao diện. Kiểm thử: test.mjs
   Hệ số: Memorial Sloan Kettering Cancer Center, bản 12/12/2024 (nguồn 1, 2). CAPRA-S: nguồn 3.
   MRI, PSMA PET và gen: mô hình riêng, không nhân vào xác suất MSKCC (nguồn 28 đến 46). */
var RP = (() => {
  // Thứ tự: hằng số, tuổi, PSA, spline 1, spline 2, [GG2..GG5], [cT2a, cT2b, cT2c, cT3], mẫu dương, mẫu âm
  const PRE = {
    cores: {
      bcr: [6.27240656, -0.0055112, -0.44297705, 0.003802, -0.01059234, [-1.03528693, -2.01205601, -2.41622722, -2.7369239], [-0.2653079, -0.55098723, -0.53710672, -0.90153], -0.04892766, 0.04203013],
      ece: [-4.14615912, 0.03263727, 0.22419499, -0.00151357, 0.0041806, [0.62975509, 1.04483516, 1.11988728, 2.04021401], [0.21016394, 0.7631916, 0.56884638, 1.46007476], 0.08760181, -0.06353104],
      lni: [-5.37408605, 0.01061319, 0.22266602, -0.00159928, 0.00441175, [0.99889717, 2.03362879, 2.17702562, 2.87515732], [0.17084652, 0.49919005, 0.46102494, 0.74403104], 0.05972006, -0.09466818],
      ocd: [4.03916815, -0.03091248, -0.23245617, 0.00152155, -0.00419601, [-0.66445702, -1.14834872, -1.20528662, -2.1840382], [-0.22318145, -0.752952, -0.51980437, -1.51243948], -0.08434317, 0.06529789],
      svi: [-6.11427809, 0.02483733, 0.1475095, -8.5465e-4, 0.00234133, [1.11283762, 1.89864418, 2.06573755, 2.97808178], [0.13563953, 0.43790414, 0.67764059, 0.80895957], 0.07682603, -0.10972019],
      gamma: 1.04739984, death: [2.52051841, 2.15978642, 0.39659503]},
    plain: {
      bcr: [6.34845727, -0.00211646, -0.42475212, 0.00353219, -0.0098305, [-1.20123133, -2.20716939, -2.61752267, -2.98888801], [-0.33123718, -0.71511838, -0.74038841, -1.17324936], 0, 0],
      ece: [-4.3619472, 0.02789286, 0.25391759, -0.00185119, 0.00512636, [0.9456123, 1.38600414, 1.47229518, 2.52672521], [0.29223705, 0.8045909, 0.85209752, 1.67265063], 0, 0],
      lni: [-5.83057151, 0.00521158, 0.18754729, -0.00122617, 0.0033653, [1.52752948, 2.57873595, 2.75375893, 3.50034615], [0.26172062, 0.55860494, 0.84874365, 1.09527926], 0, 0],
      ocd: [4.29308859, -0.02662001, -0.26009513, 0.00185438, -0.005129, [-0.97346299, -1.4674392, -1.55598833, -2.62627438], [-0.31267024, -0.81414158, -0.82816419, -1.70223149], 0, 0],
      svi: [-5.96514874, 0.01303056, 0.16554996, -9.5842e-4, 0.00262538, [1.24764853, 2.04455038, 2.19455366, 3.17089909], [0.28661144, 0.58408599, 1.04372486, 1.23384554], 0, 0],
      gamma: 1.09196115, death: [2.54179362, 2.06148746, 0.39673119]}};
  // Sau mổ: [hằng số, tuổi, PSA, spline 1, spline 2, GG giải phẫu bệnh, EPE, túi tinh, hạch, bờ, GG sinh thiết, cT]
  const POST = {
    clinical: {b: [5.80317571, 0.00659938, -0.29742375, 0.00273208, -0.00763149, [-0.76073847, -1.54991787, -1.91327328, -2.11797312], -0.60889233, -0.45156925, -1.17087938, -0.93135164, [-0.58866908, -0.90843098, -0.99959129, -0.69624139], [-0.16596296, -0.329596, -0.27157588, -0.34163213]],
      gamma: 0.93808757, death: [2.67586514, 2.07513814, 0.38866893]},
    plain: {b: [5.76763364, 0.00310155, -0.28599905, 0.0025746, -0.0071869, [-1.10495679, -2.15504092, -2.68503229, -2.73858376], -0.66726362, -0.46645624, -1.222055, -0.93530105],
      gamma: 0.95008472, death: [2.66820518, 2.08360974, 0.39225346]}};
  const K = [0.2, 4.8, 7.35, 307];
  const cub = (x, k) => Math.max(x - k, 0) ** 3;
  const spline = (x, k) => cub(x, k) - cub(x, K[2]) * (K[3] - k) / (K[3] - K[2]) + cub(x, K[3]) * (K[2] - k) / (K[3] - K[2]);
  const psaTerm = (b, x) => b[2] * x + b[3] * spline(x, K[0]) + b[4] * spline(x, K[1]);
  const lvl = (arr, i) => i > 0 ? arr[i - 1] : 0;
  const logit = x => 1 / (1 + Math.exp(-x));
  // Mô hình sống còn log-logistic; t0: số năm đã qua không biến cố
  const surv = (xb, g, t, t0 = 0) => (1 + (Math.exp(-xb) * t0) ** (1 / g)) / (1 + (Math.exp(-xb) * t) ** (1 / g));
  const clampT = t => t === 't1' ? 0 : {t2a: 1, t2b: 2, t2c: 3, t3a: 4, t3b: 4}[t];

  // Trước mổ. o: age, psa, gg 1-5, t ('t1','t2a'..'t3b'), pos, neg (null khi không có số mẫu)
  function preop(o) {
    const cores = o.pos != null && o.neg != null, M = cores ? PRE.cores : PRE.plain;
    const pos = cores ? Math.min(o.pos, 20) : 0, neg = cores ? Math.min(o.neg, 20) : 0;
    const xb = b => b[0] + b[1] * o.age + psaTerm(b, o.psa) + lvl(b[5], o.gg - 1) + lvl(b[6], clampT(o.t)) + b[7] * pos + b[8] * neg;
    const x = xb(M.bcr), bfs = t => surv(x, M.gamma, t), [d0, d1, dg] = M.death;
    return {cores, ocd: logit(xb(M.ocd)), ece: logit(xb(M.ece)), svi: logit(xb(M.svi)), lni: logit(xb(M.lni)),
      bfs, css: t => surv(d0 + d1 * bfs(5), dg, t)};
  }
  // Sau mổ. o: age, psa, pgg, epe, svi, lni, sm (0/1), free (tháng không tái phát), và gg, t nếu có dữ liệu lâm sàng
  function postop(o) {
    const cl = o.gg != null && o.t != null, M = cl ? POST.clinical : POST.plain, b = M.b;
    const x = b[0] + b[1] * o.age + psaTerm(b, o.psa) + lvl(b[5], o.pgg - 1) + b[6] * o.epe + b[7] * o.svi + b[8] * o.lni + b[9] * o.sm
      + (cl ? lvl(b[10], o.gg - 1) + lvl(b[11], clampT(o.t)) : 0);
    const t0 = (o.free || 0) / 12, [d0, d1, dg] = M.death, s5 = surv(x, M.gamma, 5);
    return {bfs: t => t <= t0 ? 1 : surv(x, M.gamma, t, t0), css: t => surv(d0 + d1 * s5, dg, t)};
  }
  // CAPRA-S: tổng 0-12
  function capras(o) {
    const p = {psa: o.psa <= 6 ? 0 : o.psa <= 10 ? 1 : o.psa <= 20 ? 2 : 3, gs: [0, 1, 2, 3, 3][o.pgg - 1], sm: o.sm ? 2 : 0, epe: o.epe ? 1 : 0, svi: o.svi ? 2 : 0, lni: o.lni ? 1 : 0};
    const total = Object.values(p).reduce((a, b) => a + b, 0);
    return {p, total, group: total <= 2 ? 0 : total <= 5 ? 1 : 2, pfp: CAPS[Math.min(total, 9)], search5: [72, 39, 17][total <= 2 ? 0 : total <= 5 ? 1 : 2]};
  }
  const CAPS = [[96.3, 94.5], [95.3, 91.0], [89.8, 83.3], [80.7, 72.8], [74.9, 70.2], [63.1, 42.5], [49.2, 25.9], [50.9, 26.9], [26.9, 12.3], [7.3, 0]]; // % không tiến triển 3 và 5 năm

  // Nhóm nguy cơ EAU 2026: 0 thấp, 1 trung bình thuận lợi, 2 trung bình không thuận lợi, 3 cao, 4 tiến triển tại chỗ
  function eau({psa, gg, t, cn}) {
    if (cn || /^t[34]/.test(t)) return 4;
    if (gg >= 4 || psa > 20) return 3;
    if (gg === 3 || (gg === 2 && psa >= 10)) return 2;
    return gg === 2 || psa >= 10 ? 1 : 0;
  }
  // Nhóm nguy cơ NCCN 5.2026 (nguồn 37): low, fav, unfav, high, vhigh; 'int' khi cần tỷ lệ mẫu dương tính để phân nhóm; null khi cN1 hoặc M1
  function nccn({psa, gg, t, cn, m1, pos, neg}) {
    if (cn || m1) return null;
    const t34 = /^t[34]/.test(t), g45 = gg >= 4;
    if ((psa > 40) + t34 + g45 >= 2) return 'vhigh';
    if (psa > 20 || t34 || g45) return 'high';
    const f = (psa >= 10) + (gg >= 2) + (t === 't2b' || t === 't2c');
    if (!f) return 'low';
    if (f >= 2 || gg === 3) return 'unfav';
    if (pos == null || neg == null) return 'int';
    return pos / (pos + neg) >= .5 ? 'unfav' : 'fav';
  }
  // Xâm lấn ngoài vỏ bao từng bên, mô hình Soeterik dùng MRI (nguồn 28, hệ số ở nguồn 29).
  // d: PSA chia thể tích tuyến; mri: 0 không thấy u, 1 khu trú, 2 ngoài vỏ bao, 3 túi tinh; gg: cao nhất ở bên đó, 0 là lành tính
  const epeSide = ({d, mri, gg}) => logit(-3.065 + .819 * d + [0, .857, 2.134, 2.134][mri] + [0, .393, 1.109, 1.494, 1.790, 2.295][gg]);
  // Hạch chậu dương tính, mô hình Briganti 2019 (nguồn 31, hệ số ở nguồn 32). mri: 1 khu trú, 2 ngoài vỏ bao, 3 túi tinh;
  // gg: grade group ở mẫu nhắm đích; mm: đường kính lớn nhất của u chính; pct: % mẫu hệ thống có grade group từ 2
  const briganti19 = ({psa, mri, gg, mm, pct}) => logit(-4.5974 + .0416 * psa + [0, 0, 1.2214, 1.4672][mri] + [0, 0, 0, 1.2032, 1.8063, 1.8063][gg] + .0311 * mm + .0119 * pct);
  // Nguy cơ hạch sau khi có PSMA PET, công thức Bayes. PET: [độ nhạy, độ đặc hiệu] ở nguồn 34 và 35
  const PET = [[.40, .95], [.477, .954]];
  const bayes = (p, pos, [se, sp]) => pos ? p * se / (p * se + (1 - p) * (1 - sp)) : p * (1 - se) / (p * (1 - se) + (1 - p) * sp);
  const afterPet = (p, pos) => PET.map(a => bayes(p, pos, a)).sort((a, b) => a - b);
  // Decipher: 0 thấp (dưới 0,45), 1 trung bình (0,45-0,60), 2 cao (trên 0,60)
  const decCls = x => x < .45 ? 0 : x <= .6 ? 1 : 2;
  // Nhóm lâm sàng-gen (nguồn 39, cách cộng điểm ở nguồn 40): điểm NCCN 0-3 cộng điểm Decipher 0-2; % di căn xa 10 năm [ước tính, KTC 95%]
  function clinGen(risk, dec) {
    const a = {low: 0, fav: 1, unfav: 2, high: 3, vhigh: 3}[risk]; if (a == null || dec == null) return null;
    const pts = a + decCls(dec), tier = pts >> 1;
    return {pts, tier, dm: [[3.5, .7, 6.3], [29.4, 23.8, 35], [54.6, 45.6, 63.6]][tier]};
  }
  // Di căn sau mổ theo Decipher trên bệnh phẩm: % sau 5 và 10 năm (nguồn 41)
  const decPost = x => [[2.4, 5.5], [5.8, 15], [15.2, 26.7]][decCls(x)];
  // Tỷ lệ PSMA PET thấy tổn thương khi tái phát sinh hóa, theo PSA (nguồn 45)
  const petYield = v => v < .5 ? 38 : v < 1 ? 57 : v < 2 ? 84 : v < 5 ? 86 : 97;
  // Thời gian nhân đôi PSA (tháng): ln2 / độ dốc hồi quy tuyến tính của ln(PSA) theo thời gian. pts: [{t: ngày, v}]
  function psadt(pts) {
    const n = pts.length; if (n < 2) return null;
    const mt = pts.reduce((s, p) => s + p.t, 0) / n, my = pts.reduce((s, p) => s + Math.log(p.v), 0) / n;
    let sxy = 0, sxx = 0; for (const p of pts) { sxy += (p.t - mt) * (Math.log(p.v) - my); sxx += (p.t - mt) ** 2; }
    if (!sxx) return null;
    const slope = sxy / sxx;                       // theo ngày
    return {months: slope > 0 ? Math.LN2 / slope / 30.4375 : Infinity, slope};
  }

  // Tỷ suất tử vong nam Việt Nam 2023 theo từng tuổi 0..99 và 100+, UN WPP 2024 (nguồn 6)
  const MX = [.017944,.001469,.001474,.001472,.001450,.001399,.001313,.001197,.001071,.000952,.000863,.000817,.000819,.000877,.000996,.001180,.001420,.001691,.001961,.002186,.002346,.002439,.002480,.002489,.002485,.002482,.002489,.002510,.002547,.002596,.002652,.002705,.002751,.002788,.002823,.002864,.002924,.003015,.003141,.003299,.003478,.003663,.003839,.004002,.004161,.004344,.004581,.004912,.005357,.005923,.006587,.007287,.007958,.008539,.009021,.009451,.009906,.010491,.011285,.012339,.013668,.015234,.016979,.018832,.020742,.022708,.024765,.026991,.029469,.032278,.035483,.039126,.043243,.047858,.052993,.058664,.064891,.071706,.079165,.087371,.096462,.106626,.118043,.130821,.144987,.160388,.176805,.194062,.212097,.231251,.252078,.275377,.301925,.331922,.365168,.400585,.436686,.472171,.505928,.537869,.600245];
  function lifeExpectancy(x) {
    let l = 1, T = 0;
    for (let a = x; a < 100; a++) { const q = MX[a] / (1 + .5 * MX[a]); T += l * (1 - q) + l * q * .5; l *= 1 - q; }
    return T + l / MX[100];
  }
  // Mức phù hợp với cắt tận gốc, theo EAU 2026 (nguồn 5). le: kỳ vọng sống (năm)
  // pet: 'x' chưa chụp, '0' âm tính, 'n1' hạch chậu, 'm1' di căn xa; m1 và cn theo hình ảnh quy ước
  function candidate({m1, cn, t, fit, le, psa, gg, pet}) {
    if (m1) return 'm1';
    if (cn) return 'n1';
    if (t === 't4') return 't4';
    if (!fit) return 'unfit';
    if (Math.round(le * 10) < 100) return 'short';
    if (pet === 'm1') return 'mim1';
    if (pet === 'n1') return 'min1';
    return ['low', 'favint', 'unfint', 'high', 'la'][eau({psa, gg, t, cn})];
  }
  // Điều trị sau mổ khi đã có giải phẫu bệnh (nguồn 5). psa1: 0 dưới 0,1; 1 từ 0,1; nodes: số hạch dương
  // m1, cn: giai đoạn trước mổ trên hình ảnh quy ước; som: đo PSA trước tuần thứ 4; node: 'x' chưa nạo hạch
  function adjuvant({psa1, lni, nodes, pgg, epe, svi, m1, cn, node, som}) {
    if (m1) return 'm1';
    if (psa1) return som ? 'som' : 'persist';
    if (cn && node === 'x') return 'cnx';
    if (lni) return nodes <= 2 ? 'n1low' : 'n1high';
    return pgg >= 4 && (epe || svi) ? 'art' : 'watch';
  }
  // Diễn biến PSA sau mổ. pts: [{t: ngày, v}] đã sắp theo ngày; op: ngày mổ. Dưới 0,1 coi là không đo được
  function status(pts, op) {
    const n = pts.length; if (!n) return 'none';
    const last = pts[n - 1], prev = pts[n - 2];
    let rises = 0; for (let i = n - 1; i > 0 && pts[i].v > pts[i - 1].v; i--) rises++;
    if (last.v < .1) return rises >= 2 && pts[n - 3].v > 0 ? 'ultra' : 'clear';
    if (!pts.some(p => p.v < .1) && pts[0].t - op <= 90) return last.t - op < 28 ? 'early' : 'persist';
    return rises >= 2 || (prev && prev.v >= .2 && last.v > prev.v) ? 'bcr' : 'check';
  }
  // Các lần đo dùng cho PSA-DT: từ 0,1 trở lên, trong 12 tháng tính đến lần cuối, cách nhau ít nhất 4 tuần, đủ 3 lần
  function dtPoints(pts) {
    if (!pts.length) return [];
    const end = pts[pts.length - 1].t, out = [];
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; if (p.v < .1 || end - p.t > 366) break; if (!out.length || out[0].t - p.t >= 28) out.unshift(p); }
    return out;
  }
  // Khi PSA có lúc giảm trong 12 tháng, một lần đo cao trước đó làm PSA-DT dài ra giả tạo. Chỉ dùng PSA-DT dài để xếp nguy cơ thấp
  // khi các lần đo từ mức thấp nhất trở đi (ít nhất 3 lần) cũng cho PSA-DT trên 12 tháng
  function dtDai(dp) {
    let i = 0; dp.forEach((p, j) => { if (p.v <= dp[i].v) i = j; });
    const len = dp.slice(i), d = len.length >= 3 ? psadt(len).months : null;
    return d != null && d > 12 && d < Infinity;
  }
  // Nhóm nguy cơ tái phát sinh hóa EAU: 1 cao, 0 thấp, null chưa đủ dữ liệu. dt: tháng
  const bcrRisk = (dt, pgg) => pgg >= 4 || (dt != null && dt <= 12) ? 1 : dt == null ? null : 0;
  const srt5 = v => v <= 0.2 ? 71 : v <= 0.5 ? 63 : v <= 1 ? 54 : v <= 2 ? 43 : 37; // % không thất bại sinh hóa 5 năm sau xạ cứu vớt (nguồn 13)

  /* Không mổ. Mức: 2 khuyến cáo, 1 có thể, 0 không nên (EAU 2026 mục 6.2.1, 6.3, 6.6.9; kỳ vọng sống dưới 10 năm có thêm NCCN)
     as: theo dõi tích cực; rt: xạ trị; ww: theo dõi chờ đợi; sys: điều trị toàn thân */
  function nonop({m1, cn, t, le, psa, gg}) {
    const short = le != null && Math.round(le * 10) < 100, g = m1 ? 'm1' : cn ? 'n1' : ['low', 'favint', 'unfint', 'high', 'la'][eau({psa, gg, t, cn})];
    const L = {m1: [0, 1, 0, 2], n1: [0, 2, 0, 1], la: [0, 2, 0, 1], high: [0, 2, 0, 1], unfint: [0, 2, 0, 0], favint: [1, 2, 0, 0], low: [2, 0, 0, 0]}[g].slice();
    if (short && g !== 'm1') {
      L[0] = 0;
      if (g === 'la' || g === 'n1') L[2] = 1; else { L[2] = 2; L[1] = g === 'high' || (g !== 'low' && le > 5) ? 1 : 0; }
    }
    return {g, short, as: L[0], rt: L[1], ww: L[2], sys: L[3], abi: !m1 && (!!cn || (/^t[34]/.test(t || '')) + (gg >= 4) + (psa >= 40) >= 2)};
  }
  /* Thất bại sinh hóa sau xạ trị theo Phoenix: PSA cao hơn mức thấp nhất trước đó từ 2 ng/mL */
  function phoenix(pts) {
    let nadir = null, fail = null;
    for (const p of pts) { if (nadir && fail == null && p.v >= nadir.v + 2 - 1e-9) fail = p.t; if (!nadir || p.v <= nadir.v) nadir = fail == null ? p : nadir; }
    const n = pts.length;
    return {nadir, fail, up: n > 1 && pts[n - 1].v > pts[n - 2].v && pts[n - 1].v > nadir.v};
  }
  /* PSA tiến triển khi đang dùng ADT: tăng ba lần liên tiếp cách nhau từ 1 tuần, hai lần cao hơn nadir từ 50%, PSA trên 2 ng/mL */
  function crpc(pts) {
    const n = pts.length; if (n < 4) return false;
    const q = pts.slice(-4), low = Math.min(...pts.slice(0, -3).map(p => p.v));
    return q.every((p, i) => !i || (p.v > q[i - 1].v && p.t - q[i - 1].t >= 7)) && q.slice(1).filter(p => p.v >= 1.5 * low - 1e-9).length >= 2 && q[3].v > 2;
  }
  return {preop, postop, capras, eau, psadt, srt5, lifeExpectancy, candidate, adjuvant, status, dtPoints, dtDai, bcrRisk, nonop, phoenix, crpc,
    nccn, epeSide, briganti19, bayes, afterPet, decCls, clinGen, decPost, petYield};
})();
if (typeof module !== 'undefined') module.exports = RP;
