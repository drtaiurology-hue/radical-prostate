/* Lưu hồ sơ vào một bảng tính trong Google Drive của người dùng.
   - Hỏi mỗi lần mở trang. Chọn "Không" thì không tải và không gửi gì tới Google.
   - Chỉ xin quyền drive.file: trang chỉ thấy tệp do chính nó tạo, không đọc được tệp khác trong Drive.
   - Mỗi lần lưu thêm một dòng mới, không ghi đè dòng cũ.
   - Mã đăng nhập chỉ giữ trong bộ nhớ của trang, đóng trang là mất.
   CLIENT_ID không phải mật khẩu; Google chỉ nhận nó từ địa chỉ trang đã khai báo. Để trống thì tính năng này tắt. */
(() => {
const CLIENT_ID = '370079714977-qsnmil4k7kp18563l7n4oeo2kd0el1gg.apps.googleusercontent.com';
const SCOPE = 'https://www.googleapis.com/auth/drive.file', KEY = 'radical-prostate-dang-nhap';
const FILE = 'Hồ sơ cắt tuyến tiền liệt tận gốc', TAB = 'Hồ sơ', MIME = 'application/vnd.google-apps.spreadsheet';
const DRIVE = 'https://www.googleapis.com/drive/v3/files', SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets/';
const page = window.RP_PAGE, form = document.getElementById('form'), $ = id => document.getElementById(id);
if (!CLIENT_ID || !page || !/^https?:$/.test(location.protocol)) return;
const HOME = new URL('./', location.href).href.split(/[?#]/)[0];
let token = null, until = 0, sheet = null, who = '', was = '', dirty = false, busy = false;

/* ---------- Đọc và ghi lại các ô trên trang ---------- */
const inputs = () => [...form.querySelectorAll('input')].filter(e => e.id !== 'ma' && !e.matches('.ngay [type=text]'));   // ô ngày: chỉ lưu ô gốc yyyy-mm-dd
const off = e => { for (let p = e.parentElement; p && p !== form; p = p.parentElement) if (p.hidden && !/^f-(pre|post|fu)$/.test(p.id)) return true; return false; };
const state = () => { const r = {}, i = {}; for (const e of inputs()) if (e.type === 'radio') { if (e.checked) r[e.name] = e.value; } else if (e.value) i[e.id] = e.value; return {v: 2, r, i}; };
function load(s) {
  if ((s.v || 1) < 2 && s.r.ktx === 'rt' && s.i.bd) { const {bd, ...i} = s.i; s = {...s, i: {...i, be: bd}}; }   // bản 1 chỉ có ngày kết thúc xạ trị
  page.clear();
  for (const e of inputs()) if (e.type === 'radio') { if (e.name in s.r) e.checked = e.value === s.r[e.name]; } else if (e.id in s.i) e.value = s.i[e.id];
  if (!s.r.tx && (s.r.pgg || s.i.op)) $('tx-mo').checked = true;          // hồ sơ lưu trước khi có mục Điều trị đều là người bệnh đã mổ
  page.render(); dirty = false;
}
const blank = () => { const s = state(); return !Object.keys(s.i).length && !['gg', 't', 'pgg'].some(k => s.r[k]); };
const text = id => { const e = $(id), s = off(e) ? '' : e.value.trim(), n = s.replace(',', '.'); return /^\d+(\.\d+)?$/.test(n) ? +n : s; };
const pick = name => { const e = form.querySelector(`input[name="${name}"]:checked`); return !e || off(e) ? '' : e.nextElementSibling.firstChild.textContent.trim(); };
const day = s => s ? s.split('-').reverse().join('/') : '';
const psas = () => Array.from({length: 12}, (_, k) => [$('d' + k).value, $('v' + k).value.trim()]).filter(x => x[0] && x[1]).map(([d, v]) => `${day(d)}: ${v}`).join('; ');
const now = () => { const d = new Date(), p = x => String(x).padStart(2, '0'); return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const xep = t => String(t).replace(/^(\d\d?)\/(\d\d?)\/(\d{4})/, (_, d, m, y) => `${y}-${m.padStart(2, 0)}-${d.padStart(2, 0)}`), hien = t => String(t).replace(/^(\d{4})-(\d\d)-(\d\d)/, '$3/$2/$1');   // hồ sơ cũ ghi yyyy-mm-dd
const CODE = 'Mã người bệnh', TIME = 'Thời điểm lưu', DATA = 'Dữ liệu để mở lại (không sửa)';
const COLS = [
  [TIME, now], [CODE, () => $('ma').value.trim()],
  ['Tuổi', () => text('age')], ['Sức khỏe chung', () => pick('health')], ['Đủ sức khỏe để mổ', () => pick('fit')],
  ['PSA trước sinh thiết (ng/mL)', () => text('psa')], ['ISUP sinh thiết', () => pick('gg')], ['Giai đoạn cT', () => pick('t')],
  ['Số mẫu sinh thiết', () => text('taken')], ['Số mẫu dương tính', () => text('positive')], ['cN', () => pick('cn')], ['cM', () => pick('m1')],
  ['MRI', () => pick('mri')], ['PI-RADS', () => pick('pir')], ['Thể tích tuyến (mL)', () => text('vol')], ['MRI bên phải', () => pick('mrr')], ['ISUP bên phải', () => pick('ggr')],
  ['MRI bên trái', () => pick('mrl')], ['ISUP bên trái', () => pick('ggl')], ['Sinh thiết nhắm đích', () => pick('tb')], ['ISUP nhắm đích', () => pick('ggt')],
  ['Đường kính u (mm)', () => text('mm')], ['Số mẫu hệ thống', () => text('sys')], ['Mẫu hệ thống ISUP từ 2', () => text('syscs')],
  ['PSMA PET trước mổ', () => pick('pet')], ['Số hạch bắt PSMA', () => pick('petn')], ['Decipher sinh thiết', () => text('dec')], ['Gen di truyền', () => pick('germ')], ['Ashkenazi hoặc tiền sử gia đình', () => pick('fam')],
  ['Mổ hay không mổ', () => pick('tx')], ['Hướng không mổ', () => pick('ktx')], ['ADT kèm xạ trị', () => pick('adt')], ['Ngày bắt đầu theo dõi, ADT hoặc xạ trị', () => off($('bd')) ? '' : day($('bd').value)], ['Ngày kết thúc xạ trị', () => off($('be')) ? '' : day($('be').value)],
  ['ISUP bệnh phẩm', () => pick('pgg')], ['Xâm lấn ngoài vỏ bao', () => pick('epe')], ['Xâm lấn túi tinh', () => pick('svi')], ['Diện cắt', () => pick('sm')],
  ['Hạch chậu sau mổ', () => pick('node')], ['Số hạch dương tính', () => text('nodes')], ['PSA 4–8 tuần sau mổ', () => pick('psa1')], ['Số tháng chưa tái phát', () => text('free')], ['Decipher bệnh phẩm', () => text('decp')],
  ['Ngày mổ', () => off($('op')) ? '' : day($('op').value)], ['Đã xạ trị sau mổ', () => pick('rt')], ['Các lần đo PSA', psas], ['PSMA PET khi PSA tăng', () => pick('petf')],
  ['Tiểu không kiểm soát', () => pick('iu')], ['Cương dương', () => pick('ed')], ['Triệu chứng gợi ý tái phát', () => pick('sym')], ['Trầm cảm, lo âu hoặc sợ tái phát', () => pick('mood')],
  ['Kết luận trước mổ', r => r.preV], ['Không tái phát 10 năm, tính trước mổ', r => r.preOk], ['Kết luận điều trị', r => r.postV], ['Không tái phát 10 năm, tính sau mổ', r => r.postOk],
  ['Kết luận theo dõi PSA', r => r.fuV], ['PSA-DT', r => r.dt],
  ['Tóm tắt', r => [r.pre, r.post, r.fu].filter(Boolean).map(a => a.join('\n').replace(/ \[\d+(,\d+)*\]/g, '')).join('\n\n')],
  [DATA, () => JSON.stringify(state())]];

/* ---------- Google ---------- */
class Fail extends Error { constructor(msg, auth, link) { super(msg); this.auth = auth; this.link = link; } }
async function api(url, method = 'GET', body) {
  let res;
  try { res = await fetch(url, {method, headers: {Authorization: 'Bearer ' + token, ...(body && {'Content-Type': 'application/json'})}, body: body && JSON.stringify(body)}); }
  catch { throw new Fail('Không kết nối được tới Google. Kiểm tra mạng rồi thử lại; số liệu vẫn còn trên trang.'); }
  if (res.status === 401) { token = null; throw new Fail('Phiên đăng nhập Google đã hết hạn.', true); }
  if (!res.ok) {
    const e = (await res.json().catch(() => ({}))).error || {};
    if (res.status === 404) { sheet = null; throw new Fail('Không tìm thấy bảng tính, có thể đã bị xóa. Bấm lại để tạo bảng tính mới.'); }
    if ([...(e.details || []), ...(e.errors || [])].some(x => /^(SERVICE_DISABLED|accessNotConfigured)$/.test(x.reason))) {
      const [name, host] = url.startsWith(SHEETS) ? ['Google Sheets API', 'sheets'] : ['Google Drive API', 'drive'], so = CLIENT_ID.split('-')[0];
      throw new Fail(`${name} chưa được bật ở dự án số ${so}. Người quản lý trang cần bật ở đúng dự án này, chờ vài phút rồi thử lại.`, false, [`Mở trang bật ${name}`, `https://console.cloud.google.com/apis/api/${host}.googleapis.com/overview?project=${so}`]);
    }
    throw new Fail(`Google từ chối yêu cầu, dữ liệu chưa được lưu. Lỗi ${res.status}${e.message ? ': ' + String(e.message).slice(0, 220) : '.'}`);
  }
  return res.json();
}
const cell = a => encodeURIComponent(`'${sheet.tab.replace(/'/g, "''")}'${a ? '!' + a : ''}`);
async function open() {                                   // tìm bảng tính trang đã tạo; chưa có thì tạo mới
  if (!who) {
    who = (await api('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)')).user.emailAddress;
    if (was && was !== who) { const old = was; was = ''; throw new Fail(`Tài khoản vừa đăng nhập (${who}) khác tài khoản trước (${old}). Hồ sơ chưa được lưu; bấm lại nếu đúng là tài khoản muốn dùng.`); }
  }
  if (sheet) return sheet;
  const q = `appProperties has { key='trang' and value='radical-prostate' } and mimeType='${MIME}' and trashed=false`;
  let f = (await api(`${DRIVE}?${new URLSearchParams({q, fields: 'files(id,webViewLink)', orderBy: 'createdTime', pageSize: 1})}`)).files[0];
  if (!f) f = await api(`${DRIVE}?fields=id,webViewLink`, 'POST', {name: FILE, mimeType: MIME, appProperties: {trang: 'radical-prostate'}});
  sheet = {id: f.id, url: f.webViewLink};
  try { await header(); } catch (e) { sheet = null; throw e; }
  return sheet;
}
const batch = requests => api(`${SHEETS}${sheet.id}:batchUpdate`, 'POST', {requests});
async function header() {                                 // cột ghép theo tên, nên đổi thứ tự hay thêm cột riêng vẫn lưu đúng chỗ
  const tabs = (await api(`${SHEETS}${sheet.id}?fields=sheets.properties(sheetId,title,gridProperties)`)).sheets.map(x => x.properties);
  const tab = tabs.find(t => t.title === TAB) || tabs[0], sheetId = tab.sheetId || 0; sheet.tab = tab.title;
  const had = ((await api(`${SHEETS}${sheet.id}/values/${cell('1:1')}`)).values || [[]])[0], row = had.map(h => String(h).replace(/^Grade group/, 'ISUP').replace('hệ thống grade group', 'hệ thống ISUP').replace(/^Kết luận sau mổ$/, 'Kết luận điều trị')), miss = COLS.map(c => c[0]).filter(c => !row.includes(c));
  if (!miss.length && row.every((h, i) => h === had[i])) return row;
  if (row.length && [TIME, CODE, DATA].some(c => miss.includes(c))) throw new Fail(`Hàng tiêu đề của bảng tính đã bị đổi (thiếu cột "${[TIME, CODE, DATA].find(c => miss.includes(c))}"). Sửa lại tên cột rồi thử lại.`);
  const all = [...row, ...miss], more = all.length - (tab.gridProperties?.columnCount || 26), todo = [];
  if (more > 0) todo.push({appendDimension: {sheetId, dimension: 'COLUMNS', length: more}});         // bảng tính mới chỉ có 26 cột
  if (!row.length) {
    todo.push({updateSheetProperties: {properties: {sheetId, title: TAB, gridProperties: {frozenRowCount: 1, frozenColumnCount: 2}}, fields: 'title,gridProperties.frozenRowCount,gridProperties.frozenColumnCount'}},
      {repeatCell: {range: {sheetId, startRowIndex: 0, endRowIndex: 1}, cell: {userEnteredFormat: {textFormat: {bold: true}}}, fields: 'userEnteredFormat.textFormat.bold'}});
  }
  if (todo.length) await batch(todo);
  if (!row.length) {
    sheet.tab = TAB;
    try { await batch([{updateSpreadsheetProperties: {properties: {locale: 'vi_VN', timeZone: 'Asia/Ho_Chi_Minh'}, fields: 'locale,timeZone'}}]); } catch (e) { if (e.auth) throw e; /* chỉ là cách hiển thị số, không bắt buộc */ }
  }
  await api(`${SHEETS}${sheet.id}/values/${cell('A1')}?valueInputOption=RAW`, 'PUT', {values: [all]});
  return all;
}
function login(next) {                                    // chuyển sang Google; số liệu đang nhập giữ tạm trong thẻ này và xóa ngay khi quay lại
  const nonce = crypto.randomUUID();
  sessionStorage.setItem(KEY, JSON.stringify({next, who, ma: $('ma')?.value || '', s: next ? state() : null}));
  localStorage.setItem(KEY, nonce);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({client_id: CLIENT_ID, redirect_uri: HOME, response_type: 'token', scope: SCOPE, state: nonce, ...(who ? {login_hint: who} : {prompt: 'select_account'})}));
}

/* ---------- Giao diện ---------- */
const css = document.createElement('style');
css.textContent = `.luu{border:1px solid var(--line);border-radius:8px;padding:14px 16px;display:grid;gap:12px}.luu.tat{border:0;padding:0;margin-block:-14px}.luu label{display:block;font-weight:600;margin-bottom:6px}
.luu .hang{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.luu .chinh,.hoi .chinh{background:var(--key);color:var(--keyink);border-color:var(--key)}.luu button:disabled{opacity:.55;cursor:default}
.luu .tin{font-size:15px}.luu .tin:empty{display:none}.luu .tin.loi{color:var(--warn);font-weight:500}.luu a{display:inline-flex;align-items:center;min-height:44px;font-weight:500}
.hoi{width:min(520px,calc(100vw - 32px));max-height:min(86dvh,720px);padding:24px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);overflow:auto}.hoi::backdrop{background:rgba(6,18,30,.62)}
.hoi h2{font-size:22px;line-height:1.3}.hoi p{margin-top:12px}.hoi .nut{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}.hoi .nut button{flex:1 1 140px}.hoi ul{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:8px}
.hoi li button{width:100%;text-align:left;font-weight:500;border-color:var(--line);padding:10px 14px;line-height:1.4}.hoi li b,.hoi li span{display:block}.hoi li span{color:var(--soft);font-size:14px}.hoi input{margin-top:14px}`;
document.head.append(css);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const btn = (id, label, fn, cls = '') => el('button', {type: 'button', id, textContent: label, className: cls, onclick: fn});
function ask(title, lines, yes, no) {                     // trả về true khi chọn nút chính; Esc là "Không"
  return new Promise(done => {
    const h = el('h2', {id: 'hoi-t', textContent: title}), d = el('dialog', {className: 'hoi'}, h, ...lines.map(t => el('p', {}, t)),
      el('div', {className: 'nut'}, btn('hoi-co', yes, () => d.close('co'), 'chinh'), btn('hoi-khong', no, () => d.close('khong'))));
    d.setAttribute('aria-labelledby', 'hoi-t');
    d.addEventListener('close', () => { d.remove(); done(d.returnValue === 'co'); });
    document.body.append(d); d.showModal(); d.querySelector('#hoi-co').focus();
  });
}
const box = el('div', {className: 'luu', id: 'luu'}), msg = el('p', {className: 'tin'}); msg.setAttribute('role', 'status');
const say = (t, bad, link) => { msg.textContent = t; msg.classList.toggle('loi', !!bad); if (link) msg.append(el('br'), el('a', {textContent: link[0], href: link[1], target: '_blank', rel: 'noopener'})); };
const PRIV = $('rieng-tu').textContent;
function panel(on) {
  $('rieng-tu').textContent = on ? 'Trang tính ngay trên máy; số liệu chỉ gửi vào Google Drive của bác sĩ khi bấm “Lưu hồ sơ”.' : PRIV;
  $('la-vi-du').hidden = on; box.classList.toggle('tat', !on);
  if (!on) box.replaceChildren(el('div', {className: 'hang'}, el('span', {textContent: 'Không lưu dữ liệu.'}), btn('luu-bat', 'Bật lưu vào Google Drive', start, 'txt')), msg);
  else {
    const code = el('input', {type: 'text', id: 'ma', maxLength: 40, autocapitalize: 'characters', spellcheck: false});
    code.setAttribute('autocomplete', 'off');
    const l = el('label', {textContent: CODE}); l.htmlFor = 'ma';
    box.replaceChildren(el('div', {}, l, code, el('p', {className: 'hint', textContent: 'Nên dùng mã tự đặt, không ghi họ tên hay số căn cước.'})),
      el('div', {className: 'hang'}, btn('luu-ghi', 'Lưu hồ sơ', () => run(save), 'chinh'), btn('luu-mo', 'Mở hồ sơ đã lưu', () => run(list))), msg,
      el('a', {id: 'luu-link', textContent: 'Mở bảng tính trong Google Drive', target: '_blank', rel: 'noopener', hidden: true}));
  }
  if (!box.isConnected) form.querySelector('header').after(box);
}
async function run(job) {
  if (busy) return;
  if (!token || Date.now() > until) return login(job === save ? 'save' : 'list');
  busy = true; for (const b of box.querySelectorAll('button')) b.disabled = true;
  try { await job(); }
  catch (e) { if (e.auth) { busy = false; return login(job === save ? 'save' : 'list'); } say(e instanceof Fail ? e.message : 'Có lỗi, dữ liệu chưa được lưu.', true, e.link); if (!(e instanceof Fail)) console.error(e); }
  finally { busy = false; for (const b of box.querySelectorAll('button')) b.disabled = false; if (sheet) { $('luu-link').href = sheet.url; $('luu-link').hidden = false; } }
}
async function connect() { say('Đang mở bảng tính…'); await open(); say(`Đang lưu vào Drive của ${who}.`); }
async function save() {
  const ma = $('ma').value.trim();
  if (!ma) { say('Cần nhập mã người bệnh trước khi lưu.', true); $('ma').focus(); return; }
  const hong = [...form.querySelectorAll('.ngay [type=text]')].find(e => e.value && !e.nextElementSibling.value && !off(e));
  if (hong) { say(`Ô “${hong.labels[0]?.textContent || hong.getAttribute('aria-label')}” chưa đúng dạng dd/mm/yyyy nên hồ sơ chưa được lưu.`, true); return; }
  if (blank()) { say('Chưa có số liệu để lưu.', true); return; }
  say('Đang lưu…'); await open();
  const head = await header(), r = page.results(), by = Object.fromEntries(COLS.map(([k, f]) => [k, f(r) ?? '']));
  await api(`${SHEETS}${sheet.id}/values/${cell('A1')}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, 'POST', {values: [head.map(h => Object.hasOwn(by, h) ? by[h] : '')]});
  dirty = false; say(`Đã lưu hồ sơ ${ma} lúc ${now().slice(11)} vào Drive của ${who}.`);
}
async function list() {
  say('Đang đọc bảng tính…'); await open();
  const rows = (await api(`${SHEETS}${sheet.id}/values/${cell()}`)).values || [[]], h = rows[0], at = n => h.indexOf(n);
  if ([TIME, CODE, DATA].some(n => at(n) < 0)) throw new Fail('Hàng tiêu đề của bảng tính đã bị đổi nên không đọc được hồ sơ.');
  const last = new Map();
  for (const x of rows.slice(1)) if (x[at(CODE)] && x[at(DATA)]) { const k = String(x[at(CODE)]), o = last.get(k); if (!o || xep(x[at(TIME)]) >= xep(o[at(TIME)])) last.set(k, x); }
  say(''); if (!last.size) { say('Bảng tính chưa có hồ sơ nào.'); return; }
  const all = [...last.values()].sort((a, b) => xep(b[at(TIME)]).localeCompare(xep(a[at(TIME)])));
  const ul = el('ul'), find = el('input', {type: 'text', placeholder: 'Tìm theo mã'}); find.setAttribute('aria-label', 'Tìm theo mã người bệnh');
  const h2 = el('h2', {id: 'hoi-t', textContent: 'Hồ sơ đã lưu'}), d = el('dialog', {className: 'hoi', id: 'hoi-ds'}, h2);
  if (dirty) d.append(el('p', {textContent: 'Số liệu đang nhập chưa lưu và sẽ bị thay khi mở hồ sơ khác.'}));
  const draw = () => ul.replaceChildren(...all.filter(x => String(x[at(CODE)]).toLowerCase().includes(find.value.trim().toLowerCase())).map(x => {
    const v = ['Kết luận theo dõi PSA', 'Kết luận điều trị', 'Kết luận trước mổ'].map(n => x[at(n)]).find(Boolean) || '', b = btn('', '', () => {
      let s; try { s = JSON.parse(x[at(DATA)]); if (!s.r || !s.i) throw 0; } catch { d.close(); say('Hồ sơ này không đọc được vì cột dữ liệu đã bị sửa.', true); return; }
      d.close(); load(s); $('ma').value = x[at(CODE)]; say(`Đã mở hồ sơ ${x[at(CODE)]}, lưu lúc ${hien(x[at(TIME)])}.`);
    });
    b.append(el('b', {textContent: x[at(CODE)]}), el('span', {textContent: [hien(x[at(TIME)]), v].filter(Boolean).join('. ')})); return el('li', {}, b);
  }));
  find.oninput = draw; draw();
  d.append(find, ul, el('div', {className: 'nut'}, btn('ds-dong', 'Đóng', () => d.close())));
  d.setAttribute('aria-labelledby', 'hoi-t'); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}
async function start() { if (!navigator.onLine) { say('Đang không có mạng nên chưa xin được quyền Google Drive. Trang vẫn tính bình thường.', true); return; } login(null); }

/* Đang lưu mà xóa trắng khi chưa lưu thì hỏi lại */
for (const id of ['clear', 'reset']) $(id).addEventListener('click', async e => {
  if (!$('ma')) return;
  if (dirty && !$(id).dataset.ok) { e.stopImmediatePropagation(); if (await ask('Bỏ số liệu chưa lưu?', ['Số liệu của người bệnh đang nhập chưa được lưu vào Google Drive.'], 'Bỏ', 'Quay lại')) { $(id).dataset.ok = 1; $(id).click(); delete $(id).dataset.ok; } return; }
  $('ma').value = ''; dirty = false; say('');
}, true);
form.addEventListener('input', e => { if (e.target.name !== 'tab' && e.target.id !== 'ma') dirty = true; });

/* ---------- Mở trang ---------- */
addEventListener('pageshow', e => { if (e.persisted) { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } });
(async () => {
  const back = new URLSearchParams(location.hash.slice(1)), nonce = localStorage.getItem(KEY);
  let kept = null; try { kept = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* bỏ qua */ }
  sessionStorage.removeItem(KEY); localStorage.removeItem(KEY);
  if (back.has('state')) {
    history.replaceState(null, '', HOME);
    const good = nonce && back.get('state') === nonce && back.get('access_token') && (back.get('scope') || '').split(' ').includes(SCOPE);
    panel(!!good || !!kept?.next);
    if (good) { token = back.get('access_token'); until = Date.now() + (+back.get('expires_in') - 60) * 1000; was = kept?.who || ''; }
    if (kept?.s) { load(kept.s); $('ma').value = kept.ma; dirty = true; } else if (good) page.clear();
    if (!good) return say(back.get('error') === 'access_denied' ? 'Chưa được cấp quyền Google Drive nên dữ liệu chưa được lưu.' : 'Không xác nhận được đăng nhập Google. Thử lại lần nữa.', true);
    return run(kept?.next === 'save' ? save : kept?.next === 'list' ? list : connect);
  }
  if (kept?.s) {                                          // quay lại giữa chừng, chưa đăng nhập xong
    panel(true); load(kept.s); $('ma').value = kept.ma; dirty = true;
    return say('Chưa đăng nhập Google nên hồ sơ chưa được lưu. Số liệu vẫn còn trên trang.', true);
  }
  panel(false);
  if (await ask('Bác sĩ có muốn lưu dữ liệu bệnh nhân lại để theo dõi về sau không?', ['Nếu chọn “Có”, trang xin quyền Google Drive để tạo một bảng tính trong Drive của bác sĩ. Trang chỉ mở được bảng tính do chính nó tạo.', el('span', {}, 'Dữ liệu sức khỏe cần có sự đồng ý của người bệnh trước khi lưu. ', el('a', {href: 'https://drtaiurology-hue.github.io/radical-prostate/rieng-tu.html', target: '_blank', rel: 'noopener', textContent: 'Quyền riêng tư'})), ...(navigator.standalone ? ['Nếu Google báo lỗi đăng nhập khi mở từ biểu tượng trên màn hình chính, hãy mở trang bằng Safari rồi chọn lại.'] : [])], 'Có', 'Không')) start();
})();
})();
