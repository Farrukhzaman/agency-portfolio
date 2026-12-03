(function () {
  if (document.getElementById('agency-ai-widget-frame')) return;

  const currentScript = document.currentScript;
  const clientId = (currentScript && currentScript.getAttribute('data-client')) || 'default';

  const iframe = document.createElement('iframe');
  iframe.id = 'agency-ai-widget-frame';
  iframe.src = 'https://vercel.app' + encodeURIComponent(clientId);
  iframe.style.position = 'fixed';
  iframe.style.bottom = '0';
  iframe.style.right = '0';
  iframe.style.width = '420px';
  iframe.style.height = '620px';
  iframe.style.maxWidth = '100vw';
  iframe.style.maxHeight = '100vh';
  iframe.style.border = 'none';
  iframe.style.zIndex = '999999';
  iframe.style.background = 'transparent';
  iframe.allowTransparency = 'true';

  document.body.appendChild(iframe);
})();
