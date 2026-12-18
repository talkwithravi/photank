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
  const iphoneSoon = document.querySelector('#for-phone .btn.soon');
  if (onAndroid) {
    if (iphoneSoon) iphoneSoon.hidden = true;
  } else if (onIphone) {
    phoneButton.className = 'btn quiet';
    document.getElementById('phone-note').textContent =
      'The iPhone app is still being checked by Apple. You can already install Photank on your computer.';
  } else {
    // On a computer an Android file is no use: say how to get it onto the phone.
    phoneButton.className = 'btn quiet';
    document.getElementById('phone-note').textContent =
      'Open photank.com on your Android phone and tap Download there. Install Photank on this computer first.';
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

  // The button at the top goes straight to this device's file. An iPhone has none.
  const mine = onAndroid ? 'android' : onIphone ? undefined : first;
  if (available.includes(mine)) {
    const hero = document.getElementById('hero-download');
    hero.textContent = `Download for ${DOWNLOADS[mine].label}`;
    hero.href = url(mine);
  }
  const checksums = document.getElementById('checksums');
  checksums.href = `${base}/SHA256SUMS`;
  checksums.hidden = false;
  document.getElementById('soon').hidden = true;
  document.getElementById('released').hidden = false;
})();

// The sample gallery: show one device's pictures, or all of them.
(() => {
  const pictures = [...document.querySelectorAll('#gallery li')];
  const chips = [...document.querySelectorAll('#devices .chips button')];
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const gallery = document.getElementById('gallery');
      if (pictures.every(li => !li.hidden)) gallery.style.minHeight = `${gallery.offsetHeight}px`; // the page must not jump
      for (const c of chips) c.setAttribute('aria-pressed', String(c === chip));
      for (const li of pictures) li.hidden = chip.dataset.show !== 'all' && li.dataset.device !== chip.dataset.show;
      const shown = pictures.filter(li => !li.hidden).length;
      document.getElementById('gallery-count').textContent = `${chip.textContent}: ${shown} photos`;
    });
  }
})();

// The sharing example: Mum's switch decides what Dad's phone shows.
(() => {
  const share = document.getElementById('share');
  const photos = [...document.querySelectorAll('#dad-photos li')];
  const chips = [...document.querySelectorAll('#people-chips button')];
  const mumChip = chips.find(c => c.dataset.show === 'mum');
  const grid = document.getElementById('dad-photos');
  let show = 'all';
  const draw = () => {
    const shared = share.getAttribute('aria-checked') === 'true';
    if (!shared && show === 'mum') show = 'all';
    grid.style.minHeight = `${Math.max(grid.offsetHeight, parseFloat(grid.style.minHeight) || 0)}px`; // the page must not jump
    mumChip.hidden = !shared;
    for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.show === show));
    for (const li of photos) {
      const person = li.dataset.person;
      li.hidden = (person === 'mum' && !shared) || (show !== 'all' && person !== show);
    }
    document.getElementById('share-note').textContent = shared ? 'Dad can see these 3 photos.' : 'Dad cannot see these on his phone.';
    document.getElementById('dad-note').textContent =
      show === 'mum' ? '3 photos from Mum.' : show === 'dad' || !shared ? "3 photos, all Dad's own." : "6 photos: 3 of Dad's and 3 from Mum.";
  };
  share.addEventListener('click', () => {
    share.setAttribute('aria-checked', String(share.getAttribute('aria-checked') !== 'true'));
    draw();
  });
  for (const c of chips) c.addEventListener('click', () => { show = c.dataset.show; draw(); });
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
