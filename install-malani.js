(() => {
  let promptEvent;
  const hide = () => document.documentElement.classList.add('malani-installed');
  if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) hide();
  window.addEventListener('appinstalled', hide);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
  });
  document.addEventListener('click', async event => {
    if (!event.target.closest('[data-malani-install]')) return;
    event.stopPropagation();
    if (promptEvent) {
      const request = promptEvent;
      promptEvent = null;
      try {
        await request.prompt();
        if ((await request.userChoice).outcome === 'accepted') hide();
        return;
      } catch {}
    }
    alert(/iPhone|iPad|iPod/.test(navigator.userAgent)
      ? 'Open in Safari. Tap Share → Add to Home Screen → Open as Web App → Add.'
      : 'On Android, open this page in Google Chrome. Tap ⋮ → Install and create shortcut (or Add to Home screen) → Install. If you only see Create shortcut, it will open in Chrome. Check your apps for Malani before trying again.');
  }, true);
})();
