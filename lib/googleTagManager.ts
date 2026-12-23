import { PRIVACY_PREFERENCES_EVENT, PRIVACY_PREFERENCES_KEY } from "./privacyPreferences";

// Static bootstrap only. Never interpolate request, account or event data here.
export const googleTagManager = `
(function (w, d) {
  var id = 'GTM-TBK5HRLF';
  var key = '${PRIVACY_PREFERENCES_KEY}';
  var eventName = '${PRIVACY_PREFERENCES_EVENT}';
  if (w.__fhGtmInstalled || !/^(www\\.)?functionhour\\.com$/.test(w.location.hostname)) return;
  w.__fhGtmInstalled = true;

  var started = false;
  var layer = w.dataLayer = w.dataLayer || [];
  function gtag() { layer.push(arguments); }
  w.gtag = w.gtag || gtag;
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  function allowed() {
    if (w.navigator.globalPrivacyControl === true) return false;
    try {
      var raw = w.localStorage.getItem(key);
      if (raw === null) return true;
      var prefs = JSON.parse(raw);
      return prefs.analytics === true && !prefs.doNotSellOrShare;
    } catch (error) {
      return false;
    }
  }

  function sync() {
    if (!allowed()) {
      if (started) {
        gtag('consent', 'update', { analytics_storage: 'denied' });
        // Removing a script element alone cannot stop tags already running.
        w.location.reload();
      }
      return;
    }
    if (started || d.querySelector('script[src*="gtm.js?id=' + id + '"]')) return;
    started = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var tag = d.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
    d.head.appendChild(tag);
  }

  w.addEventListener(eventName, sync);
  w.addEventListener('storage', function (e) {
    if (e.key === key || e.key === null) sync();
  });
  w.addEventListener('pageshow', sync);
  sync();
})(window, document);
`;
