// Downloads. The page says "coming soon" until a release is published: then put its address
// in <meta name="photank-release-base"> in index.html and the download buttons appear.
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
      label: 'Download for Android',
      href: 'releases/latest/Photank.apk',
      note: 'Open the file on your phone. Android asks you to allow installs from your browser.'
    }
  };

  // Audit VULN-011: an https address, or this computer for local testing. Nothing else.
  const base = (document.querySelector('meta[name="photank-release-base"]')?.content || '').trim().replace(/\/$/, '');
  const safe = /^(?:https:\/\/[A-Za-z0-9.-]+|http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?)(?:\/[A-Za-z0-9._~-]+)*$/;
  if (!safe.test(base) || base.includes('..')) return;

  const button = document.getElementById('download');
  const note = document.getElementById('download-note');
  const links = [...document.querySelectorAll('[data-download]')];
  const url = key => DOWNLOADS[key].href.replace('releases/latest', base);

  const agent = `${navigator.userAgentData?.platform || navigator.platform || ''} ${navigator.userAgent}`.toLowerCase();
  const first = /android/.test(agent) ? 'android' : /win/.test(agent) ? 'windows' : /linux/.test(agent) ? 'linux' : 'mac';

  button.textContent = DOWNLOADS[first].label;
  button.href = url(first);
  note.textContent = DOWNLOADS[first].note;
  for (const link of links) {
    link.href = link.dataset.download === 'checksums' ? `${base}/SHA256SUMS` : url(link.dataset.download);
  }
  document.getElementById('soon').hidden = true;
  document.getElementById('released').hidden = false;
})();
