// Downloads. The page offers only what index.html says is published: the address in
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
      href: 'releases/latest/photank-windows-amd64.zip',
      note: 'For Windows 10 and 11. Not tried on a Windows PC yet; see the steps below.'
    },
    linux: {
      label: 'Linux',
      href: 'releases/latest/photank-linux-amd64.tar.gz',
      note: 'For 64-bit Intel and AMD computers. See the steps below.'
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
  const available = Object.keys(DOWNLOADS).filter(key => listed.includes(key));
  if (!safe.test(base) || base.includes('..') || available.length === 0) return;

  const url = key => DOWNLOADS[key].href.replace('releases/latest', base);
  const agent = `${navigator.userAgentData?.platform || navigator.platform || ''} ${navigator.userAgent}`.toLowerCase();
  const onAndroid = /android/.test(agent);
  const onIphone = /iphone|ipad/.test(agent);
  const note = (id, key) => { document.getElementById(id).textContent = DOWNLOADS[key].note; };

  // The phone app and the computer app are both needed, so each has its own card.
  const computers = available.filter(key => key !== 'android');
  const own = /win/.test(agent) ? 'windows' : /linux/.test(agent) && !onAndroid ? 'linux' : 'mac';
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
  if (onAndroid || onIphone) {
    document.getElementById('on-phone').hidden = false;
    const sendNote = document.getElementById('send-note');
    document.getElementById('send-link').addEventListener('click', async () => {
      const page = 'https://photank.com/#install';
      try {
        if (navigator.share) {
          await navigator.share({ title: 'Install Photank on your computer', text: 'Install Photank on this computer:', url: page });
          return;
        }
        await navigator.clipboard.writeText(page);
        sendNote.textContent = 'Link copied. Send it to yourself by email or message and open it on your computer.';
      } catch (e) {
        if (e && e.name === 'AbortError') return; // the person closed the share sheet
        sendNote.textContent = 'On your computer, open photank.com.';
      }
    });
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
  const checksums = document.getElementById('checksums');
  checksums.href = `${base}/SHA256SUMS`;
  checksums.hidden = false;
  document.getElementById('soon').hidden = true;
  document.getElementById('released').hidden = false;
})();

// The demo: one large button to start it, then the browser's own controls.
(() => {
  const video = document.getElementById('demo-video');
  const play = document.getElementById('demo-play');
  play.hidden = false;
  video.controls = false;
  play.addEventListener('click', () => { video.controls = true; video.play(); video.focus(); });
  video.addEventListener('play', () => { play.hidden = true; });
  video.addEventListener('ended', () => { play.hidden = false; });
})();
