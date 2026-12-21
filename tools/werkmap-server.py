#!/usr/bin/env python3
"""Serveert de werkmap als leesbare pagina in plaats van een kale lijst.

    python3 tools/werkmap-server.py [--port 8000]

Wat het anders doet dan `python -m http.server`:
  - `/` toont docs/werkmap.html in plaats van een bestandslijst;
  - .git, node_modules, .arena, __pycache__ en dotfiles zijn niet bereikbaar;
  - een map zonder index krijgt een opgemaakte lijst met maten, in dezelfde stijl.

Alleen voor lokaal kijken; er is geen authenticatie.
"""

import argparse
import html
import os
import urllib.parse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

WORTEL = Path(__file__).resolve().parent.parent
START = WORTEL / "docs" / "werkmap.html"

VERBORGEN = {".git", "node_modules", "__pycache__", ".arena", ".npm", ".cache", ".local"}

STIJL = """
<style>
 :root{--bg:#0a090e;--pane:#15141e;--rand:#3a3750;--gold:#ffcf48;--cream:#f4efd8;--grijs:#8d86a8;--groen:#58e86b}
 *{box-sizing:border-box}
 body{margin:0;background:radial-gradient(circle at 50% 0%,#171422 0%,#07060b 70%);color:var(--cream);
      font-family:'Segoe UI',system-ui,sans-serif;padding:28px 22px 60px;line-height:1.55}
 main{max-width:900px;margin:0 auto}
 h1{font-size:24px;margin:0 0 4px}
 h1 span{color:var(--gold)}
 .pad{color:var(--grijs);font-size:13px;margin-bottom:18px}
 a{color:var(--gold);text-decoration:none}
 a:hover{text-decoration:underline}
 ul{list-style:none;padding:0;margin:0;border:1px solid var(--rand);border-radius:10px;overflow:hidden}
 li{display:flex;gap:12px;align-items:baseline;padding:8px 14px;border-bottom:1px solid #201e2b}
 li:last-child{border-bottom:0}
 li:hover{background:#1a1926}
 .naam{flex:1}
 .maat{color:var(--grijs);font-size:12.5px;font-variant-numeric:tabular-nums}
 .map{color:var(--groen)}
</style>
"""


class Werkmap(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(WORTEL), **kw)

    # ---- de wortel is de dashboardpagina
    def do_GET(self):
        pad = urllib.parse.urlparse(self.path).path
        if pad in ("/", "/index.html"):
            data = START.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)
            return
        if any(deel in VERBORGEN or deel.startswith(".") for deel in Path(pad).parts):
            self.send_error(403, "Niet bereikbaar")
            return
        super().do_GET()

    def list_directory(self, path):
        map_pad = Path(path)
        try:
            items = sorted(os.listdir(path), key=lambda n: (not os.path.isdir(os.path.join(path, n)), n.lower()))
        except OSError:
            self.send_error(404)
            return None
        items = [n for n in items if n not in VERBORGEN and not n.startswith(".")]

        rel = map_pad.relative_to(WORTEL) if map_pad != WORTEL else Path("")
        kruimel = "/".join(
            f'<a href="/{urllib.parse.quote("/".join(rel.parts[:i+1]))}/">{html.escape(p)}</a>'
            for i, p in enumerate(rel.parts)
        ) or "werkmap"
        rijen = []
        if map_pad != WORTEL:
            rijen.append('<li><span class="naam"><a href="../">..</a></span></li>')
        for n in items:
            vol = map_pad / n
            try:
                is_map = vol.is_dir()
                maat = "" if is_map else _maat(vol.stat().st_size)
            except OSError:
                is_map, maat = False, ""
            href = urllib.parse.quote(n) + ("/" if is_map else "")
            klasse = ' class="map"' if is_map else ""
            rijen.append(f'<li><span class="naam"><a href="{href}"{klasse}>{html.escape(n)}{"/" if is_map else ""}</a></span>'
                         f'<span class="maat">{maat}</span></li>')

        pagina = (f'<!doctype html><html lang="nl"><meta charset="utf-8">'
                  f'<title>{html.escape(str(rel) or "werkmap")} — Ganja Quest</title>{STIJL}'
                  f'<main><h1>Ganja Quest <span>/</span> {kruimel}</h1>'
                  f'<p class="pad"><a href="/">terug naar de werkmap</a></p>'
                  f'<ul>{"".join(rijen)}</ul></main></html>')
        data = pagina.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        return self.wfile.write(data) and None

    def log_message(self, fmt, *args):  # stil, anders loopt het log vol
        pass


def _maat(n: int) -> str:
    if n >= 1048576:
        return f"{n/1048576:.1f} MB"
    if n >= 1024:
        return f"{n/1024:.0f} kB"
    return f"{n} B"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--port", type=int, default=8000)
    ap.add_argument("--bind", default="0.0.0.0")
    args = ap.parse_args()
    if not START.exists():
        raise SystemExit(f"Dashboard ontbreekt: {START}")
    srv = ThreadingHTTPServer((args.bind, args.port), partial(Werkmap))
    print(f"Werkmap op http://{args.bind}:{args.port}/  (wortel: {WORTEL})")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
