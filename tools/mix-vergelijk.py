#!/usr/bin/env python3
"""mix-vergelijk.py - meet een of meer audiobestanden op dezelfde maatstaf.

Gebruik:
    pip install av numpy
    python3 tools/mix-vergelijk.py Spel/audio/music/koren-blind.mp3 Spel/audio/music/akemi.mp3
    python3 tools/mix-vergelijk.py --json bestand.mp3

Wat het meet (en waarom dat de "ontwerpvraag" beantwoordt):

  frequentie   octaafbanden (31 Hz t/m 16 kHz) in procenten van de energie, plus het
               spectraal zwaartepunt. Zegt waar de mix zijn gewicht legt: dit is het
               verschil tussen een nummer dat "vol" klinkt en een dat blikkerig klinkt.
  laag         de sterkste frequenties onder 200 Hz met hun toonhoogte. Daar zie je de
               stemming van de gitaren (drop D = D2 op 73,4 Hz, drop C = C2 op 65,4 Hz).
  dynamiek     RMS, piek, crestfactor en de luidheid per sectie.
  stereo       breedte (zij-signaal t.o.v. midden): is het breed of juist mono.
  ritme        tempo uit de onset-autocorrelatie en de aanslagdichtheid per seconde.
  opbouw       de energie-envelope in blokken, zodat je ziet waar de secties zitten.

Er wordt niets geschreven en niets in de game veranderd; dit is meetgereedschap.
"""
import argparse
import json
import sys

import numpy as np

try:
    import av
except ImportError:  # pragma: no cover
    sys.exit("av ontbreekt: pip install av numpy")

SR = 22050
BANDEN = [(20, 63), (63, 125), (125, 250), (250, 500), (500, 1000),
          (1000, 2000), (2000, 4000), (4000, 8000), (8000, 11025)]
NAMEN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def laad(pad, sr=SR):
    """Mono mixdown op `sr` Hz."""
    c = av.open(pad)
    st = c.streams.audio[0]
    res = av.AudioResampler(format='flt', layout='mono', rate=sr)
    uit = []
    for f in c.decode(st):
        f.pts = None
        for g in res.resample(f):
            uit.append(g.to_ndarray().reshape(-1))
    for g in res.resample(None):
        uit.append(g.to_ndarray().reshape(-1))
    return np.concatenate(uit).astype(np.float32)


def laad_stereo(pad, sr=SR):
    """Twee kanalen als (2, n). De resampler levert stereo als één interleaved vlak."""
    c = av.open(pad)
    st = c.streams.audio[0]
    if st.channels < 2:
        mono = laad(pad, sr)
        return np.array([mono, mono])
    res = av.AudioResampler(format='flt', layout='stereo', rate=sr)
    uit = []
    for f in c.decode(st):
        f.pts = None
        for g in res.resample(f):
            uit.append(g.to_ndarray().reshape(-1))
    for g in res.resample(None):
        uit.append(g.to_ndarray().reshape(-1))
    plat = np.concatenate(uit).astype(np.float32)
    if plat.size % 2:                      # oneven: laatste sample weg
        plat = plat[:-1]
    paren = plat.reshape(-1, 2)
    return np.array([paren[:, 0], paren[:, 1]])


def spectraal(x, n=4096, hop=1024):
    w = np.hanning(n).astype(np.float32)
    fr = np.array([x[i:i + n] * w for i in range(0, len(x) - n, hop)])
    return np.abs(np.fft.rfft(fr, axis=1)), np.fft.rfftfreq(n, 1 / SR), hop / SR


def banden(S, f):
    tot = S.sum() + 1e-9
    uit = {}
    for (lo, hi) in BANDEN:
        m = (f >= lo) & (f < hi)
        uit[f'{lo}-{hi}'] = round(float(100 * S[:, m].sum() / tot), 1)
    return uit


def toonhoogtes_laag(x, fmin=30, fmax=200):
    """Welke frequenties domineren in het laag? -> stemming van de gitaren."""
    n = 8192
    w = np.hanning(n).astype(np.float32)
    fr = np.array([x[i:i + n] * w for i in range(0, len(x) - n, 4096)])
    S = np.abs(np.fft.rfft(fr, axis=1))
    f = np.fft.rfftfreq(n, 1 / SR)
    m = (f >= fmin) & (f <= fmax)
    profiel = S[:, m].sum(0)
    ff = f[m]
    # toppen
    toppen = [(ff[i], profiel[i]) for i in range(1, len(ff) - 1)
              if profiel[i] > profiel[i - 1] and profiel[i] >= profiel[i + 1]]
    toppen.sort(key=lambda t: -t[1])
    uit = []
    for hz, sterkte in toppen[:8]:
        midi = int(round(12 * np.log2(hz / 440) + 69))
        uit.append({'hz': round(float(hz), 1), 'noot': f'{NAMEN[midi % 12]}{midi // 12 - 1}',
                    'aandeel': round(float(100 * sterkte / (profiel.sum() + 1e-9)), 1)})
    return uit


def tempo(x):
    S, f, dt = spectraal(x, 1024, 256)
    flux = np.maximum(0, np.diff(np.log1p(S * 10), axis=0)).sum(1)
    flux = flux - flux.mean()
    ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
    fps = 1 / dt
    lo, hi = int(fps * 60 / 200), int(fps * 60 / 55)
    lag = lo + int(np.argmax(ac[lo:hi]))
    bpm = 60 * fps / lag
    return round(float(bpm), 2), flux, dt


def toonsoort(x):
    S, f, _ = spectraal(x, 4096, 2048)
    m = (f >= 55) & (f <= 2000)
    klassen = (np.round(12 * np.log2(f[m] / 440)).astype(int) + 69) % 12
    ch = np.array([S[:, m][:, klassen == j].sum() for j in range(12)])
    ch = ch / (np.linalg.norm(ch) + 1e-9)
    maj = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
    mi = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
    beste = []
    for r in range(12):
        for prof, naam in ((maj, 'maj'), (mi, 'min')):
            p = np.roll(prof, r)
            beste.append((float(ch @ (p / np.linalg.norm(p))), NAMEN[r] + ' ' + naam))
    beste.sort(reverse=True)
    return [{'profiel': n, 'score': round(s, 3)} for s, n in beste[:3]]


def stereo_breedte(pad):
    x = laad_stereo(pad)
    if x.shape[0] < 2:
        return None
    mid = (x[0] + x[1]) / 2
    zij = (x[0] - x[1]) / 2
    return round(float(100 * np.sqrt((zij ** 2).mean()) / (np.sqrt((mid ** 2).mean()) + 1e-9)), 1)


def meet(pad, blok_s=10.0):
    x = laad(pad)
    duur = len(x) / SR
    S, f, dt = spectraal(x)
    rms = float(np.sqrt((x ** 2).mean()))
    piek = float(np.abs(x).max())
    bpm, flux, fdt = tempo(x)
    # opbouw: RMS per blok
    h = int(blok_s * SR)
    blokken = [round(float(20 * np.log10(np.sqrt((x[i:i + h] ** 2).mean()) + 1e-9)), 1)
               for i in range(0, len(x) - h, h)]
    # aanslagen per seconde
    drempel = np.percentile(flux, 92)
    aanslagen = float((flux > drempel).sum() * fdt / duur)
    return {
        'bestand': pad,
        'duur_s': round(duur, 1),
        'rms_dbfs': round(20 * np.log10(rms + 1e-9), 1),
        'piek_dbfs': round(20 * np.log10(piek + 1e-9), 1),
        'crest_db': round(20 * np.log10(piek / (rms + 1e-9)), 1),
        'centroid_hz': int(np.median((S * f).sum(1) / (S.sum(1) + 1e-9))),
        'banden_pct': banden(S, f),
        'toonhoogtes_laag': toonhoogtes_laag(x),
        'tempo_bpm': bpm,
        'toonsoort': toonsoort(x),
        'aanslagen_per_s': round(aanslagen, 2),
        'stereo_breedte_pct': stereo_breedte(pad),
        'rms_per_10s': blokken,
    }


def print_rapport(r):
    print(f"\n=== {r['bestand']}")
    print(f"duur {r['duur_s']}s · RMS {r['rms_dbfs']} dBFS · piek {r['piek_dbfs']} dBFS · "
          f"crest {r['crest_db']} dB · centroid {r['centroid_hz']} Hz")
    print(f"tempo {r['tempo_bpm']} bpm · aanslagen {r['aanslagen_per_s']}/s · "
          f"stereo-breedte {r['stereo_breedte_pct']}%")
    print('toonsoort: ' + ', '.join(f"{t['profiel']} ({t['score']})" for t in r['toonsoort']))
    print('banden: ' + '  '.join(f"{k} Hz {v}%" for k, v in r['banden_pct'].items()))
    print('laagste tonen: ' + ', '.join(f"{t['noot']} {t['hz']}Hz ({t['aandeel']}%)"
                                        for t in r['toonhoogtes_laag']))
    print('RMS per 10 s: ' + ' '.join(f'{b:.0f}' for b in r['rms_per_10s']))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('bestanden', nargs='+')
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args()
    uit = [meet(p) for p in a.bestanden]
    if a.json:
        print(json.dumps(uit, indent=1, ensure_ascii=False))
    else:
        for r in uit:
            print_rapport(r)


if __name__ == '__main__':
    main()
