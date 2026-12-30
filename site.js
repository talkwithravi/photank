// Addresses the home page used to have. The app's "get the desktop app" link (#install) and older
// release notes (#setup) use them, so they go on to the page that has those steps now.
(() => {
  if (document.getElementById('systems')) return;
  const MOVED = {
    '#install': '', '#setup': '#setup', '#steps-mac': '#mac', '#steps-windows': '#windows',
    '#steps-linux': '#linux', '#steps-android': '#android', '#steps-iphone': '#iphone'
  };
  const forward = () => {
    if (Object.hasOwn(MOVED, location.hash)) location.replace(`download.html${MOVED[location.hash]}`);
  };
  addEventListener('hashchange', forward);
  forward();
})();

// Downloads. They offer only what is published: the address in <meta name="photank-release-base">,
// the systems in <meta name="photank-available">.
// No inline script on the page: strict Content-Security-Policy (audit VULN-070).
(() => {
  const DOWNLOADS = {
    mac: { href: 'releases/latest/Photank-Mac.pkg' },
    windows: { href: 'releases/latest/Photank-Setup.exe' },
    linux: { href: 'releases/latest/photank-linux-amd64.tar.gz' },
    linuxArm: { href: 'releases/latest/photank-linux-arm64.tar.gz' },
    android: { href: 'releases/latest/Photank.apk' }
  };

  const agent = `${navigator.userAgentData?.platform || navigator.platform || ''} ${navigator.userAgent}`.toLowerCase();
  const onAndroid = /android/.test(agent);
  const onIphone = /iphone|ipad/.test(agent);
  const onPhone = onAndroid || onIphone;
  const computer = /win/.test(agent) ? 'windows' : /linux/.test(agent) && !onAndroid ? 'linux' : 'mac';
  if (document.getElementById('systems')) downloadPage();

  // Audit VULN-011: an https address, or this computer for local testing. Nothing else.
  const base = (document.querySelector('meta[name="photank-release-base"]')?.content || '').trim().replace(/\/$/, '');
  const safe = /^(?:https:\/\/[A-Za-z0-9.-]+|http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?)(?:\/[A-Za-z0-9._~-]+)*$/;
  const listed = (document.querySelector('meta[name="photank-available"]')?.content || '').split(',').map(x => x.trim());
  if (listed.includes('linux')) listed.push('linuxArm');
  const available = Object.keys(DOWNLOADS).filter(key => listed.includes(key));
  if (!safe.test(base) || base.includes('..') || available.length === 0) return;

  for (const link of document.querySelectorAll('[data-file]')) {
    const key = link.dataset.file;
    if (available.includes(key)) {
      link.href = DOWNLOADS[key].href.replace('releases/latest', base);
    } else {
      link.replaceWith(Object.assign(document.createElement('strong'), { textContent: 'Not available yet' }));
    }
  }
  const test = /\/test-(\d+)$/.exec(base);
  for (const pill of document.querySelectorAll('.version')) {
    pill.textContent = test ? `Test version ${test[1]}` : '';
    pill.hidden = !test;
  }
  const checksums = document.getElementById('checksums');
  if (checksums) {
    checksums.href = `${base}/SHA256SUMS`;
    checksums.hidden = false;
  }
  const released = document.getElementById('released');
  if (released) {
    released.hidden = false;
    document.getElementById('soon').hidden = true;
  }

  function downloadPage() {
    for (const list of document.querySelectorAll('.tabs')) showTabs(list, onIphone ? ['iphone', computer] : [computer, 'android']);
    if (onPhone) offerSend();
    // On a computer the phone apps would land in the wrong place: the code above them is the way.
    else for (const buttons of document.querySelectorAll('.phone-only')) buttons.hidden = true;

    const copy = document.getElementById('copy-command');
    copy.hidden = !navigator.clipboard;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(document.getElementById('linux-command').textContent);
        copy.textContent = 'Copied';
      } catch {
        copy.textContent = 'Select the lines and copy them';
      }
      setTimeout(() => { copy.textContent = 'Copy'; }, 3000);
    });
  }

  // On a phone the computer downloads are no use: send the page to the computer instead.
  // An address that names a computer (#windows) still shows it.
  function offerSend() {
    const systems = document.getElementById('systems');
    const named = () => location.hash.length > 1 && systems.contains(document.getElementById(location.hash.slice(1)));
    systems.hidden = !named();
    addEventListener('hashchange', () => { if (named()) systems.hidden = false; });
    document.getElementById('scan').hidden = true;
    document.getElementById('on-phone').hidden = false;
    const sendNote = document.getElementById('send-note');
    document.getElementById('send-link').addEventListener('click', async () => {
      const page = 'https://photank.com/download.html';
      try {
        if (navigator.share) {
          await navigator.share({ title: 'Install Photank on your computer', text: 'Install Photank on this computer:', url: page });
          return;
        }
        await navigator.clipboard.writeText(page);
        sendNote.textContent = 'Link copied. Send it to yourself by email or message and open it on your computer.';
      } catch (e) {
        if (e && e.name === 'AbortError') return; // the person closed the share sheet
        sendNote.textContent = 'On your computer, open photank.com/download.';
      }
    });
  }

  // One system at a time, starting with this device's, or the one in the address (#windows).
  function showTabs(list, mine) {
    const tabs = [...list.children];
    const key = tab => tab.hash.slice(1);
    const show = (chosen, focus) => {
      for (const tab of tabs) {
        const on = tab === chosen;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        document.getElementById(key(tab)).hidden = !on;
      }
      if (focus) chosen.focus();
    };
    const pick = (tab, focus) => { show(tab, focus); history.replaceState(null, '', tab.hash); };
    list.setAttribute('role', 'tablist');
    for (const tab of tabs) {
      const panel = document.getElementById(key(tab));
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', event => { event.preventDefault(); pick(tab); });
    }
    list.addEventListener('keydown', event => {
      const at = tabs.indexOf(document.activeElement);
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      pick(tabs[(to + tabs.length) % tabs.length], true);
    });
    const named = () => tabs.find(tab => tab.hash === location.hash);
    addEventListener('hashchange', () => { if (named()) show(named()); });
    show(named() || tabs.find(tab => mine.includes(key(tab))));
  }
})();

// Coming from another page, the browser's smooth scroll may never start: go there at once.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });

// The demo: one large button to start it, then the browser's own controls.
(() => {
  const video = document.getElementById('demo-video');
  const play = document.getElementById('demo-play');
  if (!video) return; // only index.html has it
  play.hidden = false;
  video.controls = false;
  play.addEventListener('click', () => { video.controls = true; video.play(); video.focus(); });
  video.addEventListener('play', () => { play.hidden = true; });
  video.addEventListener('ended', () => { play.hidden = false; });
})();
