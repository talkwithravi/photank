// Downloads. The page offers only what index.html says is published: the address in
// <meta name="photank-release-base">, the systems in <meta name="photank-available">.
// No inline script on the page: strict Content-Security-Policy (audit VULN-070).
(() => {
  const DOWNLOADS = {
    mac: {
      label: 'Download for Mac',
      href: 'releases/latest/Photank-Mac.pkg',
      note: 'Test version. For macOS 12 or later. Your Mac will ask you to confirm it; see the steps below.'
    },
    windows: {
      label: 'Download for Windows',
      href: 'releases/latest/photank-windows-amd64.zip',
      note: 'Test version. For Windows 10 and 11. Not tried on a Windows PC yet; see the steps below.'
    },
    linux: {
      label: 'Download for Linux',
      href: 'releases/latest/photank-linux-amd64.tar.gz',
      note: 'Test version. For 64-bit Intel and AMD computers. See the steps below.'
    },
    android: {
      label: 'Download for Android',
      href: 'releases/latest/Photank.apk',
      note: 'Test version. Install Photank on your computer first. Android will ask you to allow installs from your browser.'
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
  const show = (key, button, note) => {
    button.textContent = DOWNLOADS[key].label;
    button.href = url(key);
    document.getElementById(note).textContent = DOWNLOADS[key].note;
  };

  // The phone app and the computer app are both needed, so each has its own button.
  const computer = document.getElementById('for-computer');
  const phone = document.getElementById('for-phone');
  const computers = available.filter(key => key !== 'android');
  const own = /win/.test(agent) ? 'windows' : /linux/.test(agent) && !onAndroid ? 'linux' : 'mac';
  const first = computers.includes(own) ? own : computers[0];
  computer.hidden = !first;
  phone.hidden = !available.includes('android');
  if (first) show(first, document.getElementById('download'), 'download-note');
  if (!phone.hidden) show('android', document.getElementById('download-phone'), 'phone-note');
  const others = document.getElementById('others');
  for (const key of computers.filter(k => k !== first)) {
    others.append(Object.assign(document.createElement('a'), { href: url(key), textContent: DOWNLOADS[key].label.replace('Download for ', '') }));
  }
  others.hidden = computers.length < 2;
  if (onAndroid) computer.before(phone);
  document.getElementById('checksums').href = `${base}/SHA256SUMS`;
  document.getElementById('soon').hidden = true;
  document.getElementById('released').hidden = false;
})();

// The sample gallery: show one device's pictures, or all of them.
(() => {
  const pictures = [...document.querySelectorAll('#gallery li')];
  const chips = [...document.querySelectorAll('.chips button')];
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
