/* Nulis Online — inisialisasi tema sebelum paint pertama (mencegah kedip).
   Author: denpadev */
(function () {
  try {
    var saved = localStorage.getItem('nulis-online:theme');
    var theme =
      saved === 'dark' || saved === 'light'
        ? saved
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'light';
  }
})();
