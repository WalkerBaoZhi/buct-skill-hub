"""Serve the build on loopback and test a real browser (no browser extensions or remote services)."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event, Thread
import json
import subprocess

PAGE = '''<!doctype html><meta charset="utf-8"><iframe id="app" style="width:1088px;height:800px"></iframe><script>
const frame = document.getElementById('app');
const report = (result) => fetch('/__report', {method: 'POST', body: JSON.stringify(result)});
const checks = [];
const assert = (ok, label) => { if (!ok) throw Error(label); checks.push(label); };
const waitFor = async (condition) => {
  for (let i = 0; i < 80; i++) {
    if (condition()) return;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw Error('timed out waiting for browser state at ' + frame.contentWindow.location.pathname);
};
let stage = 0;
frame.onload = async () => {
  const win = frame.contentWindow, doc = frame.contentDocument;
  const query = (selector) => doc.querySelector(selector);
  const columns = () => win.getComputedStyle(query('.skill-grid')).gridTemplateColumns.split(' ').length;
  const cards = () => [...doc.querySelectorAll('.skill-card .card-link')].map(a => a.textContent);
  try {
    await waitFor(() => query('astro-island') && !query('astro-island').hasAttribute('ssr'));
    if (stage === 0) {
      assert(cards().length === 3 && columns() === 2 && Boolean(query('.search-glass[data-glass-host]')), 'desktop layout and genuine glass search');
      assert(Boolean(query('.category-tabs[role=radiogroup]')), 'GlassTabs exposes a radio group');
      query('.suggestions button').click();
      await waitFor(() => cards().length === 1);
      assert(cards()[0] === '毕业论文格式自查', 'Chinese alias search');
      query('.category-tabs [role=radio]:nth-of-type(3)').click();
      await waitFor(() => Boolean(query('.empty-card')));
      assert(cards().length === 0, 'search combined with category');
      query('.empty-card button').click();
      await waitFor(() => cards().length === 3);
      frame.style.width = '320px';
      await waitFor(() => columns() === 1);
      assert(doc.documentElement.scrollWidth <= win.innerWidth, '320px viewport without horizontal overflow');
      const webgl2 = Boolean(doc.createElement('canvas').getContext('webgl2'));
      const glassReady = doc.querySelectorAll('[data-glass-ready]').length;
      stage = 1;
      window.diagnostics = {webgl2, glassReady};
      query('a[href="/skills/buct-thesis-check/"]').click();
    } else {
      assert(doc.querySelector('h1').textContent === '毕业论文格式自查' && Boolean(query('.reference[id="reference-checklist.md"]')), 'real detail route and reference');
      const trigger = query('.use-panel button.brand-button');
      trigger.focus();
      trigger.click();
      await waitFor(() => Boolean(query('[role=dialog], dialog[open]')));
      assert(Boolean(query('.modal-method a[download]')), 'GlassDialog opens and exposes ZIP');
      query('.install-dialog button:last-of-type').click();
      await waitFor(() => !query('[role=dialog], dialog[open]'));
      assert(doc.activeElement === trigger, 'dialog restores keyboard focus');
      report({checks, ...window.diagnostics});
    }
  } catch (error) { report({checks, error: String(error)}); }
};
frame.src = '/';
</script>'''


def main():
    root = Path(__file__).resolve().parents[1]
    result, done = {}, Event()

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=root / 'dist', **kwargs)

        def do_GET(self):
            if self.path != '/__test':
                return super().do_GET()
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.end_headers()
            self.wfile.write(PAGE.encode())

        def do_POST(self):
            if self.path != '/__report' or int(self.headers.get('Content-Length', 0)) > 16384:
                return self.send_error(404)
            result.update(json.loads(self.rfile.read(int(self.headers['Content-Length']))))
            self.send_response(204)
            self.end_headers()
            done.set()

        def log_message(self, *_):
            pass

    # Snap Firefox isolates /tmp; keep the ephemeral test profile in project tooling.
    tooling = root / '.tooling'
    tooling.mkdir(exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server, TemporaryDirectory(dir=root, prefix='buct-ui-test-') as profile:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = subprocess.Popen(['firefox', '--headless', '--no-remote', '--profile', profile, f'http://127.0.0.1:{server.server_port}/__test'], stdout=subprocess.DEVNULL)
        try:
            assert done.wait(25), f'Firefox did not report results (status: {browser.poll()})'
            print(json.dumps(result, ensure_ascii=False))
            assert 'error' not in result, result.get('error')
        finally:
            browser.terminate()
            try:
                browser.wait(timeout=5)
            except subprocess.TimeoutExpired:
                browser.kill()
                browser.wait()
            server.shutdown()


if __name__ == '__main__':
    main()
