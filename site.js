// Landing-page behaviour, moved out of index.html so the page can use a strict
// Content-Security-Policy (audit VULN-070).
    (() => {
      const OS_CONFIG = {
        mac: {
          pill: 'Step 1 \u00B7 On your Mac',
          desc: 'One universal Mac installer (Apple Silicon M1\u2013M4 & Intel). Double-click to install, point your vault at ~/Pictures/Photank-Vault or an external SSD, and open your Pair QR code.',
          cta: 'Download Mac Installer (.pkg \u00B7 14 MB)',
          href: 'releases/latest/Photank-Mac.pkg',
          file: 'Photank-Mac.pkg'
        },
        windows: {
          pill: 'Step 1 \u00B7 On your Windows PC (Public Beta)',
          desc: 'Public Beta for Windows power users: download & unzip, then run Install-Photank.bat (allow SmartScreen & Private Firewall port 9443 if prompted).',
          cta: 'Download Windows Beta (.zip \u00B7 7.6 MB)',
          href: 'releases/latest/photank-windows-amd64.zip',
          file: 'photank-windows-amd64.zip'
        },
        linux: {
          pill: 'Step 1 \u00B7 On your Linux PC (Public Beta)',
          desc: 'Public Beta for Linux: extract and run ./install.sh --bundle-dir . to register systemd --user sync and open your Pair QR.',
          cta: 'Download Linux Beta (.tar.gz \u00B7 7.4 MB)',
          href: 'releases/latest/photank-linux-amd64.tar.gz',
          file: 'photank-linux-amd64.tar.gz'
        }
      };

      const PHONE_CONFIG = {
        android: {
          pill: 'Step 2 \u00B7 On your Android Phone',
          desc: 'Install from Google Play once live for automatic updates, or use the direct signed APK (44 MB) below for manual/de-Googled setup (standalone signing key: switching to Play later requires reinstalling).',
          cta: 'Download Direct Android APK (44 MB)',
          href: 'releases/latest/Photank.apk',
          file: 'Photank.apk',
          showCopy: true
        },
        ios: {
          pill: 'Step 2 \u00B7 On your iPhone',
          desc: 'Install Photank for iPhone via App Store / TestFlight (also runs on iPad in compatibility mode), then scan your computer\u2019s Pair QR code.',
          cta: 'View iPhone Install Steps',
          href: '#onboarding',
          file: '',
          showCopy: false
        }
      };

      const stepPill = document.getElementById('os-step-pill');
      const osDesc = document.getElementById('os-desc');
      const desktopLink = document.getElementById('desktop-download-link');
      const osButtons = Array.from(document.querySelectorAll('.os-chip[data-os]'));

      const phonePill = document.getElementById('phone-step-pill');
      const phoneDesc = document.getElementById('phone-desc');
      const phoneLink = document.getElementById('phone-download-link');
      const apkCopyWrap = document.getElementById('apk-copy-wrap');
      const phoneButtons = Array.from(document.querySelectorAll('.os-chip[data-phone]'));

      function selectOS(key) {
        const cfg = OS_CONFIG[key] || OS_CONFIG.mac;
        stepPill.textContent = cfg.pill;
        osDesc.textContent = cfg.desc;
        desktopLink.textContent = cfg.cta;
        desktopLink.setAttribute('href', cfg.href);
        desktopLink.setAttribute('download', cfg.file);
        for (const btn of osButtons) {
          btn.setAttribute('aria-pressed', String(btn.dataset.os === key));
        }
      }

      function selectPhone(key) {
        const cfg = PHONE_CONFIG[key] || PHONE_CONFIG.android;
        phonePill.textContent = cfg.pill;
        phoneDesc.textContent = cfg.desc;
        phoneLink.textContent = cfg.cta;
        phoneLink.setAttribute('href', cfg.href);
        if (cfg.file) {
          phoneLink.setAttribute('download', cfg.file);
        } else {
          phoneLink.removeAttribute('download');
        }
        if (apkCopyWrap) {
          apkCopyWrap.style.display = cfg.showCopy ? '' : 'none';
        }
        for (const btn of phoneButtons) {
          btn.setAttribute('aria-pressed', String(btn.dataset.phone === key));
        }
      }

      for (const btn of osButtons) {
        btn.addEventListener('click', () => selectOS(btn.dataset.os));
      }
      for (const btn of phoneButtons) {
        btn.addEventListener('click', () => selectPhone(btn.dataset.phone));
      }

      // Interactive architecture diagram transport switcher (Home Wi-Fi vs USB-C Direct)
      const TRANSPORT_CONFIG = {
        wifi: {
          note: 'Auto-discovers your computer on home Wi-Fi (mDNS) \u2014 tops up overnight while charging or whenever you open Photank.',
          badge: 'HOME WI-FI',
          title: 'Direct Local Tunnel',
          sub1: 'TLS 1.3 + Mutually Pinned mTLS',
          sub2: 'mDNS Auto-Discovery \u00B7 Port 9443'
        },
        usb: {
          note: 'Plug in a USB-C cable for your first 100+ GB offload \u2014 full wire speed, zero Finder/Explorer crashes, resumes mid-file.',
          badge: 'USB-C DIRECT',
          title: 'High-Speed Cable Tunnel',
          sub1: 'TLS 1.3 + Mutually Pinned mTLS',
          sub2: 'Mid-File Chunk Resume \u00B7 No Wi-Fi Needed'
        }
      };

      const transportButtons = Array.from(document.querySelectorAll('.os-chip[data-transport]'));
      const transportNote = document.getElementById('transport-note');
      const vizBadge = document.getElementById('viz-tunnel-badge');
      const vizTitle = document.getElementById('viz-tunnel-title');
      const vizSub1 = document.getElementById('viz-tunnel-sub1');
      const vizSub2 = document.getElementById('viz-tunnel-sub2');

      function selectTransport(key) {
        const cfg = TRANSPORT_CONFIG[key] || TRANSPORT_CONFIG.wifi;
        if (transportNote) transportNote.textContent = cfg.note;
        if (vizBadge) vizBadge.textContent = cfg.badge;
        if (vizTitle) vizTitle.textContent = cfg.title;
        if (vizSub1) vizSub1.textContent = cfg.sub1;
        if (vizSub2) vizSub2.textContent = cfg.sub2;
        for (const btn of transportButtons) {
          btn.setAttribute('aria-pressed', String(btn.dataset.transport === key));
        }
      }

      for (const btn of transportButtons) {
        btn.addEventListener('click', () => selectTransport(btn.dataset.transport));
      }

      const uaLower = (navigator.userAgent || '').toLowerCase();
      const rawPlatform = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '').toLowerCase();
      if (rawPlatform.includes('win')) {
        selectOS('windows');
      } else if (rawPlatform.includes('linux') && !rawPlatform.includes('android') && !uaLower.includes('android')) {
        selectOS('linux');
      } else {
        selectOS('mac');
      }
      if (/iphone|ipad|ipod/.test(uaLower)) {
        selectPhone('ios');
      } else {
        selectPhone('android');
      }

      // Populate absolute URLs from meta override or live HTTP/HTTPS origin so copied links work immediately
      const cmdUnix = document.getElementById('cmd-unix');
      const cmdWin = document.getElementById('cmd-win');
      const apkShareUrl = document.getElementById('apk-share-url');
      const metaBase = document.querySelector('meta[name="zerodaemon-release-base"]')?.getAttribute('content')?.trim() || '';

      // Audit VULN-011 / H-06 / L-11: the base is pasted into shell commands, so it is built from
      // origin + path only (never query/fragment), rejects path traversal ('..'), and requires
      // https:// (allowing http:// only for loopback local development).
      const SAFE_HTTPS_BASE = /^https:\/\/[A-Za-z0-9._~:\/-]+$/;
      const SAFE_LOCAL_HTTP_BASE = /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/[A-Za-z0-9._~\/-]*)?$/;
      const pageBase = (window.location.protocol === 'https:' ||
        (window.location.protocol === 'http:' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')))
        ? window.location.origin + window.location.pathname.replace(/\/[^/]*$/, '') + '/releases/latest'
        : '';
      const rawBase = (metaBase || pageBase).replace(/\/$/, '');
      const hasDotDot = /(?:^|\/)\.\.(?:\/|$)/.test(rawBase);
      const base = (!hasDotDot && (SAFE_HTTPS_BASE.test(rawBase) || SAFE_LOCAL_HTTP_BASE.test(rawBase))) ? rawBase : '';

      if (metaBase && base) {
        const prefix = base + '/';
        for (const key of Object.keys(OS_CONFIG)) {
          OS_CONFIG[key].href = prefix + OS_CONFIG[key].file;
        }
        for (const key of Object.keys(PHONE_CONFIG)) {
          if (PHONE_CONFIG[key].file) {
            PHONE_CONFIG[key].href = prefix + PHONE_CONFIG[key].file;
          }
        }
        for (const a of document.querySelectorAll('a[href^="releases/latest/"]')) {
          const filename = a.getAttribute('href').slice('releases/latest/'.length);
          a.setAttribute('href', prefix + filename);
        }
        // Re-apply active selections so hero CTA buttons immediately reflect the release URL
        const activeOs = osButtons.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.os || 'mac';
        const activePhone = phoneButtons.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.phone || 'android';
        selectOS(activeOs);
        selectPhone(activePhone);
      }

      if (base) {
        cmdUnix.textContent = `ZERODAEMON_RELEASE_URL='${base}' bash <(curl -fsSL '${base}/install.sh') --yes`;
        cmdWin.textContent = `$env:ZERODAEMON_RELEASE_URL='${base}'; irm '${base}/install.ps1' | iex`;
        apkShareUrl.value = `${base}/Photank.apk`;
      } else {
        apkShareUrl.value = 'https://releases.photank.com/latest/Photank.apk';
      }

      // Copy button (Invoker Commands + CommandEvent fallback + VoiceOver repeat-announcement handling)
      const copyTimers = new WeakMap();
      let lastMessage = '';

      function legacyCopy(text) {
        const field = Object.assign(document.createElement('textarea'), { value: text });
        field.setAttribute('readonly', '');
        field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
        document.body.append(field);
        field.select();
        try {
          return document.execCommand('copy');
        } finally {
          field.remove();
        }
      }

      function reportCopy(button, ok) {
        const tip = button.nextElementSibling;
        clearTimeout(copyTimers.get(button));
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        let message = ok ? 'Copied' : 'Copy failed';
        if (message === lastMessage) message += '\u00A0';
        lastMessage = message;
        tip.textContent = '';
        void button.offsetWidth;
        button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
        requestAnimationFrame(() => {
          tip.textContent = message;
        });
        copyTimers.set(button, setTimeout(() => {
          button.removeAttribute('data-copied');
          button.removeAttribute('data-failed');
          tip.textContent = '';
        }, 2000));
      }

      async function copyTarget(button, target) {
        if (!target) return;
        const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
        if (!text) return;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
          } else if (!legacyCopy(text)) {
            throw new Error('Copy failed');
          }
          reportCopy(button, true);
        } catch {
          try {
            if (!legacyCopy(text)) throw new Error('Copy failed');
            reportCopy(button, true);
          } catch {
            reportCopy(button, false);
          }
        }
      }

      if ('CommandEvent' in window) {
        document.addEventListener('command', (event) => {
          if (event.command.startsWith('--copy')) {
            copyTarget(event.source, event.target);
          }
        }, true);
      } else {
        document.addEventListener('click', (event) => {
          const button = event.target.closest('button[command^="--copy"]');
          if (!button) return;
          const target = document.getElementById(button.getAttribute('commandfor'));
          if (target) copyTarget(button, target);
        });
      }
    })();
  
