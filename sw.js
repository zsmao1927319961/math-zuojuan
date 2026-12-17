/* Service Worker：网络优先 + 静态壳缓存。支持 iPad PWA 主屏打开，断网时仍能显示界面壳。 */
const CACHE = 'shuxue-zuojuan-v178';
const SHELL = [
  './',
  './index.html',
  './zy.html',
  './lianxi.html',
  './mock.html',
  './ditu.html',
  './beifen.html',
  './beisheng/index.html',
  './fenxi/index.html',
  './fenxi/assets/style.css',
  './fenxi/assets/app.js',
  './fenxi/assets/data.js',
  './xiaosi1.html',
  './zuowen.html',
  './pjx.html',
  './txbs.html',
  './ztfl.html',
  './data/ztfl_data.js',
  './txbs_data.js',
  './zhengzhi_tiku.html',
  './zhengzhi_tiku_data.js',
  './gate.js',
  './gsbs.html',
  './gsbs_data.js',
  './zhenti801.html',
  './math.html',
  './app.js',
  './katex/katex.min.css',
  './katex/katex.min.js',
  './marked/marked.min.js',
  './katex/fonts/KaTeX_AMS-Regular.woff2',
  './katex/fonts/KaTeX_Caligraphic-Bold.woff2',
  './katex/fonts/KaTeX_Caligraphic-Regular.woff2',
  './katex/fonts/KaTeX_Fraktur-Bold.woff2',
  './katex/fonts/KaTeX_Fraktur-Regular.woff2',
  './katex/fonts/KaTeX_Main-Bold.woff2',
  './katex/fonts/KaTeX_Main-BoldItalic.woff2',
  './katex/fonts/KaTeX_Main-Italic.woff2',
  './katex/fonts/KaTeX_Main-Regular.woff2',
  './katex/fonts/KaTeX_Math-BoldItalic.woff2',
  './katex/fonts/KaTeX_Math-Italic.woff2',
  './katex/fonts/KaTeX_SansSerif-Bold.woff2',
  './katex/fonts/KaTeX_SansSerif-Italic.woff2',
  './katex/fonts/KaTeX_SansSerif-Regular.woff2',
  './katex/fonts/KaTeX_Script-Regular.woff2',
  './katex/fonts/KaTeX_Size1-Regular.woff2',
  './katex/fonts/KaTeX_Size2-Regular.woff2',
  './katex/fonts/KaTeX_Size3-Regular.woff2',
  './katex/fonts/KaTeX_Size4-Regular.woff2',
  './katex/fonts/KaTeX_Typewriter-Regular.woff2',
  './style.css',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './favicon.ico'
];

self.addEventListener('install', (e) => {
  // 逐条缓存，单个失败不拖垮整个安装
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.allSettled(SHELL.map((u) => c.add(u)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 接收页面请求：立即接管（skipWaiting + claim），配合前端自动刷新
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // API、题库图片、外部 CDN：一律走网络，不缓存（避免旧数据/超大缓存）
  // 用 includes 而非 startsWith：GitHub Pages 部署在 /math-zuojuan/ 子路径下，
  // pathname 是 /math-zuojuan/data/...，按根路径判断会漏网，把题库和全部图片塞进缓存
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/api/') || url.pathname.includes('/data/')) return;

  // 静态资源：网络优先，成功则更新缓存；断网回退缓存
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
