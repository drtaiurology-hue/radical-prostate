/* Cài lên màn hình chính, chạy khi không có mạng và báo khi có bản mới.
   Không lưu và không gửi số liệu người bệnh. */
(async () => {
  try {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    const reg = await navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'});
    let shown = false, asked = false;
    const offer = () => {
      if (shown || !reg.waiting || !navigator.serviceWorker.controller) return;
      shown = true;
      const bar = document.createElement('div');
      bar.id = 'ban-moi'; bar.setAttribute('role', 'status');
      bar.style.cssText = 'position:fixed;z-index:9;top:calc(8px + env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));right:max(8px,env(safe-area-inset-right));max-width:560px;margin:auto;padding:12px 14px;border-radius:8px;background:#0b2f4f;color:#fff;border:1px solid #2f5678;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;font-size:15px;line-height:1.4';
      const t = document.createElement('span');
      t.textContent = 'Đã có bản mới. Tải lại sẽ xóa số liệu đang nhập.'; t.style.cssText = 'flex:1 1 100%';
      const btn = (id, label, fill, fn) => {
        const b = document.createElement('button');
        b.type = 'button'; b.id = id; b.textContent = label; b.onclick = fn;
        b.style.cssText = `min-height:44px;padding:0 16px;border-radius:6px;font:inherit;font-weight:600;border:1px solid #fff;background:${fill ? '#fff' : 'transparent'};color:${fill ? '#0b2f4f' : '#fff'}`;
        return b;
      };
      bar.append(t, btn('ban-moi-tai', 'Tải lại', true, () => { asked = true; reg.waiting ? reg.waiting.postMessage('dung-ban-moi') : location.reload(); }), btn('ban-moi-sau', 'Để sau', false, () => bar.remove()));
      document.body.append(bar);
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked) location.reload(); });
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'installed') offer(); });
    });
    offer();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  } catch { /* trình duyệt không cho cài thì trang vẫn chạy bình thường */ }
})();
