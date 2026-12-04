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
    iframe.style.bottom = '16px';
    iframe.style.right = '16px';
    // Closed state: bilkul button ke barabar size
    iframe.style.width = '260px';
    iframe.style.height = '56px';
    iframe.style.maxWidth = 'calc(100vw - 32px)';
    iframe.style.maxHeight = 'calc(100vh - 32px)';
    iframe.style.border = 'none';
    iframe.style.borderRadius = '24px';
    iframe.style.zIndex = '2147483647';
    iframe.style.background = 'transparent';
    iframe.setAttribute('allowtransparency', 'true');

    document.body.appendChild(iframe);

    let isWidgetOpen = false;

    window.addEventListener('message', function (event) {
      if (event.data && event.data.type === 'AGENCY_AI_RESIZE') {
        isWidgetOpen = Boolean(event.data.isOpen);
        if (isWidgetOpen) {
          // Open state: bilkul chat card ke tight size ke barabar (koi extra transparent margin nahi)
          iframe.style.width = '384px';
          iframe.style.height = '520px';
        } else {
          iframe.style.width = '260px';
          iframe.style.height = '56px';
        }
      }
    });

    // Jab user chatbox ke bahar website par click kare toh chatbox khud close ho jaye
    document.addEventListener('click', function (e) {
      if (isWidgetOpen && e.target !== iframe) {
        iframe.contentWindow.postMessage({ type: 'AGENCY_AI_CLOSE' }, '*');
      }
    });
  }

  mountWidget();
})();
