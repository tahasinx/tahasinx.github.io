/*!
 * Portfolio "open" ping - sends a lightweight, once-per-day-per-visitor
 * notification email via EmailJS when this app is opened.
 * Fails silently (never breaks the app) if the network request is blocked.
 */
(function () {
  try {
    var appName = 'tahasinx.github.io';
    var storageKey = 'portfolio_ping_' + appName;
    var today = new Date().toISOString().slice(0, 10);

    if (window.localStorage && localStorage.getItem(storageKey) === today) return;

    fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: 'service_q2n1pfb',
        template_id: 'template_wven678',
        user_id: '06pIGe0PWIRTZ6i6G',
        template_params: {
          app_name: appName,
          time: new Date().toUTCString(),
          page_url: location.href,
          referrer: document.referrer || '(direct)'
        }
      })
    }).then(function (res) {
      if (res.ok && window.localStorage) localStorage.setItem(storageKey, today);
    }).catch(function () {});
  } catch (e) {}
})();
