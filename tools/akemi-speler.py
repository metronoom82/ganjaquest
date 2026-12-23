#!/usr/bin/env python3
"""Serveert de Akemi-luisterpagina op "/" zodat de preview meteen de muziek opent.

    python3 tools/akemi-speler.py [--port 8080]

Alleen voor lokaal kijken; geen authenticatie. De mp3 staat in Spel/audio/music/.
"""
import argparse
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

WORTEL = Path(__file__).resolve().parent.parent
PAGINA = WORTEL / "Spel" / "akemi-luisteren.html"


class Handler(SimpleHTTPRequestHandler):
    """Ook Range-verzoeken, anders kan de browser niet in de mp3 spoelen."""

    TYPES = {".mp3": "audio/mpeg", ".mid": "audio/midi", ".html": "text/html; charset=utf-8",
             ".js": "text/javascript", ".css": "text/css", ".md": "text/markdown; charset=utf-8"}

    def _stuur_bestand(self, pad: Path, basis: str = None):
        data = pad.read_bytes()
        if basis and pad.suffix.lower() == ".html":
            # De pagina staat op "/" maar verwijst met relatieve paden naar Spel/...
            # zonder <base> wordt dat /audio/... en dat is 404.
            tekst = data.decode("utf-8")
            if "<base " not in tekst:
                tekst = tekst.replace("<head>", f'<head>\n<base href="{basis}">', 1)
            data = tekst.encode("utf-8")
        totaal = len(data)
        soort = self.TYPES.get(pad.suffix.lower(), "application/octet-stream")
        bereik = self.headers.get("Range", "")
        if bereik.startswith("bytes="):
            deel = bereik.split("=", 1)[1].split(",")[0]
            van, _, tot = deel.partition("-")
            try:
                start = int(van) if van else 0
                eind = int(tot) if tot else totaal - 1
            except ValueError:
                start, eind = 0, totaal - 1
            start = max(0, min(start, totaal - 1))
            eind = max(start, min(eind, totaal - 1))
            stuk = data[start:eind + 1]
            self.send_response(206)
            self.send_header("Content-Type", soort)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Range", f"bytes {start}-{eind}/{totaal}")
            self.send_header("Content-Length", str(len(stuk)))
            self.end_headers()
            self.wfile.write(stuk)
            return
        self.send_response(200)
        self.send_header("Content-Type", soort)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(totaal))
        self.end_headers()
        self.wfile.write(data)

    ALIAS = {"/akemi.mp3": "Spel/audio/music/akemi.mp3",
             "/akemi.mid": "Spel/audio/midi/akemi.mid",
             "/akemi": "Spel/akemi-luisteren.html"}

    def do_GET(self):
        if self.path in ("/", "/index.html"):
            self._stuur_bestand(PAGINA, basis="/Spel/")
            return
        if self.path.split("?")[0] in self.ALIAS:
            self._stuur_bestand(WORTEL / self.ALIAS[self.path.split("?")[0]])
            return
        pad = (WORTEL / self.path.lstrip("/").split("?")[0]).resolve()
        if pad.is_file() and str(pad).startswith(str(WORTEL)):
            self._stuur_bestand(pad)
            return
        super().do_GET()

    def do_HEAD(self):
        pad = (WORTEL / self.path.lstrip("/").split("?")[0]).resolve()
        if self.path in ("/", "/index.html"):
            pad = PAGINA
        if self.path.split("?")[0] in self.ALIAS:
            pad = WORTEL / self.ALIAS[self.path.split("?")[0]]
        if pad.is_file() and str(pad).startswith(str(WORTEL)):
            self.send_response(200)
            self.send_header("Content-Type", self.TYPES.get(pad.suffix.lower(), "application/octet-stream"))
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(pad.stat().st_size))
            self.end_headers()
            return
        self.send_error(404)

    def log_message(self, vorm, *args):  # stilte in de log
        pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8080)
    a = ap.parse_args()
    os.chdir(WORTEL)
    server = ThreadingHTTPServer(("0.0.0.0", a.port), partial(Handler, directory=str(WORTEL)))
    print(f"akemi-speler op http://0.0.0.0:{a.port}/  (pagina: {PAGINA.relative_to(WORTEL)})", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
