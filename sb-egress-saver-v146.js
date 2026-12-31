/* sb-egress-saver-v146.js — Умное кэширование archive_store через IndexedDB по updated_at
 * Снижает расход Supabase Egress в 10+ раз без потери данных:
 *  - Перед скачиванием большой строки main (~35 МБ) запрашивает только updated_at (~50 байт).
 *  - Если данные не менялись — отдаёт копию из IndexedDB (0 МБ трафика).
 *  - При любом PATCH/POST/PUT к archive_store кэш автоматически обновляется.
 */
(function () {
  'use strict';
  if (window._kmEgressSaverActive || typeof window.fetch !== 'function' || !window.indexedDB) return;
  window._kmEgressSaverActive = true;

  const DB_NAME = 'km_sb_cache_v146';
  const STORE = 'kv';
  const DATA_KEY = 'archive_store_main_body';
  const META_KEY = 'archive_store_main_ts';
  const TTL_MS = 10 * 60 * 1000; // 10 минут без лишних проверок, если только что скачали

  let _dbPromise = null;
  function openDb() {
    if (_dbPromise) return _dbPromise;
    _dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
    return _dbPromise;
  }

  async function idbGet(key) {
    const db = await openDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, 'readonly');
        const req = tx.objectStore(STORE).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
  }

  async function idbSet(key, val) {
    const db = await openDb();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(val, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch (_) { resolve(); }
    });
  }

  const origFetch = window.fetch.bind(window);
  let _lastFreshCheck = 0;

  window.fetch = async function (input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    const method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();

    const isArchiveMain = urlStr.includes('/rest/v1/archive_store') && urlStr.includes('id=eq.main');
    if (!isArchiveMain) return origFetch(input, init);

    // Любая запись инвалидирует метку свежести, чтобы следующее чтение взяло свежие данные
    if (method !== 'GET' && method !== 'HEAD') {
      _lastFreshCheck = 0;
      idbSet(META_KEY, { updated_at: '__dirty__', checkedAt: 0 }).catch(() => {});
      return origFetch(input, init);
    }

    // Не перехватываем лёгкие запросы, которые уже не просят select=data
    if (!urlStr.includes('select=data') && !urlStr.includes('select=*')) {
      return origFetch(input, init);
    }

    try {
      const cachedBody = await idbGet(DATA_KEY);
      const cachedMeta = await idbGet(META_KEY);
      const now = Date.now();

      // Если кэш свежий (< 10 мин) и не помечен грязным — отдаём мгновенно (0 байт!)
      if (cachedBody && cachedMeta && cachedMeta.updated_at && cachedMeta.updated_at !== '__dirty__' && (now - (cachedMeta.checkedAt || 0) < TTL_MS)) {
        return new Response(cachedBody, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }

      // Лёгкая проверка updated_at (~50 байт)
      const metaUrl = urlStr.replace(/select=[^&]+/, 'select=updated_at');
      if (now - _lastFreshCheck > 15000 && cachedBody && cachedMeta && cachedMeta.updated_at && cachedMeta.updated_at !== '__dirty__') {
        _lastFreshCheck = now;
        try {
          const mr = await origFetch(metaUrl, init);
          if (mr.ok) {
            const arr = await mr.json();
            const remoteTs = Array.isArray(arr) && arr[0] && arr[0].updated_at ? arr[0].updated_at : null;
            if (remoteTs && remoteTs === cachedMeta.updated_at) {
              await idbSet(META_KEY, { updated_at: remoteTs, checkedAt: now });
              return new Response(cachedBody, { status: 200, headers: { 'Content-Type': 'application/json' } });
            }
          }
        } catch (_) {}
      }

      // Данных нет или они реально изменились — скачиваем один раз и сохраняем в IndexedDB
      const res = await origFetch(input, init);
      if (res.ok) {
        const txt = await res.clone().text();
        let remoteTs = new Date().toISOString();
        try {
          const mr2 = await origFetch(metaUrl, init);
          if (mr2.ok) {
            const arr2 = await mr2.json();
            if (Array.isArray(arr2) && arr2[0] && arr2[0].updated_at) remoteTs = arr2[0].updated_at;
          }
        } catch (_) {}
        idbSet(DATA_KEY, txt).catch(() => {});
        idbSet(META_KEY, { updated_at: remoteTs, checkedAt: now }).catch(() => {});
      }
      return res;
    } catch (_) {
      return origFetch(input, init);
    }
  };
})();
