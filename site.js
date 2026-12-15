// Downloads. The page offers only what index.html says is published: the address in
// <meta name="photank-release-base">, the systems in <meta name="photank-available">.
// No inline script on the page: strict Content-Security-Policy (audit VULN-070).
(() => {
  const DOWNLOADS = {
    mac: {
      label: 'Download for Mac',
      href: 'releases/latest/Photank-Mac.pkg',
      note: 'Open the file and follow the steps. Works on all Macs with macOS 12 or later.'
    },
    windows: {
      label: 'Download for Windows (beta)',
      href: 'releases/latest/photank-windows-amd64.zip',
      note: 'Unzip it and run Install-Photank.bat. If Windows asks, allow access on private networks.'
    },
    linux: {
      label: 'Download for Linux (beta)',
      href: 'releases/latest/photank-linux-amd64.tar.gz',
      note: 'Extract it and run ./install.sh --bundle-dir .'
    },
    android: {
      label: 'Download for Android (test version)',
      href: 'releases/latest/Photank.apk',
      note: 'For invited testers. It needs Photank on your computer too, and that is not public yet. Android will ask you to allow installs from your browser.'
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
  const own = /android/.test(agent) ? 'android' : /win/.test(agent) ? 'windows' : /linux/.test(agent) ? 'linux' : 'mac';
  const first = available.includes(own) ? own : available[0];

  const button = document.getElementById('download');
  button.textContent = DOWNLOADS[first].label;
  button.href = url(first);
  document.getElementById('download-note').textContent = DOWNLOADS[first].note;
  const others = document.getElementById('others');
  for (const key of available.filter(k => k !== first)) {
    const link = Object.assign(document.createElement('a'), { href: url(key), textContent: DOWNLOADS[key].label });
    others.append(link, ' ');
  }
  document.getElementById('checksums').href = `${base}/SHA256SUMS`;
  document.getElementById('soon').hidden = available.includes('mac');
  document.getElementById('released').hidden = false;
})();
