(function () {
  function mountWidget() {
    if (document.getElementById('agency-ai-widget-frame')) return;
    if (!document.body) {
      window.addEventListener('DOMContentLoaded', mountWidget);
      return;
    }

    const scripts = document.getElementsByTagName('script');
    let siteUrl = window.location.origin;
    for (let i = 0; i < scripts.length; i++) {
      const s = scripts[i].getAttribute('data-site');
      if (s) {
        siteUrl = s;
        break;
      }
    }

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
    iframe.style.zIndex = '2147483647';
    iframe.style.background = 'transparent';
    iframe.setAttribute('allowtransparency', 'true');

    document.body.appendChild(iframe);
  }

  mountWidget();
})();
