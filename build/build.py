import json, glob, os, sys

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)

def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

shell = read(os.path.join(BASE, 'shell.html'))
snap = read(os.path.join(ROOT, 'work', 'snapshot.json'))

js = []
for f in ['app1.js', 'app2.js', 'app3.js']:
    js.append(read(os.path.join(BASE, f)))
secs = sorted(glob.glob(os.path.join(BASE, 'sec*.js')))
for f in secs:
    js.append(read(f))
appjs = '\n'.join(js)

tail = """
<script>
(function(){
  try {
    var q = location.search || '';
    var lm = /[?&]lang=(ar|en)/.exec(q);
    if (lm) setLang(lm[1]);
    var sm = /[?&]screen=([a-z]+)/.exec(q);
    if (sm) go(sm[1]);
  } catch (e) {}
  if (typeof location !== 'undefined' && /selftest/.test(location.search)) {
    try {
      var r = window.__selftest();
      document.getElementById('selftest-out').textContent = JSON.stringify(r);
    } catch (e) {
      document.getElementById('selftest-out').textContent = JSON.stringify({fatal: String(e && e.message || e)});
    }
  }
})();
</script>
</body>"""

out = shell.replace('/*__DATA__*/', 'window.DATA=' + snap + ';')
out = out.replace('/*__APP__*/', appjs)
out = out.replace('/*__ANA__*/', '')
out = out.replace('</body>', tail, 1)

dest = os.path.join(ROOT, 'dist')
os.makedirs(dest, exist_ok=True)
p = os.path.join(dest, 'OSM-Egypt.html')
with open(p, 'w', encoding='utf-8') as f:
    f.write(out)
print('wrote', p, len(out), 'bytes', 'sections:', len(secs))
