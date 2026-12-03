/* 轻量访问密码门：仅用于挡住随手打开的人，不是强安全方案。 */
(function () {
  "use strict";
  if (window.__SITE_GATE__) return;
  window.__SITE_GATE__ = true;

  var AUTH_KEY = "site_gate_v1";
  var AUTH_HASH = "836ddea5da055746f6a34cf2b1c3d61e747790e71061659bf7b0b207516e17ae";
  var SALT = "zz-gate-v1-2027";
  var DAYS = 30;

  function readAuth() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return false;
      var v = JSON.parse(raw);
      return v && v.hash === AUTH_HASH && Number(v.exp) > Date.now();
    } catch (e) {
      return false;
    }
  }

  function saveAuth() {
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify({
        hash: AUTH_HASH,
        exp: Date.now() + DAYS * 864e5
      }));
    } catch (e) {}
  }

  function clearAuth() {
    try { localStorage.removeItem(AUTH_KEY); } catch (e) {}
  }

  if (location.search.indexOf("lock=1") >= 0) clearAuth();

  if (readAuth()) return;

  document.documentElement.classList.add("gate-locked");

  var style = document.createElement("style");
  style.textContent = [
    "html.gate-locked body{visibility:hidden!important}",
    "#gate-overlay{visibility:visible!important;position:fixed;inset:0;z-index:2147483647;background:#f6f2ee;display:flex;align-items:center;justify-content:center;padding:20px;font-family:-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;color:#2b2320}",
    "#gate-overlay *{box-sizing:border-box}",
    "#gate-overlay .gate-card{width:100%;max-width:360px;background:#fffdfa;border:1px solid #e9dfd7;border-radius:20px;box-shadow:0 20px 60px rgba(80,35,25,.15);padding:28px 24px 22px;text-align:center}",
    "#gate-overlay .gate-logo{width:54px;height:54px;margin:0 auto 14px;border-radius:16px;background:linear-gradient(135deg,#8f1d2c,#c04a45);color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;letter-spacing:1px;box-shadow:0 8px 20px rgba(143,29,44,.22)}",
    "#gate-overlay h1{font-size:19px;margin:0 0 6px;letter-spacing:.02em}",
    "#gate-overlay p{font-size:12.5px;color:#8d7f76;margin:0 0 18px;line-height:1.7}",
    "#gate-overlay input{width:100%;height:46px;border:1px solid #e0d2c8;border-radius:12px;background:#fff;padding:0 13px;font-size:16px;outline:none;color:#2b2320}",
    "#gate-overlay input:focus{border-color:#c98a84;box-shadow:0 0 0 3px rgba(159,29,44,.09)}",
    "#gate-overlay button{width:100%;height:46px;margin-top:12px;border:0;border-radius:12px;background:#9f1d2c;color:#fff;font-size:15px;font-weight:700;cursor:pointer}",
    "#gate-overlay button:active{transform:translateY(1px)}",
    "#gate-overlay button:disabled{opacity:.6;cursor:wait}",
    "#gate-overlay .gate-err{min-height:18px;margin-top:9px;font-size:12px;color:#b42318;text-align:left;line-height:1.5}",
    "#gate-overlay .gate-note{margin-top:13px;font-size:10.5px;color:#b3a59c;line-height:1.65}",
    "#gate-overlay .gate-lock{margin-top:8px;font-size:10px;color:#c9bbb2}",
    "@media(max-width:380px){#gate-overlay .gate-card{padding:24px 18px 18px}}"
  ].join("");
  document.head.appendChild(style);

  function hex(buffer) {
    var bytes = new Uint8Array(buffer);
    var out = "";
    for (var i = 0; i < bytes.length; i++) out += ("0" + bytes[i].toString(16)).slice(-2);
    return out;
  }

  async function sha256(text) {
    if (!window.crypto || !window.crypto.subtle || !window.TextEncoder) {
      throw new Error("当前浏览器不支持加密验证，请用 HTTPS 打开。");
    }
    var data = new TextEncoder().encode(text);
    var buf = await window.crypto.subtle.digest("SHA-256", data);
    return hex(buf);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (readAuth()) {
      document.documentElement.classList.remove("gate-locked");
      return;
    }

    var wrap = document.createElement("div");
    wrap.id = "gate-overlay";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.innerHTML = [
      '<div class="gate-card">',
      '  <div class="gate-logo">组题网</div>',
      '  <h1>访问验证</h1>',
      '  <p>请输入访问密码<br>验证后本设备 30 天内免输</p>',
      '  <input id="gate-pass" type="password" inputmode="text" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="访问密码">',
      '  <div class="gate-err" id="gate-err"></div>',
      '  <button id="gate-btn" type="button">进入</button>',
      '  <div class="gate-note">仅限本人使用 · 请勿公开传播密码</div>',
      '  <div class="gate-lock">忘记密码？在浏览器地址后加 ?lock=1 可重新验证</div>',
      '</div>'
    ].join("");
    document.body.appendChild(wrap);

    var input = document.getElementById("gate-pass");
    var btn = document.getElementById("gate-btn");
    var err = document.getElementById("gate-err");

    function unlock() {
      document.documentElement.classList.remove("gate-locked");
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }

    async function submit() {
      var pw = (input.value || "").trim();
      if (!pw) {
        err.textContent = "请输入密码。";
        input.focus();
        return;
      }
      btn.disabled = true;
      btn.textContent = "验证中…";
      err.textContent = "";
      try {
        var h = await sha256(SALT + pw);
        if (h === AUTH_HASH) {
          saveAuth();
          unlock();
        } else {
          err.textContent = "密码不对，请重试。";
          input.select();
          btn.disabled = false;
          btn.textContent = "进入";
        }
      } catch (e) {
        err.textContent = e.message || "验证失败，请刷新重试。";
        btn.disabled = false;
        btn.textContent = "进入";
      }
    }

    btn.addEventListener("click", submit);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      }
    });
    setTimeout(function () { input.focus(); }, 80);
  });
})();
