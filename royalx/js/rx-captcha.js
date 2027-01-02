// Cloudflare Turnstile CAPTCHA - Royal X Gaming
// turnstileSiteKey khaali ho to CAPTCHA band rehta hai (site pehle jaisi chalti hai).
(function () {
  var CFG = window.RX_SUPABASE || {};
  var SITEKEY = (CFG.turnstileSiteKey || '').trim();
  var token = '', widget = null, loading = false;

  function enabled() { return !!SITEKEY; }

  function load() {
    if (!SITEKEY || loading || widget !== null) return;
    loading = true;
    var box = document.getElementById('rxCaptcha');
    if (!box) {
      box = document.createElement('div');
      box.id = 'rxCaptcha';
      box.style.marginTop = '12px';
      box.style.display = 'flex';
      box.style.justifyContent = 'center';
      document.body.appendChild(box);
    }
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.onload = function () {
      try {
        widget = turnstile.render(box, {
          sitekey: SITEKEY,
          theme: 'dark',
          callback: function (t) { token = t; },
          'expired-callback': function () { token = ''; },
          'error-callback': function () { token = ''; },
          'timeout-callback': function () { token = ''; }
        });
      } catch (e) { loading = false; }
    };
    s.onerror = function () { loading = false; };
    document.head.appendChild(s);
  }

  // token do; agar abhi nahi aaya to ~15 second tak wait karo
  function get() {
    if (!SITEKEY) return Promise.resolve('');
    load();
    return new Promise(function (resolve, reject) {
      var tries = 0;
      var iv = setInterval(function () {
        if (token) { clearInterval(iv); resolve(token); return; }
        if (++tries > 75) {
          clearInterval(iv);
          reject(new Error('Captcha load nahi hua - page refresh karke dobara koshish kariye'));
        }
      }, 200);
    });
  }

  // ek token sirf ek baar chalta hai, isliye har auth call ke baad reset
  function reset() {
    token = '';
    try { if (widget !== null && window.turnstile) turnstile.reset(widget); } catch (e) {}
  }

  window.RXCaptcha = { enabled: enabled, get: get, reset: reset };

  if (SITEKEY) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
    else load();
  }
})();
