/* Redirect tautan anchor lama (/#seksi) ke endpoint baru per menu. */
(function () {
  'use strict';
  var MAP = {
    '#studio-kembang-api': 'studio-kembang-api/',
    '#kartu-harapan': 'kartu-ucapan/',
    '#dinding-harapan': 'dinding-harapan/',
    '#resolusi': 'resolusi-kapsul-waktu/',
    '#jam-dunia': 'jam-dunia/'
  };
  var target = MAP[window.location.hash];
  if (!target) return;
  // Hanya di Beranda: segmen terakhir path bukan salah satu endpoint baru.
  var segments = window.location.pathname.split('/').filter(Boolean);
  var last = segments[segments.length - 1] || '';
  var endpoints = ['studio-kembang-api', 'kartu-ucapan', 'dinding-harapan', 'resolusi-kapsul-waktu', 'jam-dunia'];
  if (endpoints.indexOf(last) !== -1) return;
  window.location.replace(target);
})();
