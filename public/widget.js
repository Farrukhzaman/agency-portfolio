(function () {
  if (document.getElementById('agency-ai-widget-frame')) return;

  const currentScript = document.currentScript;
  const siteUrl =
    (currentScript && currentScript.getAttribute('data-site')) || window.location.origin;

  const host = ['https://agency-portfolio-psi-orcin', 'vercel', 'app'].join('.');
  const embedUrl = host + '/embed?siteUrl=' + encodeURIComponent(siteUrl);

  const iframe = document.createElement('iframe');
  iframe.id = 'agency-ai-widget-frame';
  iframe.src = embedUrl;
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
  iframe.setAttribute('allowtransparency', 'true');

  document.body.appendChild(iframe);
})();
