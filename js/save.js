// 存档：多处保存 + 校验 + 轮换备份 + 导出导入，尽量保证不丢档
const Save = (() => {
  const KEY = 'yinian_save_main';
  const BAK = 'yinian_save_bak_';    // 轮换备份 0..4
  const BAK_N = 5;
  const BAK_EVERY = 5 * 60 * 1000;   // 每 5 分钟写一份备份
  const VERSION = 1;
  let lastBak = 0;
  let db = null;

  function hash(str) { // 简单校验和，用来发现损坏的存档
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16);
  }
  function pack(state) {
    const body = JSON.stringify(state);
    return JSON.stringify({ v: VERSION, at: Date.now(), sum: hash(body), body });
  }
  function unpack(text) {
    try {
      const o = JSON.parse(text);
      if (!o || !o.body || hash(o.body) !== o.sum) return null;
      return { at: o.at, state: JSON.parse(o.body) };
    } catch (e) { return null; }
  }

  // IndexedDB 镜像（浏览器清理 localStorage 时多一层保险）
  function openDB() {
    return new Promise(res => {
      if (!window.indexedDB) return res(null);
      const r = indexedDB.open('yinian', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('saves');
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(null);
    });
  }
  function idbGet(k) {
    return new Promise(res => {
      if (!db) return res(null);
      const t = db.transaction('saves').objectStore('saves').get(k);
      t.onsuccess = () => res(t.result || null); t.onerror = () => res(null);
    });
  }
  function idbPut(k, v) {
    if (!db) return;
    try { db.transaction('saves', 'readwrite').objectStore('saves').put(v, k); } catch (e) {}
  }

  async function init() {
    db = await openDB();
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  }

  // 读档：在所有副本里挑最新的、校验通过的那份
  async function load() {
    const cands = [];
    const push = (src, text) => { if (!text) return; const u = unpack(text); if (u) cands.push({ src, ...u }); };
    try { push('本地', localStorage.getItem(KEY)); } catch (e) {}
    for (let i = 0; i < BAK_N; i++) { try { push('备份' + (i + 1), localStorage.getItem(BAK + i)); } catch (e) {} }
    push('数据库', await idbGet(KEY));
    if (!cands.length) return null;
    cands.sort((a, b) => b.at - a.at);
    return cands[0];
  }

  function write(state) {
    const text = pack(state);
    let ok = false;
    try { localStorage.setItem(KEY, text); ok = true; } catch (e) {}
    idbPut(KEY, text);
    const now = Date.now();
    if (now - lastBak > BAK_EVERY) {
      lastBak = now;
      const slot = Math.floor(now / BAK_EVERY) % BAK_N;
      try { localStorage.setItem(BAK + slot, text); } catch (e) {}
      idbPut(BAK + slot, text);
    }
    return ok;
  }

  // 导出：存档码（可复制保存）和 .json 文件
  function exportCode(state) {
    const text = pack(state);
    return btoa(unescape(encodeURIComponent(text)));
  }
  function importCode(code) {
    try {
      const text = decodeURIComponent(escape(atob(code.trim())));
      return unpack(text);
    } catch (e) { return null; }
  }
  function download(state) {
    const blob = new Blob([pack(state)], { type: 'application/json' });
    const a = document.createElement('a');
    const d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = `一念修仙存档_${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}_${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function importFileText(text) { return unpack(text); }

  function wipe() {
    try { localStorage.removeItem(KEY); for (let i = 0; i < BAK_N; i++) localStorage.removeItem(BAK + i); } catch (e) {}
    if (db) try { db.transaction('saves', 'readwrite').objectStore('saves').clear(); } catch (e) {}
  }

  return { init, load, write, exportCode, importCode, download, importFileText, wipe };
})();
