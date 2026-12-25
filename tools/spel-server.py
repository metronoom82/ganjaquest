#!/usr/bin/env python3
"""Serveert Ganja Quest uit de werkmap, zodat je het spel in de browser kunt spelen.

    python3 tools/spel-server.py [--port 8000] [--bind 0.0.0.0]

Waarom niet `python3 -m http.server`:
  - `/` stuurt door naar `Spel/Ganjagame-klassiek.html` in plaats van een bestandslijst;
  - `.git`, `node_modules`, `__pycache__` en dotfiles zijn niet bereikbaar;
  - Range-requests worden ondersteund, zodat de mp3's in het spel kunnen streamen
    (`http.server` kent geen Range en dan wil de browser soms niet spoelen);
  - mp3/mid/ogg krijgen het juiste Content-Type.

Alleen om lokaal te spelen; er zit geen authenticatie op.
"""

import argparse
import os
import posixpath
import re
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

WORTEL = Path(__file__).resolve().parent.parent
SPEL = "Spel/Ganjagame-klassiek.html"

VERBORGEN = {".git", "node_modules", "__pycache__", ".arena", ".npm", ".cache", ".local", ".venv"}

TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
    ".m4a": "audio/mp4",
    ".mid": "audio/midi",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".wasm": "application/wasm",
}

BEREIK = re.compile(r"bytes=(\d*)-(\d*)")


class Spel(BaseHTTPRequestHandler):
    server_version = "GanjaQuest"

    def log_message(self, fmt, *args):
        print("%s - %s" % (self.address_string(), fmt % args), flush=True)

    # ---- helpers
    def _bestand(self):
        pad = urllib.parse.unquote(urllib.parse.urlparse(self.path).path)
        if "\x00" in pad:
            return None
        pad = posixpath.normpath(pad)
        if pad.startswith("/.."):
            return None
        delen = [d for d in pad.split("/") if d not in ("", ".")]
        if any(d in VERBORGEN or d.startswith(".") for d in delen):
            return None
        doel = (WORTEL / Path(*delen)).resolve()
        try:
            doel.relative_to(WORTEL)
        except ValueError:
            return None
        if doel.is_dir():
            index = doel / "index.html"
            return index if index.is_file() else None
        return doel if doel.is_file() else None

    def _stuur(self, code, body=b"", ctype="text/plain; charset=utf-8", extra=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        for sleutel, waarde in (extra or {}).items():
            self.send_header(sleutel, waarde)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _doorsturen(self, naar):
        self.send_response(302)
        self.send_header("Location", naar)
        self.send_header("Content-Length", "0")
        self.end_headers()

    # ---- GET / HEAD
    def do_GET(self):
        pad = urllib.parse.urlparse(self.path).path
        if pad in ("/", "/index.html", "/start", "/spel"):
            return self._doorsturen("/" + SPEL)

        bestand = self._bestand()
        if bestand is None:
            return self._stuur(404, b"niet gevonden\n")

        ctype = TYPES.get(bestand.suffix.lower(), "application/octet-stream")
        grootte = bestand.stat().st_size

        bereik = BEREIK.match(self.headers.get("Range") or "")
        if bereik:
            van, tot = bereik.groups()
            if van:
                start = int(van)
                eind = int(tot) if tot else grootte - 1
            elif tot:                      # bytes=-500 : laatste 500 bytes
                start = max(0, grootte - int(tot))
                eind = grootte - 1
            else:
                start, eind = 0, grootte - 1
            if start >= grootte or start > eind:
                return self._stuur(416, b"", extra={"Content-Range": f"bytes */{grootte}"})
            eind = min(eind, grootte - 1)
            with open(bestand, "rb") as f:
                f.seek(start)
                stuk = f.read(eind - start + 1)
            self.send_response(206)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(stuk)))
            self.send_header("Content-Range", f"bytes {start}-{eind}/{grootte}")
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(stuk)
            return

        with open(bestand, "rb") as f:
            inhoud = f.read()
        self._stuur(200, inhoud, ctype, {"Accept-Ranges": "bytes"})

    do_HEAD = do_GET


def main():
    ap = argparse.ArgumentParser(description="Serveer Ganja Quest uit de werkmap.")
    ap.add_argument("--port", type=int, default=8000)
    ap.add_argument("--bind", default="0.0.0.0")
    a = ap.parse_args()

    if not (WORTEL / SPEL).is_file():
        raise SystemExit(f"niet gevonden: {WORTEL / SPEL}")

    httpd = ThreadingHTTPServer((a.bind, a.port), Spel)
    httpd.daemon_threads = True
    print(f"Ganja Quest op http://{a.bind}:{a.port}/  ->  /{SPEL}", flush=True)
    print(f"werkmap: {WORTEL}", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
