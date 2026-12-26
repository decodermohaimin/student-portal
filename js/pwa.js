/* Install as an app, and offline support */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

let installPrompt = null;
const installButtons = () => document.querySelectorAll('[data-install]');
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const showInstall = (on) => installButtons().forEach((b) => (b.hidden = !on));

// iOS has no install prompt, so the button explains the manual steps instead
showInstall(isIOS && !standalone);

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
  showInstall(true);
});
addEventListener('appinstalled', () => {
  installPrompt = null;
  showInstall(false);
});
document.addEventListener('click', async (e) => {
  if (!e.target.closest('[data-install]')) return;
  if (!installPrompt) return toast('In Safari, tap Share, then "Add to Home Screen"');
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  showInstall(false);
});
addEventListener('offline', () => toast('You are offline. Saved pages still work.'));
