#!/usr/bin/env python3
"""stem-naar-midi.py - bouwt een MIDI uit losse stems (drums, bas, instrumenten, zang).

Gebruik:
    pip install av numpy
    python3 tools/stem-naar-midi.py --stems google_drive --uit Spel/audio/midi/akemi.mid
    python3 tools/stem-naar-midi.py --zelftest

Waarom per stem: uit een volle mix is niets betrouwbaar te meten, uit losse stems wel.
Drums, bas en instrumenten zijn hier geïsoleerd en dus meetbaar. De zangstem is dat in
dit nummer maar beperkt: de zanglijn is bewerkt (dubbel/en met effect), dus de melodie
komt er als *klad* uit - bruikbaar als leidraad, niet als definitieve noten.

De zanglijn krijgt dezelfde GM-patch als de zang in het Mais-nummer (synth voice, geen
woorden): dat is wat "dezelfde stem" in MIDI-termen betekent.

Uitvoer: een formaat-1 MIDI, 480 tikken per kwart, sporen drums/bas/akkoorden/melodie.
"""
import argparse
import os
import sys

import numpy as np

try:
    import av
except ImportError:  # pragma: no cover
    sys.exit("av ontbreekt: pip install av numpy")

SR = 22050
TPQ = 480                  # tikken per kwartnoot
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

# GM-programma's: de zang van Mais is een niet-talige synthstem.
GM_BAS = 34                # Electric Bass (pick)
GM_GITAAR = 30             # Overdriven Guitar
GM_ZANG = 85               # Lead 6 (voice) - dezelfde stem als Mais
KANAAL = {'drums': 9, 'bas': 1, 'akkoord': 2, 'zang': 3}   # 0-based; 9 = MIDI-kanaal 10


def naam(midi):
    midi = int(round(midi))
    return f'{NAMES[midi % 12]}{midi // 12 - 1}'


# ---------------------------------------------------------------- inlezen

def laad(pad, sr=SR):
    """Decodeer een audiobestand naar mono float32 op `sr` Hz."""
    container = av.open(pad)
    stream = container.streams.audio[0]
    resampler = av.AudioResampler(format='flt', layout='mono', rate=sr)
    blokken = []
    for frame in container.decode(stream):
        frame.pts = None
        for uit in resampler.resample(frame):
            blokken.append(uit.to_ndarray().reshape(-1))
    for uit in resampler.resample(None):
        blokken.append(uit.to_ndarray().reshape(-1))
    return np.concatenate(blokken).astype(np.float32)


# ---------------------------------------------------------------- tempo en grid

def onset_sterkte(x, lo, hi, n=1024, hop=256):
    venster = np.hanning(n).astype(np.float32)
    frames = np.array([x[i:i + n] * venster for i in range(0, len(x) - n, hop)])
    spec = np.abs(np.fft.rfft(frames, axis=1))
    freq = np.fft.rfftfreq(n, 1 / SR)
    band = spec[:, (freq >= lo) & (freq < hi)].sum(1)
    vloei = np.maximum(0, np.diff(band))
    return vloei, hop / SR


def pieken(sterkte, dt, drempel=1.6, min_afstand=0.09, venster=48, absoluut=0.12):
    """Onsets: boven een lokale mediaan+MAD én boven een deel van het hardste punt.
    Die tweede eis is nodig omdat in een kale stem ook ruis een hoge z-score haalt."""
    med = np.array([np.median(sterkte[max(0, i - venster):i + venster]) for i in range(len(sterkte))])
    mad = np.array([np.median(np.abs(sterkte[max(0, i - venster):i + venster] - med[i]))
                    for i in range(len(sterkte))]) + 1e-9
    z = (sterkte - med) / mad
    vloer = absoluut * np.percentile(sterkte, 99.5)
    kandidaten = np.where((z > drempel) & (sterkte > vloer))[0]
    uit = []
    for i in kandidaten:
        if uit and (i - uit[-1]) * dt < min_afstand:
            if z[i] > z[uit[-1]]:
                uit[-1] = i
            continue
        uit.append(int(i))
    return np.array(uit) * dt, z


def fijn_tempo(tijden, laag=95.0, hoog=125.0):
    """Zoek tempo+phase waarbij de onsets het strakst op een kwartgrid vallen."""
    beste = None
    for bpm in np.arange(laag, hoog, 0.005):
        periode = 60.0 / bpm
        fase = (tijden / periode) % 1.0
        # circulariteit: hoe dichter de hoeken bij elkaar, hoe strakker het grid
        score = abs(np.mean(np.exp(2j * np.pi * fase)))
        if beste is None or score > beste[0]:
            hoek = np.angle(np.mean(np.exp(2j * np.pi * fase)))
            beste = (score, bpm, (hoek / (2 * np.pi)) * periode)
    score, bpm, fase = beste
    return {'bpm': round(float(bpm), 3), 'fase_s': round(float(fase % (60 / bpm)), 4),
            'strakheid': round(float(score), 3)}


def tempo_autocorrelatie(x):
    """Tempo uit de onset-autocorrelatie over de hele partij: robuuster dan een fit
    op losse onsets, want die laatste is gevoelig voor dubbele detecties."""
    flux, dt = onset_sterkte(x, 40, 12000)
    flux = flux - flux.mean()
    ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
    fps = 1.0 / dt
    lo, hi = int(fps * 60 / 170), int(fps * 60 / 70)
    lag = lo + int(np.argmax(ac[lo:hi]))
    # parabool voor een fijnere lag
    if 1 <= lag < len(ac) - 1:
        a, b, c = ac[lag - 1], ac[lag], ac[lag + 1]
        den = a - 2 * b + c
        lag = lag + (0.5 * (a - c) / den if abs(den) > 1e-12 else 0)
    bpm = 60 * fps / lag
    while bpm > 150:
        bpm /= 2
    while bpm < 70:
        bpm *= 2
    return bpm, flux, dt


def fase_van(flux, dt, bpm, stap=16):
    """Zoek de phase waarbij de tellen op de meeste onset-energie vallen."""
    beat = 60.0 / bpm
    beste = None
    for k in range(stap):
        fase = k * beat / stap
        idx = ((np.arange(fase, len(flux) * dt, beat)) / dt).astype(int)
        idx = idx[(idx >= 0) & (idx < len(flux))]
        if not len(idx):
            continue
        score = float(flux[idx].sum())
        if beste is None or score > beste[0]:
            beste = (score, fase)
    return beste[1] if beste else 0.0


def grid_van(x, duur):
    """Beatgrid uit de drumpartij: tempo uit de autocorrelatie, phase uit de flux."""
    bpm, flux, dt = tempo_autocorrelatie(x)
    fase = fase_van(flux, dt, bpm)
    beat = 60.0 / bpm
    tellen = np.arange(fase, duur, beat)
    return {'bpm': round(float(bpm), 3), 'fase_s': round(float(fase), 4),
            'strakheid': 0.0, 'tellen': tellen, 'flux': flux, 'flux_dt': dt}


def kwantiseer(t, grid, stap=4):
    """Zet een tijd op het dichtstbijzijnde 1/stap van een tel."""
    beat = grid['tellen'][1] - grid['tellen'][0] if len(grid['tellen']) > 1 else 60 / grid['bpm']
    fijn = beat / stap
    return round(t / fijn) * fijn


# ---------------------------------------------------------------- toonhoogte

def periodiciteit(x, fmin, fmax, n=1024, hop=256, top=5, blok=1200):
    """Per frame de sterkste periodiciteitspieken: (sterkte, midi) per frame."""
    tmax = int(SR / fmin)
    tmin = int(SR / fmax)
    M = 1
    while M < n + tmax + 1:
        M *= 2
    starts = list(range(0, len(x) - n - tmax - 1, hop))
    cands, level = [], np.zeros(len(starts))
    for b0 in range(0, len(starts), blok):
        sl = starts[b0:b0 + blok]
        F = np.array([x[i:i + n + tmax + 1] for i in sl], np.float32)
        F = F - F.mean(1, keepdims=True)
        a = np.zeros((len(sl), M), np.float32)
        a[:, :n] = F[:, :n]
        b = np.zeros((len(sl), M), np.float32)
        b[:, :n + tmax + 1] = F[:, :n + tmax + 1]
        R = np.fft.irfft(np.conj(np.fft.rfft(a, axis=1)) * np.fft.rfft(b, axis=1), n=M, axis=1)[:, :tmax + 1]
        c = np.concatenate([np.zeros((len(sl), 1)), np.cumsum(F ** 2, axis=1)], axis=1)
        e0 = (c[:, n] - c[:, 0])[:, None]
        tau = np.arange(tmax + 1)
        e1 = c[:, tau + n] - c[:, tau]
        rn = R / np.sqrt(np.maximum(e0 * e1, 1e-20))
        for i in range(len(sl)):
            rij = rn[i]
            piek = [(rij[t], t) for t in range(max(2, tmin), tmax - 1)
                    if rij[t] > rij[t - 1] and rij[t] >= rij[t + 1] and rij[t] > 0.4]
            piek.sort(reverse=True)
            rij_sel = []
            for v, t in piek[:top]:
                a1, a2, a3 = rij[t - 1], rij[t], rij[t + 1]
                den = a1 - 2 * a2 + a3
                sh = 0.5 * (a1 - a3) / den if abs(den) > 1e-9 else 0
                f = SR / (t + np.clip(sh, -0.5, 0.5))
                rij_sel.append((float(v), 12 * np.log2(f / 440) + 69))
            cands.append(rij_sel)
            level[b0 + i] = float(np.sqrt(np.mean(F[i, :n] ** 2)))
    return cands, level, hop / SR


def glad(cands, venster=9):
    ruw = np.array([c[0][1] if c else np.nan for c in cands])
    uit = ruw.copy()
    h = venster // 2
    for i in range(len(ruw)):
        seg = ruw[max(0, i - h):i + h + 1]
        seg = seg[~np.isnan(seg)]
        if len(seg):
            uit[i] = np.median(seg)
    return uit


def spoor_pad(cands, schatting, marge=7.0, K=5, lam=0.6, sprong=1.2, gat_boete=0.25,
              overslaan=6, groot=0.9):
    """Dynamisch programma: kies per frame een toonhoogte die vloeiend doorloopt."""
    n = len(cands)
    C = np.full((n, K), -1e9)
    P = np.full((n, K), -100.0)
    for i, cs in enumerate(cands):
        if not np.isnan(schatting[i]):
            cs = [c for c in cs if abs(c[1] - schatting[i]) <= marge] or cs
        for k, (v, p) in enumerate(cs[:K]):
            C[i, k] = v
            P[i, k] = p
    S = np.full((n, K), -1e9)
    B = np.full((n, K), -1, int)
    S[0] = 0.9 * C[0]
    kol = np.arange(K)
    for i in range(1, n):
        for j in range(max(0, i - overslaan), i):
            d = np.abs(P[i][:, None] - P[j][None, :])
            c = (S[j][None, :] - lam * d - sprong * np.maximum(0, d - 7)
                 - gat_boete * (i - j - 1) - groot * np.maximum(0, d - 4)
                 - 2.5 * (np.abs(np.mod(d, 12)) < 0.5))
            kk = np.argmax(c, axis=1)
            val = c[kol, kk]
            upd = val > S[i]
            S[i] = np.where(upd, val, S[i])
            B[i] = np.where(upd, j * 8 + kk, B[i])
        seed = 0.9 * C[i]
        upd = seed > S[i]
        S[i] = np.where(upd, seed, S[i])
        B[i] = np.where(upd, -1, B[i])
    kandidaten = [i for i in range(n) if C[i, 0] > -1e8]
    if not kandidaten:
        return [None] * n
    uit = [None] * n
    pos = len(kandidaten) - 1
    while pos >= 0:
        i = kandidaten[pos]
        k = int(np.argmax(S[i]))
        while True:
            uit[i] = P[i, k]
            b = B[i, k]
            if b < 0:
                break
            i, k = divmod(int(b), 8)
        vorige = int(np.searchsorted(kandidaten, i)) - 1
        if vorige >= pos:
            break
        pos = vorige
    return uit


def segmenteer(pad, dt, min_frames=4, gat=3):
    uit = []
    i, n = 0, len(pad)
    while i < n:
        if pad[i] is None or np.isnan(pad[i]):
            i += 1
            continue
        p = int(round(pad[i]))
        j = i + 1
        laatste = i
        g = 0
        while j < n:
            if pad[j] is None or np.isnan(pad[j]):
                g += 1
                if g > gat:
                    break
                j += 1
                continue
            if int(round(pad[j])) == p:
                laatste = j
                g = 0
                j += 1
            else:
                break
        if laatste - i >= min_frames:
            uit.append([round(i * dt, 3), round((laatste + 1) * dt, 3), p])
        i = laatste + 1 if laatste > i else i + 1
    return uit


def schoon(noten, min_duur=0.055):
    """Korte spooknoten die een octaaf naast hun buren liggen eruit, en gelijke
    noten die door een consonant gescheiden zijn aan elkaar plakken."""
    uit = [list(n) for n in noten]
    i = 1
    while i < len(uit) - 1:
        a, b, c = uit[i - 1], uit[i], uit[i + 1]
        duur = b[1] - b[0]
        if (duur < 0.15 and abs(b[2] - a[2]) == 12 and abs(c[2] - b[2]) in (12, 0)
                and abs(c[2] - a[2]) <= 1):
            uit.pop(i)
            continue
        i += 1
    uit = [n for n in uit if n[1] - n[0] >= min_duur]
    samen = []
    for n in uit:
        if samen and n[2] == samen[-1][2] and n[0] - samen[-1][1] < 0.09:
            samen[-1][1] = n[1]
        else:
            samen.append(list(n))
    return samen


def toonlijn(x, fmin, fmax, db_drempel=-45.0):
    cands, level, dt = periodiciteit(x, fmin, fmax)
    db = 20 * np.log10(level + 1e-9)
    cands = [c if db[i] > db_drempel else [] for i, c in enumerate(cands)]
    pad = spoor_pad(cands, glad(cands))
    return schoon(segmenteer(pad, dt)), dt


def basnoten(x):
    """Bas: echte bastonen (35-260 Hz), per noot samengevat."""
    return toonlijn(x, 35, 260, db_drempel=-50.0)


def zangnoten(x):
    """Zang: dit is de kladlijn. Bewerkt, dus niet foutloos."""
    return toonlijn(x, 110, 800, db_drempel=-42.0)


# ---------------------------------------------------------------- akkoorden

def chroma(x, t0, t1):
    n, hop = 4096, 2048
    venster = np.hanning(n).astype(np.float32)
    freq = np.fft.rfftfreq(n, 1 / SR)
    keep = (freq >= 65) & (freq <= 2000)
    ff = freq[keep]
    klassen = (np.round(12 * np.log2(ff / 440.0)).astype(int) + 69) % 12
    hop_t = hop / SR
    a = max(0, int(t0 / hop_t))
    b = max(a + 1, int(t1 / hop_t))
    blokken = [x[i:i + n] * venster for i in range(a * hop, min(len(x) - n, b * hop), hop)]
    if not blokken:
        return np.zeros(12)
    spec = np.abs(np.fft.rfft(np.array(blokken), axis=1))[:, keep]
    ch = np.array([spec[:, klassen == j].sum() for j in range(12)])
    return ch / (np.linalg.norm(ch) + 1e-9)


def akkoord_per_maat(inst, grid, duur):
    """Per maat een akkoordnaam plus de noten voor een power-akkoord."""
    beat = 60.0 / grid['bpm']
    uit = []
    t = grid['fase_s']
    while t < duur - beat:
        ch = chroma(inst, t, min(t + 4 * beat, duur))
        beste = None
        # eenvoudige drieklank-templates: majeur, mineur, power (1+5)
        for r in range(12):
            for naam_k, intervallen in (('', (0, 4, 7)), ('m', (0, 3, 7)), ('5', (0, 7))):
                telling = sum(ch[(r + i) % 12] for i in intervallen)
                straf = sum(ch[(r + i) % 12] for i in range(12) if i not in intervallen)
                score = telling - 0.5 * straf
                if beste is None or score > beste[0]:
                    beste = (score, NAMES[r] + naam_k, r, intervallen)
        score, akk, grond, intervallen = beste
        uit.append({'t': t, 'akkoord': akk, 'grond': grond, 'intervallen': intervallen,
                    'score': round(float(score), 3)})
        t += 4 * beat
    return uit




# ---------------------------------------------------------------- het riff

# Uit de tab (Guitar Pro, drop D: E B G D A D, 108 bpm, palm-mute): de noten per maat
# op een 1/16-grid. Dit is het hart van het nummer - een akkoord per maat uit een
# chroma-schatting krijgt dat nooit, want dit is een riff en geen akkoordenschema.
# per maat: (positie in 1/16, midi)
RIFF_MATEN = [
    [(0, 38), (4, 50), (7, 62), (10, 50), (13, 57)],          # 1  (0 . 0 7 0 2)
    [(2, 60), (6, 57), (9, 50), (13, 57)],                    # 2  (1 . 2 0 2)
    [(0, 38), (4, 50), (7, 62), (10, 50), (13, 57)],          # 3
    [(2, 60), (6, 57), (9, 50), (13, 57)],                    # 4
    [(0, 38), (4, 50), (7, 62), (10, 50), (13, 57)],          # 5
    [(2, 60), (6, 57), (9, 50), (13, 57)],                    # 6
    [(0, 38), (4, 45), (8, 55), (10, 45), (12, 50)],          # 7  (0 5 7 5)
    [(0, 50), (0, 45), (4, 50), (6, 45), (8, 50)],            # 8  (5 7 5 7)
    [(0, 55), (0, 50), (0, 45), (6, 50), (9, 45), (12, 50)],  # 9  (5 7 8 7 8)
    [(0, 50), (2, 50), (4, 50), (6, 55), (8, 50), (10, 50)],  # 10 (5 8 7 8 7 8)
]
RIFF_MUTE_TIKKEN = 55          # palm-mute: korte noten, geen uitklinkende akkoorden


def riffnoten(duur, grid):
    """Het riff als noten op het 1/16-grid, met een kwint erbij in het laag."""
    beat = 60.0 / grid.get('bpm', 108.0)
    zestiende = beat / 4
    uit = []
    maat = 0
    t = grid.get('fase_s', 0.0)
    while t < duur - beat:
        patroon = RIFF_MATEN[maat % len(RIFF_MATEN)]
        for pos, midi in patroon:
            start = t + pos * zestiende
            s = int(round(start / zestiende)) * (TPQ // 4)
            noot = [midi]
            if midi <= 50:                       # drop-D powerakkoord
                noot.append(midi + 7)
            for n in noot:
                uit.append((s, s + RIFF_MUTE_TIKKEN, n, 84))
        maat += 1
        t += 4 * beat
    uit.sort()
    return uit


# ---------------------------------------------------------------- MIDI schrijven

def vl(tik):
    """Variabele lengte (MIDI delta time)."""
    uit = [tik & 0x7F]
    tik >>= 7
    while tik:
        uit.append((tik & 0x7F) | 0x80)
        tik >>= 7
    return bytes(reversed(uit))


def schrijf_midi(pad, sporen, bpm, tpq=TPQ):
    """sporen = [(naam, kanaal, programma, [(tick_start, tick_eind, noot, vel), ...])]"""
    def track_bytes(naam_spoor, kanaal, programma, noten, meta=None):
        events = []
        if meta:
            events += meta
        if programma is not None:
            events.append((0, bytes([0xC0 | kanaal, programma])))
        events.append((0, bytes([0xFF, 0x03]) + vl(len(naam_spoor)) + naam_spoor.encode('ascii', 'replace')))
        for s, e, n, v in noten:
            events.append((int(s), bytes([0x90 | kanaal, int(n) & 0x7F, int(v) & 0x7F])))
            events.append((int(e), bytes([0x80 | kanaal, int(n) & 0x7F, 0])))
        events.sort(key=lambda kv: kv[0])
        data = bytearray()
        vorige = 0
        for tik, blob in events:
            data += vl(max(0, tik - vorige)) + blob
            vorige = tik
        data += vl(0) + bytes([0xFF, 0x2F, 0x00])
        return b'MTrk' + len(data).to_bytes(4, 'big') + bytes(data)

    micro = int(round(60_000_000 / bpm))
    tempo_meta = [(0, bytes([0xFF, 0x51, 0x03]) + micro.to_bytes(3, 'big')),
                  (0, bytes([0xFF, 0x58, 0x04, 4, 2, 24, 8]))]
    blokken = [track_bytes('tempo', 0, None, [], tempo_meta)]
    for naam_spoor, kanaal, prog, noten in sporen:
        blokken.append(track_bytes(naam_spoor, kanaal, prog, noten))
    kop = b'MThd' + (6).to_bytes(4, 'big') + (1).to_bytes(2, 'big') + \
        len(blokken).to_bytes(2, 'big') + tpq.to_bytes(2, 'big')
    with open(pad, 'wb') as f:
        f.write(kop + b''.join(blokken))
    return len(blokken)


def herschrijf_met_riff(bron, uit):
    """Vervang het gitaarspoor van een bestaande MIDI door het riff uit de tab.
    Drums, bas en zang blijven staan: die kwamen uit de stems en zijn al gemeten."""
    m = lees_midi(bron)
    tpq = m['tpq']
    sporen = []
    for sp in m['sporen']:
        if sp['naam'] in ('tempo', ''):
            continue
        if sp['naam'] == 'akkoord':
            continue
        noten = [(n[0], n[1], n[2], 96 if sp['naam'] == 'zang' else 88) for n in sp['noten']]
        prog = {'drums': None, 'bas': GM_BAS, 'zang': GM_ZANG}.get(sp['naam'], GM_GITAAR)
        sporen.append((sp['naam'], sp['kanaal'], prog, noten))
    bpm = next((s['bpm'] for s in m['sporen'] if s['bpm']), 108.0)
    laatste = max((n[1] for sp in m['sporen'] for n in sp['noten']), default=0)
    duur_s = laatste * 60.0 / bpm / tpq
    grid = {'bpm': bpm, 'fase_s': 0.0}
    noten = riffnoten(duur_s, grid)
    print(f"riff    {len(noten)} noten uit de tab, {len(RIFF_MATEN)} maten cyclus")
    sporen.append(('riff', KANAAL['akkoord'], GM_GITAAR, noten))
    n = schrijf_midi(uit, sporen, bpm)
    print(f"geschreven {uit} ({n} sporen, {os.path.getsize(uit)} bytes)")
    controleer(uit)
    return bpm


# ---------------------------------------------------------------- controle

def lees_midi(pad):
    """Lees het bestand terug en haal per spoor de noten op. Zo controleer je wat je
    geschreven hebt zonder een DAW: het is de enige eerlijke check op een .mid."""
    data = open(pad, 'rb').read()
    assert data[:4] == b'MThd', 'geen MThd-kop'
    n_sporen = int.from_bytes(data[10:12], 'big')
    tpq = int.from_bytes(data[12:14], 'big')
    pos = 14
    uit = []
    for _ in range(n_sporen):
        assert data[pos:pos + 4] == b'MTrk'
        lengte = int.from_bytes(data[pos + 4:pos + 8], 'big')
        blok = data[pos + 8:pos + 8 + lengte]
        pos += 8 + lengte
        tik = 0
        i = 0
        kanaal = None
        naam_spoor = ''
        noten = {}
        bpm = None
        while i < len(blok) - 2:
            delta = 0
            while blok[i] & 0x80:
                delta = (delta << 7) | (blok[i] & 0x7F)
                i += 1
            delta = (delta << 7) | blok[i]
            i += 1
            tik += delta
            status = blok[i]
            if status == 0xFF:
                meta = blok[i + 1]
                ln = blok[i + 2]
                inhoud = blok[i + 3:i + 3 + ln]
                if meta == 0x03:
                    naam_spoor = inhoud.decode('ascii', 'replace')
                elif meta == 0x51:
                    bpm = round(60_000_000 / int.from_bytes(inhoud, 'big'), 2)
                i += 3 + ln
                if meta == 0x2F:
                    break
            elif status & 0xF0 in (0x80, 0x90):
                kanaal = status & 0x0F
                noot = blok[i + 1]
                vel = blok[i + 2]
                i += 3
                if status & 0xF0 == 0x90 and vel > 0:
                    noten[(kanaal, noot)] = tik
                elif (kanaal, noot) in noten:
                    start = noten.pop((kanaal, noot))
                    noten.setdefault('_klaar', []).append((start, tik, noot, kanaal))
            elif status & 0xF0 in (0xC0, 0xD0):
                kanaal = status & 0x0F
                i += 2
            else:
                raise AssertionError(f'onverwachte statusbyte {status:#x} in spoor {naam_spoor}')
        uit.append({'naam': naam_spoor, 'kanaal': kanaal, 'bpm': bpm,
                    'noten': sorted(noten.get('_klaar', [])),
                    'open': [(k, v) for k, v in noten.items() if k != '_klaar']})
    return {'tpq': tpq, 'sporen': uit}


def controleer(pad):
    m = lees_midi(pad)
    print(f"controle  {m['tpq']} tikken/kwart")
    for sp in m['sporen']:
        noten = sp['noten']
        if not noten:
            print(f"  {sp['naam'] or '(naamloos)':8s} kanaal {sp['kanaal']}  "
                  f"{'tempo ' + str(sp['bpm']) + ' bpm' if sp['bpm'] else 'geen noten'}")
            continue
        laag = min(n[2] for n in noten)
        hoog = max(n[2] for n in noten)
        lengtes = [n[1] - n[0] for n in noten]
        print(f"  {sp['naam'] or '(naamloos)':8s} kanaal {sp['kanaal']:2d}  "
              f"{len(noten):4d} noten  {naam(laag)}-{naam(hoog)}  "
              f"lengte {min(lengtes)}-{max(lengtes)} tik  open: {len(sp['open'])}")
        assert min(lengtes) > 0, f'nooth lengte <= 0 in {sp["naam"]}'
        assert not sp['open'], f'open noten in {sp["naam"]}'
    return m


# ---------------------------------------------------------------- bouwen

def bouw(stem_map, uit, riff_mode=False, min_maat=4):
    duur_max = 0
    audio = {}
    for soort, pad in stem_map.items():
        audio[soort] = laad(pad)
        duur_max = max(duur_max, len(audio[soort]) / SR)

    grid = grid_van(audio['drums'], duur_max) if 'drums' in audio else {'bpm': 107.7, 'fase_s': 0.0, 'tellen': []}
    bpm = grid['bpm']
    tpb = 60.0 / bpm

    def tik(t, stap=4):
        """Seconde -> tick op een 1/stap-grid van de tel."""
        beat = tpb
        fijn = beat / stap
        return int(round(kwantiseer(t, grid, stap) / fijn)) * (TPQ // stap)

    print(f"tempo   {bpm} bpm, phase {grid['fase_s']}s, strakheid {grid['strakheid']}")

    sporen = []

    # drums
    if 'drums' in audio:
        d = audio['drums']
        kick_t, _ = pieken(onset_sterkte(d, 35, 110)[0], onset_sterkte(d, 35, 110)[1], drempel=2.2)
        snare_t, _ = pieken(onset_sterkte(d, 180, 500)[0], onset_sterkte(d, 180, 500)[1], drempel=2.2)
        hat_t, _ = pieken(onset_sterkte(d, 6500, 11000)[0], onset_sterkte(d, 6500, 11000)[1], drempel=2.0)
        noten = []
        for tijden, noot, vel in ((kick_t, 36, 100), (snare_t, 38, 92), (hat_t, 42, 70)):
            for t in tijden:
                if t < 1.0 or t > duur_max - 0.2:
                    continue
                s = tik(t, 4)
                noten.append((s, s + 30, noot, vel))
        noten.sort()
        print(f"drums   kick {len(kick_t)} · snare {len(snare_t)} · hat {len(hat_t)}")
        sporen.append(('drums', KANAAL['drums'], None, noten))

    # bas
    if 'bas' in audio:
        noten_raw, dt = basnoten(audio['bas'])
        noten = []
        for a, b, p in noten_raw:
            s, e = tik(a, 4), tik(b, 4)
            if e <= s:
                e = s + TPQ // 4
            noten.append((s, e, p, 88))
        print(f"bas     {len(noten)} noten, bereik {naam(min(n[2] for n in noten))}-{naam(max(n[2] for n in noten))}"
              if noten else 'bas     geen noten')
        sporen.append(('bas', KANAAL['bas'], GM_BAS, noten))

    # riff (uit de tab) of anders akkoorden uit de chroma
    if riff_mode:
        noten = riffnoten(duur_max, grid)
        reeks = [f'{b+1}:' + ''.join(naam(n[2])[0] for n in riffnoten(4 * 60 / bpm + 0.001, grid)[:4])
                 for b in range(min(6, len(RIFF_MATEN)))]
        print(f"riff    {len(noten)} noten, {len(RIFF_MATEN)} maten cyclus, palm-mute")
        sporen.append(('riff', KANAAL['akkoord'], GM_GITAAR, noten))
    elif 'instrumenten' in audio:
        akkoorden = akkoord_per_maat(audio['instrumenten'], grid, duur_max)
        noten = []
        for ak in akkoorden:
            s = tik(ak['t'], 4)
            e = s + 4 * TPQ
            for iv in ak['intervallen']:
                noot = 40 + ak['grond'] + iv
                while noot < 40:
                    noot += 12
                while noot > 64:
                    noot -= 12
                noten.append((s, e - 10, noot, 78))
        reeks = []
        for ak in akkoorden:
            if not reeks or reeks[-1] != ak['akkoord']:
                reeks.append(ak['akkoord'])
        print(f"akkoord {len(akkoorden)} maten: {' '.join(reeks[:16])}")
        sporen.append(('akkoord', KANAAL['akkoord'], GM_GITAAR, noten))

    # zang
    if 'zang' in audio:
        noten_raw, dt = zangnoten(audio['zang'])
        noten = []
        for a, b, p in noten_raw:
            s, e = tik(a, 4), tik(b, 4)
            if e <= s:
                e = s + TPQ // 4
            noten.append((s, e, p, 96))
        if noten:
            print(f"zang    {len(noten)} noten (klad), bereik "
                  f"{naam(min(n[2] for n in noten))}-{naam(max(n[2] for n in noten))}")
        sporen.append(('zang', KANAAL['zang'], GM_ZANG, noten))

    n = schrijf_midi(uit, sporen, bpm)
    print(f"geschreven {uit} ({n} sporen, {os.path.getsize(uit)} bytes)")
    controleer(uit)
    return {'bpm': bpm, 'sporen': [s[0] for s in sporen]}


# ---------------------------------------------------------------- zelftest

def zelftest():
    """Controleer de MIDI-schrijver: header, sporen, geldige delta's, sluiting."""
    import tempfile
    sporen = [('proef', 0, 0, [(0, TPQ, 60, 90), (TPQ, 2 * TPQ, 64, 90), (2 * TPQ, 3 * TPQ + 7, 67, 90)])]
    with tempfile.NamedTemporaryFile(suffix='.mid', delete=False) as f:
        pad = f.name
    schrijf_midi(pad, sporen, 107.75)
    data = open(pad, 'rb').read()
    os.unlink(pad)
    assert data[:4] == b'MThd', 'geen MThd-kop'
    assert int.from_bytes(data[4:8], 'big') == 6, 'verkeerde headerlengte'
    assert int.from_bytes(data[8:10], 'big') == 1, 'geen formaat 1'
    n_sporen = int.from_bytes(data[10:12], 'big')
    assert n_sporen == 2, f'verwacht 2 sporen, kreeg {n_sporen}'
    assert int.from_bytes(data[12:14], 'big') == TPQ, 'verkeerde TPQ'
    # loop de blokken langs
    pos, gezien = 14, 0
    while pos < len(data):
        assert data[pos:pos + 4] == b'MTrk', f'geen MTrk op {pos}'
        lengte = int.from_bytes(data[pos + 4:pos + 8], 'big')
        blok = data[pos + 8:pos + 8 + lengte]
        assert blok[-3:] == bytes([0xFF, 0x2F, 0x00]), 'spoor niet afgesloten'
        # alle delta's moeten oplopend geldig zijn: loop de events na
        i = 0
        while i < len(blok) - 3:
            tik = 0
            while blok[i] & 0x80:
                tik = (tik << 7) | (blok[i] & 0x7F)
                i += 1
            tik = (tik << 7) | blok[i]
            i += 1
            status = blok[i]
            if status == 0xFF:
                meta = blok[i + 1]
                ln = blok[i + 2]
                i += 3 + ln
                if meta == 0x2F:
                    break
            elif status & 0xF0 in (0x80, 0x90, 0xA0, 0xB0, 0xE0):
                i += 3
            elif status & 0xF0 in (0xC0, 0xD0):
                i += 2
            else:
                raise AssertionError(f'onverwachte statusbyte {status:#x}')
        pos += 8 + lengte
        gezien += 1
    assert gezien == n_sporen, f'{gezien} blokken gelezen, header zegt {n_sporen}'
    print('zelftest ok: kop, 2 sporen, delta-tijden en slotbytes kloppen')


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--stems', default='google_drive', help='map met Drums.wav, Bass.wav, Instruments.wav, Vocals.wav')
    ap.add_argument('--uit', default='Spel/audio/midi/akemi.mid')
    ap.add_argument('--riff-uit-bestaand', metavar='MIDI',
                    help='neem een bestaande MIDI en vervang het gitaarspoor door het riff')
    ap.add_argument('--riff', action='store_true', help='gitaar uit de tab in plaats van chroma-akkoorden')
    ap.add_argument('--zelftest', action='store_true')
    a = ap.parse_args()
    if a.zelftest:
        zelftest()
        return
    if a.riff_uit_bestaand:
        herschrijf_met_riff(a.riff_uit_bestaand, a.uit)
        return
    verwacht = {'drums': 'Drums', 'bas': 'Bass', 'instrumenten': 'Instruments', 'zang': 'Vocals'}
    stem_map = {}
    for soort, bestand in verwacht.items():
        for ext in ('.wav', '.WAV'):
            pad = os.path.join(a.stems, bestand + ext)
            if os.path.exists(pad):
                stem_map[soort] = pad
                break
    if not stem_map:
        sys.exit(f'geen stems gevonden in {a.stems}')
    os.makedirs(os.path.dirname(a.uit), exist_ok=True)
    bouw(stem_map, a.uit, riff_mode=a.riff)


if __name__ == '__main__':
    main()
