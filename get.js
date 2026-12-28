// Linwell · getlinwell.com/get — manda a Google Play (Android) o a TestFlight (iPhone/iPad).
// Los dos botones están siempre en la página por si la detección falla. Sin dependencias.
(function () {
  'use strict';
  var ua = navigator.userAgent || '';
  // iPadOS se presenta como Mac: se reconoce por la pantalla táctil
  var ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  var target = android ? 'android' : ios ? 'ios' : null;
  if (!target) return;
  document.documentElement.setAttribute('data-os', target);
  var link = document.getElementById(target === 'android' ? 'get-android' : 'get-ios');
  var status = document.getElementById('get-status');
  if (status && link) status.textContent = status.getAttribute(target === 'android' ? 'data-android' : 'data-ios') || '';
  // Si vuelve con «Atrás», no se le manda otra vez
  try {
    if (sessionStorage.getItem('linwell-get-sent')) return;
    sessionStorage.setItem('linwell-get-sent', '1');
  } catch (e) {}
  if (link) setTimeout(function () { window.location.href = link.href; }, 1200);
})();
