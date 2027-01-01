/* GA4 is loaded only on the production site, with a real ID and visitor consent. */
(() => {
  'use strict';
  const id = document.querySelector('meta[name="ga-measurement-id"]')?.content || '';
  if (!/^G-[A-Z0-9]+$/.test(id) || location.hostname !== 'msrx9.github.io') return;

  const preferenceKey = 'sleeptoggle.analytics-consent.v1';
  const disabledKey = `ga-disable-${id}`;
  let started = false;
  let consent = null;
  try { consent = localStorage.getItem(preferenceKey); } catch { /* Ask again if storage is unavailable. */ }
  window[disabledKey] = consent !== 'granted';

  function start() {
    window[disabledKey] = false;
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'msrx9.github.io',
      cookie_path: '/SleepToggle-downloads/'
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(tag);
  }

  function clearCookies() {
    for (const entry of document.cookie.split(';')) {
      const name = entry.trim().split('=')[0];
      if (name !== '_ga' && !name.startsWith('_ga_')) continue;
      for (const path of ['/SleepToggle-downloads/', '/']) {
        for (const domain of ['', '; Domain=msrx9.github.io']) {
          document.cookie = `${name}=; Max-Age=0; Path=${path}${domain}; SameSite=Lax; Secure`;
        }
      }
    }
  }

  const panel = document.createElement('section');
  panel.className = 'analytics-consent';
  panel.setAttribute('aria-label', 'アクセス解析の選択');
  panel.innerHTML = '<p>サイト改善のため、Google Analyticsで訪問・流入元・ダウンロードクリックを計測します。許可しなくてもアプリはダウンロードできます。<a href="privacy.html">詳しく見る</a></p><div><button type="button" data-choice="granted">許可する</button><button type="button" data-choice="denied">許可しない</button></div>';
  panel.hidden = consent === 'granted' || consent === 'denied';
  document.body.appendChild(panel);

  panel.addEventListener('click', event => {
    const choice = event.target.closest('button[data-choice]')?.dataset.choice;
    if (choice !== 'granted' && choice !== 'denied') return;
    consent = choice;
    try { localStorage.setItem(preferenceKey, choice); } catch { /* Consent lasts for this page only. */ }
    panel.hidden = true;
    if (choice === 'granted') start();
    else { window[disabledKey] = true; clearCookies(); }
    document.querySelector('[data-analytics-settings]')?.focus();
  });

  document.querySelector('[data-analytics-settings]')?.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button')?.focus();
  });

  document.addEventListener('click', event => {
    const button = event.target.closest('a[data-download]');
    if (!button || consent !== 'granted' || window[disabledKey] || !started) return;
    window.gtag('event', 'download_click', {
      send_to: id,
      link_url: button.href,
      file_name: new URL(button.href).pathname.split('/').pop(),
      app_version: button.dataset.appVersion,
      app_platform: button.dataset.appPlatform,
      button_location: button.dataset.buttonLocation
    });
    // Preserve normal navigation, including modified clicks, even if GA is blocked.
  });

  if (consent === 'granted') start();
})();
