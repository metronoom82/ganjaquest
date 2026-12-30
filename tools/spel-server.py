#!/usr/bin/env python3
"""Serveert Ganja Quest uit de werkmap, zodat je het spel in de browser kunt spelen.

    python3 tools/spel-server.py [--port 8000] [--bind 0.0.0.0]

Waarom niet `python3 -m http.server`:
  - `/` stuurt door naar `Spel/Ganjagame-klassiek.html` in plaats van een bestandslijst;
  - `.git`, `node_modules`, `__pycache__` en dotfiles zijn niet bereikbaar;
  - Range-requests worden ondersteund, zodat de mp3's in het spel kunnen streamen;
  - mediabestanden kunnen er via `/import` weer in: sleep de map `Spel` of een zip uit
    Drive naar die pagina, en de server schrijft ze op hun plek (zie beneden).

Alleen om lokaal te spelen; er zit geen authenticatie op.
"""

import argparse
import json
import os
import posixpath
import re
import urllib.parse
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

WORTEL = Path(__file__).resolve().parent.parent
SPEL = "Spel/Ganjagame-klassiek.html"
IMPORT_PAGINA = "Spel/importeer-media.html"

VERBORGEN = {".git", "node_modules", "__pycache__", ".arena", ".npm", ".cache", ".local", ".venv"}

# Waar mag een import landen? Alleen media, nooit code: de code komt uit git.
TOEGESTAAN = {"achtergronden-herstel", "sprites", "assets", "audio", "overlay-layouts"}
EXTENSIES = {".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg",
             ".mp3", ".ogg", ".wav", ".m4a", ".mid", ".ttf", ".json"}
MAX_BYTES = 200 * 1024 * 1024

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


def binnen_import(pad):
    """Pad (relatief, met /) naar een veilige plek onder Spel/<toegestane map>.

    Geeft het doelpad terug, of None als het buiten de toegestane mappen valt.
    Snijdt een leidende `Spel/` of een dieper nest (`.../Spel/sprites/x.webp`) eraf.
    """
    delen = [d for d in str(pad).replace("\\", "/").split("/") if d not in ("", ".")]
    if not delen or any(d == ".." for d in delen) or any(d.startswith(".") for d in delen):
        return None
    if "Spel" in delen:                       # zip uit Drive: .../Spel/sprites/x.webp
        delen = delen[delen.index("Spel") + 1:]
    if not delen or delen[0] not in TOEGESTAAN:
        return None
    if Path(delen[-1]).suffix.lower() not in EXTENSIES:
        return None
    doel = (WORTEL / "Spel").joinpath(*delen)
    try:
        doel.resolve().relative_to((WORTEL / "Spel").resolve())
    except ValueError:
        return None
    return doel


class Spel(BaseHTTPRequestHandler):
    server_version = "GanjaQuest"
    protocol_version = "HTTP/1.1"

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
        if code >= 400:
            self.close_connection = True
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        if code >= 400:
            self.send_header("Connection", "close")
        for sleutel, waarde in (extra or {}).items():
            self.send_header(sleutel, waarde)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _json(self, code, data):
        self._stuur(code, json.dumps(data, ensure_ascii=False).encode(), "application/json; charset=utf-8")

    def _doorsturen(self, naar):
        self.send_response(302)
        self.send_header("Location", naar)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _lichaam(self, max_bytes=MAX_BYTES):
        """Lees de request-body in brokken; None als hij te groot of leeg is."""
        try:
            lengte = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return None
        if lengte <= 0 or lengte > max_bytes:
            return None
        rest, brokken = lengte, []
        while rest > 0:
            brok = self.rfile.read(min(262144, rest))
            if not brok:
                return None
            brokken.append(brok)
            rest -= len(brok)
        return b"".join(brokken)

    # ---- GET / HEAD
    def do_GET(self):
        pad = urllib.parse.urlparse(self.path).path
        if pad in ("/", "/index.html", "/start", "/spel"):
            return self._doorsturen("/" + SPEL)
        if pad == "/__status":
            return self._json(200, {"ok": True, "spel": self._media_status()})
        if pad in ("/import", "/import/"):
            bestand = WORTEL / IMPORT_PAGINA
            if not bestand.is_file():
                return self._stuur(404, b"importpagina ontbreekt\n")
            return self._stuur(200, bestand.read_bytes(), "text/html; charset=utf-8")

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

    # ---- POST: mediabestanden terugzetten
    def do_POST(self):
        pad = urllib.parse.urlparse(self.path).path
        if pad == "/__import":
            return self._import_bestand()
        if pad == "/__import-zip":
            return self._import_zip()
        if pad == "/__status":
            return self._json(200, {"ok": True, "spel": self._media_status()})
        return self._stuur(404, b"niet gevonden\n")

    def _media_status(self):
        ontbreekt = []
        spelmap = WORTEL / "Spel"
        for naam in ("achtergronden-herstel", "sprites", "assets", "audio"):
            map_ = spelmap / naam
            aantal = sum(1 for p in map_.rglob("*") if p.is_file()) if map_.is_dir() else 0
            ontbreekt.append({"map": naam, "bestanden": aantal})
        return ontbreekt

    def _import_bestand(self):
        ruw = urllib.parse.unquote(self.headers.get("X-Bestand") or "")
        data = self._lichaam()
        if data is None:
            return self._json(400, {"ok": False, "fout": "leeg of te groot bestand"})
        doel = binnen_import(ruw)
        if doel is None:
            return self._json(400, {"ok": False, "fout": f"pad niet toegestaan: {ruw[:120]}"})
        doel.parent.mkdir(parents=True, exist_ok=True)
        tijdelijk = doel.with_name(doel.name + ".deel")
        with open(tijdelijk, "wb") as f:
            f.write(data)
        tijdelijk.replace(doel)
        print(f"  + {doel.relative_to(WORTEL)} ({len(data)} bytes)", flush=True)
        return self._json(200, {"ok": True, "pad": str(doel.relative_to(WORTEL)), "bytes": len(data)})

    def _import_zip(self):
        data = self._lichaam(MAX_BYTES)
        if data is None:
            return self._json(400, {"ok": False, "fout": "zip is leeg of te groot"})
        tijdelijk = WORTEL / ".import-tijdelijk.zip"
        tijdelijk.write_bytes(data)
        geschreven, overgeslagen = [], 0
        try:
            with zipfile.ZipFile(tijdelijk) as z:
                for info in z.infolist():
                    if info.is_dir():
                        continue
                    doel = binnen_import(info.filename)
                    if doel is None:
                        overgeslagen += 1
                        continue
                    doel.parent.mkdir(parents=True, exist_ok=True)
                    with z.open(info) as bron, open(doel, "wb") as uit:
                        uit.write(bron.read())
                    geschreven.append(str(doel.relative_to(WORTEL)))
                    print(f"  + {geschreven[-1]} ({info.file_size} bytes)", flush=True)
        except zipfile.BadZipFile:
            tijdelijk.unlink(missing_ok=True)
            return self._json(400, {"ok": False, "fout": "geen geldige zip"})
        finally:
            tijdelijk.unlink(missing_ok=True)
        return self._json(200, {"ok": True, "geschreven": geschreven, "overgeslagen": overgeslagen,
                                "media": self._media_status()})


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
    print(f"media terugzetten: http://{a.bind}:{a.port}/import", flush=True)
    print(f"werkmap: {WORTEL}", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
