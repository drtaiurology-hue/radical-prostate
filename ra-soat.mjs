/* Rà soát tài liệu tham khảo. Chỉ đọc và in báo cáo, không sửa tệp nào.
   Dùng: node ra-soat.mjs            tìm bài mới kể từ lần rà soát ghi trong index.html
         node ra-soat.mjs 2026-10-01 tìm từ ngày chỉ định */
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const lan = html.match(/RA_SOAT = '(\d{4}-\d\d-\d\d)'/)?.[1], tu = process.argv[2] || lan;
if (!/^\d{4}-\d\d-\d\d$/.test(tu || '')) throw Error('Thiếu ngày bắt đầu, ví dụ: node ra-soat.mjs 2026-10-01');
const ngu = ms => new Promise(r => setTimeout(r, ms)), bo = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
async function lay(url, kieu = 'text') {
  for (let i = 0; ; i++) {
    try { const r = await fetch(url, {signal: AbortSignal.timeout(25000)}); if (r.ok) return kieu === 'res' ? r : await r[kieu](); throw Error('HTTP ' + r.status); }
    catch (e) { if (i >= 3) return Object.assign(Error(e.message), {hong: url}); await ngu(1200 * (i + 1)); }
  }
}
const E = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/', loi = [];
const pub = async (tep, q) => { await ngu(380); const s = await lay(E + tep + '.fcgi?' + new URLSearchParams({db: 'pubmed', ...q})); if (s instanceof Error) { loi.push(`${tep}: ${s.message}`); return ''; } return s; };

/* 1. Tài liệu đang dùng: rút bài, đính chính, bản cập nhật, số trang của bài đăng trước */
const refs = [...html.match(/<ol class="refs">([\s\S]*?)<\/ol>/)[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m, i) => ({n: i + 1, t: bo(m[1]), doi: m[1].match(/doi\.org\/([^"]+)"/)?.[1]}));
const co = refs.filter(r => r.doi), theoDoi = {};
console.log(`# Rà soát tài liệu, tìm từ ${tu}\n\n## 1. ${refs.length} tài liệu đang dùng, ${co.length} có DOI`);
for (let i = 0; i < co.length; i += 12) {
  const s = await pub('esearch', {term: co.slice(i, i + 12).map(r => `"${r.doi}"[doi]`).join(' OR '), retmax: 50}), ids = [...s.matchAll(/<Id>(\d+)<\/Id>/g)].map(m => m[1]);
  if (!ids.length) continue;
  for (const a of (await pub('efetch', {id: ids.join(','), rettype: 'xml'})).split('<PubmedArticle>').slice(1)) {
    const d = a.match(/<ArticleId IdType="doi">([^<]+)</)?.[1] || a.match(/<ELocationID EIdType="doi"[^>]*>([^<]+)</)?.[1]; if (!d) continue;
    theoDoi[d.toLowerCase()] = {pmid: a.match(/<PMID[^>]*>(\d+)/)[1], rut: /<PublicationType[^>]*>Retracted Publication</.test(a), tap: a.match(/<Volume>([^<]+)/)?.[1], so: a.match(/<Issue>([^<]+)/)?.[1], trang: a.match(/<MedlinePgn>([^<]+)/)?.[1],
      sua: [...a.matchAll(/<CommentsCorrections RefType="(RetractionIn|ErratumIn|ExpressionOfConcernIn|UpdateIn|CorrectedandRepublishedIn)">\s*<RefSource>([^<]*)/g)].map(m => m[1] + ': ' + m[2])};
  }
}
for (const r of co) {
  const x = theoDoi[r.doi.toLowerCase()];
  if (!x) console.log(`- [${r.n}] KHÔNG THẤY trên PubMed: ${r.doi}`);
  else if (x.rut || x.sua.length) console.log(`- [${r.n}] ${x.rut ? 'ĐÃ BỊ RÚT. ' : ''}${x.sua.join(' | ')} (PMID ${x.pmid})`);
  if (x?.trang && /bản trực tuyến/.test(r.t)) console.log(`- [${r.n}] Đã có số in: ${x.tap}(${x.so}):${x.trang} (PMID ${x.pmid})`);
}
console.log(`Đối chiếu được ${co.filter(r => theoDoi[r.doi.toLowerCase()]).length}/${co.length} bài; bị rút: ${co.filter(r => theoDoi[r.doi.toLowerCase()]?.rut).length}.`);

/* 2. Hướng dẫn và mô hình: so với phiên bản ghi trong danh mục */
console.log('\n## 2. Hướng dẫn và mô hình');
const [eau, pre, post, ...pdf] = await Promise.all(['https://uroweb.org/guidelines/prostate-cancer', 'https://www.mskcc.org/nomograms/prostate/pre_op/coefficients', 'https://www.mskcc.org/nomograms/prostate/post_op/coefficients'].map(u => lay(u))
  .concat(['prostate-early', 'genetics'].map(t => lay(`https://www.nccn.org/patients/guidelines/content/PDF/${t}-patient.pdf`, 'res'))));
const ghi = (ten, s, f) => { if (s instanceof Error) { loi.push(`${ten}: ${s.message}`); console.log(`- ${ten}: KHÔNG MỞ ĐƯỢC (${s.message})`); } else console.log(`- ${ten}: ${f(s) || 'không tìm thấy dấu hiệu phiên bản, cần mở xem'}`); };
const dung = (n, f) => refs[n - 1].t.match(f)?.[1], so = (cu, moi) => !moi ? 'không đọc được phiên bản, cần mở xem' : cu === moi ? `không đổi (${moi})` : `CÓ BẢN MỚI: ${moi}, trang đang dùng ${cu}`;
ghi('EAU [5]', eau, s => so(dung(5, /ISBN ([\d-]+)/), s.match(/presented at the EAU Annual Congress[^.<]{0,40}\. ?ISBN ([\d-]+)/)?.[1]));
for (const [n, s] of [[1, pre], [2, post]]) ghi(`MSKCC [${n}]`, s, x => { const m = bo(x).match(/Updated: ([A-Z][a-z]+ \d+, \d{4})/); return so(dung(n, /Cập nhật (\d\d\/\d\d\/\d{4})/), m && new Date(m[1] + ' UTC').toLocaleDateString('en-GB', {timeZone: 'UTC'})); });
for (const [n, r] of [[37, pdf[0]], [38, pdf[1]]]) {
  let t = r; if (!(r instanceof Error)) try { t = execFileSync('pdftotext', ['-', '-'], {input: Buffer.from(await r.arrayBuffer()), maxBuffer: 5e7}).toString().replace(/\s+/g, ' '); } catch (e) { t = Error('cần pdftotext: ' + e.code); }
  ghi(`NCCN [${n}]`, t, x => so(dung(n, /bản (\d+\.\d{4})/), [...x.matchAll(/Version (\d+\.\d{4})/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) === i).join(', ')));
}

/* 3. Bài mới trên PubMed, theo từng phần của trang */
const LON = '("N Engl J Med"[ta] OR "Lancet"[ta] OR "Lancet Oncol"[ta] OR "JAMA"[ta] OR "JAMA Oncol"[ta] OR "J Clin Oncol"[ta] OR "Eur Urol"[ta] OR "Eur Urol Oncol"[ta] OR "Ann Oncol"[ta] OR "BMJ"[ta] OR "NEJM Evid"[ta] OR "J Urol"[ta] OR "J Natl Compr Canc Netw"[ta])', K = '(prostate cancer[ti] OR prostatic neoplasms[majr])';
const TIM = {
  'Hướng dẫn điều trị': `${K} AND (guideline[pt] OR practice guideline[pt] OR guideline*[ti] OR consensus[ti])  AND ${LON}`,
  'Thử nghiệm ngẫu nhiên và phân tích gộp': `${K} AND (randomized controlled trial[pt] OR randomi*[ti] OR phase 3[ti] OR meta-analysis[pt]) AND ${LON}`,
  'Mô hình MSKCC, CAPRA-S, Briganti, Soeterik': `${K} AND (MSKCC[tiab] OR "Memorial Sloan Kettering"[ti] OR CAPRA-S[tiab] OR Briganti[ti] OR nomogram*[ti]) AND validat*[tiab] AND prostatectomy[tiab]`,
  'Tái phát sinh hóa, PSA-DT, PSA tồn dư': `${K} AND ("biochemical recurrence"[ti] OR "doubling time"[tiab] OR "PSA persistence"[tiab] OR "persistent PSA"[tiab]) AND prostatectomy[tiab] AND ${LON}`,
  'Xạ cứu vớt và xạ bổ trợ': `${K} AND ("salvage radiotherapy"[tiab] OR "salvage radiation"[tiab] OR "adjuvant radiotherapy"[tiab]) AND ${LON}`,
  'PSMA PET': `${K} AND PSMA[ti] AND (prospective[tiab] OR phase 3[tiab] OR meta-analysis[pt]) AND ${LON}`,
  'Decipher và gen': `${K} AND (Decipher[tiab] OR "genomic classifier"[tiab] OR BRCA2[ti]) AND ${LON}`,
  'Việt Nam': `${K} AND (Vietnam*[tiab] OR "Viet Nam"[tiab] OR Vietnam[ad]) AND (prostatectomy[tiab] OR survival[tiab] OR nomogram[tiab] OR PSA[tiab])`};
console.log('\n## 3. Bài mới trên PubMed');
const da = new Set(Object.values(theoDoi).map(x => x.pmid)), thay = new Set();
for (const [ten, q] of Object.entries(TIM)) {
  const s = await pub('esearch', {term: `(${q}) AND ("${tu.replace(/-/g, '/')}"[edat] : "3000"[edat]) NOT (comment[pt] OR letter[pt] OR editorial[pt])`, retmax: 40, sort: 'pub_date'}), n = s.match(/<Count>(\d+)/)?.[1] ?? '?', ids = [...s.matchAll(/<Id>(\d+)<\/Id>/g)].map(m => m[1]).filter(x => !da.has(x) && !thay.has(x));
  console.log(`\n### ${ten}: ${n} bài, chưa liệt kê ở trên ${ids.length}`); if (!ids.length) continue;
  ids.forEach(x => thay.add(x));
  let j; try { j = JSON.parse(await pub('esummary', {id: ids.join(','), retmode: 'json'})).result; } catch { loi.push('esummary: ' + ten); continue; }
  for (const x of ids) if (j[x] && !/^Re: /.test(j[x].title)) console.log(`- ${x} | ${j[x].source}, ${j[x].pubdate} | ${bo(j[x].title)}`);
}
if (loi.length) { console.log('\n## Lỗi khi tra\n' + loi.map(x => '- ' + x).join('\n')); process.exitCode = 1; }
