// Downloads, for index.html and download.html. They offer only what is published: the address in
// <meta name="photank-release-base">, the systems in <meta name="photank-available">.
// No inline script on the page: strict Content-Security-Policy (audit VULN-070).
(() => {
  const DOWNLOADS = {
    mac: {
      label: 'Mac',
      href: 'releases/latest/Photank-Mac.pkg',
      note: 'For macOS 12 or later. Checked by Apple.'
    },
    windows: {
      label: 'Windows',
      href: 'releases/latest/Photank-Setup.exe',
      note: 'For Windows 10 and 11. Tried on only one Windows PC so far; see the steps below.'
    },
    linux: {
      label: 'Linux',
      href: 'releases/latest/photank-linux-amd64.tar.gz',
      note: 'For 64-bit Intel and AMD computers. See the steps below.'
    },
    linuxArm: { // only on download.html
      label: 'Linux on Arm',
      href: 'releases/latest/photank-linux-arm64.tar.gz'
    },
    android: {
      label: 'Android',
      href: 'releases/latest/Photank.apk',
      note: 'Install Photank on your computer first. Android will ask you to allow installs from your browser.'
    }
  };

  // Audit VULN-011: an https address, or this computer for local testing. Nothing else.
  const base = (document.querySelector('meta[name="photank-release-base"]')?.content || '').trim().replace(/\/$/, '');
  const safe = /^(?:https:\/\/[A-Za-z0-9.-]+|http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?)(?:\/[A-Za-z0-9._~-]+)*$/;
  const listed = (document.querySelector('meta[name="photank-available"]')?.content || '').split(',').map(x => x.trim());
  if (listed.includes('linux')) listed.push('linuxArm');
  const available = Object.keys(DOWNLOADS).filter(key => listed.includes(key));
  if (!safe.test(base) || base.includes('..') || available.length === 0) return;

  const url = key => DOWNLOADS[key].href.replace('releases/latest', base);
  const agent = `${navigator.userAgentData?.platform || navigator.platform || ''} ${navigator.userAgent}`.toLowerCase();
  const onAndroid = /android/.test(agent);
  const onIphone = /iphone|ipad/.test(agent);
  const own = /win/.test(agent) ? 'windows' : /linux/.test(agent) && !onAndroid ? 'linux' : 'mac';
  const checksums = document.getElementById('checksums');
  checksums.href = `${base}/SHA256SUMS`;
  checksums.hidden = false;
  if (onAndroid || onIphone) offerSend();
  if (document.getElementById('systems')) return downloadPage();

  const note = (id, key) => { document.getElementById(id).textContent = DOWNLOADS[key].note; };

  // The phone app and the computer app are both needed, so each has its own card.
  const computers = available.filter(key => key !== 'android' && key !== 'linuxArm');
  const first = computers.includes(own) ? own : computers[0];
  const row = document.getElementById('computers');
  for (const key of [first, ...computers.filter(k => k !== first)].filter(Boolean)) {
    const link = Object.assign(document.createElement('a'), { href: url(key), textContent: DOWNLOADS[key].label, className: key === first && !onAndroid && !onIphone ? 'btn' : 'btn quiet' });
    link.setAttribute('aria-label', `Download for ${DOWNLOADS[key].label}`);
    row.append(link, ' ');
  }
  document.getElementById('for-computer').hidden = !first;
  document.getElementById('for-phone').hidden = !available.includes('android');
  if (first) note('download-note', first);
  const phoneButton = document.getElementById('download-phone');
  phoneButton.href = url('android');
  phoneButton.setAttribute('aria-label', 'Download for Android');
  note('phone-note', 'android');

  // Suggest what fits the device this page is open on.
  const iphoneButton = document.getElementById('download-iphone');
  iphoneButton.setAttribute('aria-label', 'Get the iPhone test version');
  if (onAndroid) {
    iphoneButton.hidden = true;
  } else if (onIphone) {
    phoneButton.hidden = true;
    document.getElementById('phone-note').textContent =
      'Install TestFlight from the App Store first, then tap iPhone. Install Photank on your computer too.';
  } else {
    // On a computer the phone apps are no use: say how to get them onto the phone.
    phoneButton.className = 'btn quiet';
    iphoneButton.className = 'btn quiet';
    document.getElementById('phone-note').textContent =
      'Open photank.com on your phone to install it there. Install Photank on this computer first.';
  }

  // The button at the top goes straight to this device's app.
  const mine = onAndroid ? 'android' : onIphone ? undefined : first;
  if (available.includes(mine)) {
    const hero = document.getElementById('hero-download');
    hero.textContent = `Download for ${DOWNLOADS[mine].label}`;
    hero.href = url(mine);
  } else if (onIphone) {
    const hero = document.getElementById('hero-download');
    hero.textContent = 'Get Photank for iPhone';
    hero.href = iphoneButton.href;
  }
  document.getElementById('soon').hidden = true;
  document.getElementById('released').hidden = false;

  // On a phone: Photank is needed on the computer too, so send the page there.
  function offerSend() {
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

  // download.html: real files behind the buttons.
  function downloadPage() {
    for (const link of document.querySelectorAll('[data-file]')) {
      const key = link.dataset.file;
      if (available.includes(key)) {
        link.href = url(key);
      } else {
        link.replaceWith(Object.assign(document.createElement('strong'), { textContent: 'Not available yet' }));
      }
    }
    const test = /\/test-(\d+)$/.exec(base);
    for (const pill of document.querySelectorAll('.version')) {
      pill.textContent = test ? `Test version ${test[1]}` : '';
      pill.hidden = !test;
    }
    const onPhone = onAndroid || onIphone;
    document.getElementById('phone').hidden = onPhone;
    for (const hint of document.querySelectorAll('.on-computer')) hint.hidden = onPhone;
    showTabs(onAndroid ? 'android' : onIphone ? 'iphone' : own);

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

  // One system at a time, starting with this device's, or the one in the address (#windows).
  function showTabs(mine) {
    const list = document.getElementById('tabs');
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
    list.setAttribute('aria-label', 'Your device');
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
    show(named() || tabs.find(tab => key(tab) === mine));
  }
})();

// A link to the steps for one system (./#steps-mac) opens them.
(() => {
  const open = () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.tagName === 'DETAILS') target.open = true;
    return target;
  };
  addEventListener('hashchange', open);
  // Coming from another page, the browser's smooth scroll may never start: go there at once.
  open()?.scrollIntoView({ behavior: 'instant' });
})();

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
