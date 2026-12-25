"""Pack a game folder into one HTML file that opens with a double click: python -m pixelkit pack <folder> [play.html]
Images are embedded, so there is no server, no loading problem on file:// and no tainted canvas."""
import base64, json, os, re, sys

def pack(folder, name='play.html'):
    rd = lambda f: open(os.path.join(folder, f), encoding='utf8').read(); J = json.loads(rd('out/game.json')); fs = [f for l in J['layers'] for f in l['files']] + [s['file'] for s in J['sprites'].values()]
    J['files'] = {f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(folder, 'out', f), 'rb').read()).decode() for f in fs}; safe = lambda t: re.sub(r'</(script)', r'<\\/\1', t, flags=re.I)
    h = rd('index.html'); a = '<script src="engine.js"></script><script src="game.js"></script>'; assert a in h, 'index.html must keep its two script tags together'
    h = h.replace(a, '<script>window.GAME_DATA=' + safe(json.dumps(J, ensure_ascii=False)) + '</script>\n<script>' + safe(rd('engine.js')) + '</script>\n<script>' + safe(rd('game.js')) + '</script>')
    p = os.path.join(folder, name); open(p, 'w', encoding='utf8').write(h); full = len(os.path.abspath(p))
    if full > 255: print(f'WARNING: the path of {name} is {full} characters. Windows browsers cannot open files past 259; give the user a copy in a short folder.')
    return p, os.path.getsize(p)

