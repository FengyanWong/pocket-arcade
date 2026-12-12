// Preserve the shelf selection when returning from a title in the offline bundle.
(() => {
  const link = document.querySelector('a[href="../../index.html"]');
  if (!link) return;
  try {
    const hash = sessionStorage.getItem('pocket-arcade.view');
    if (hash?.startsWith('#')) link.href = '../../index.html' + hash;
  } catch { /* Session storage is optional on local files. */ }
})();
