#!/usr/bin/env python3
"""muziek-scan.py - meet een audiobestand na: tempo, tooncentrum, secties, drumgrid.

Gebruik:
    pip install av numpy          (staat niet in package.json; puur meetgereedschap)
    python3 tools/muziek-scan.py <bestand> [--json]

Waarom dit bestaat: het spel speelt mp3 (Spel/game-audio.js laadt audio/music/*.mp3).
Een MIDI is bronmateriaal, geen spelbestand. Voordat er iets gerenderd wordt wil je
weten wat het nummer doet: hoe snel het is, waar het harmonisch staat, waar de
secties zitten en hoe het drumgrid loopt. Dat meet dit script - het schrijft niets
en het verandert niets in de game.

Wat het WEL betrouwbaar meet:
  - duur, codec, samplerate, kanaal
  - lokaal tempo (autocorrelatie van de onset-envelope, per 20 s)
  - tooncentrum per akkoord-achtig venster en over het geheel (chroma + Krumhansl)
  - secties op basis van een gladde RMS-envelope
  - drumgrid op 1/8: kick (35-110 Hz), snare (180-400 Hz), hat (7-11 kHz)

Wat het NIET doet: noten transcriberen. Een volle mix heeft geen losse stemmen;
muziek luisteren kan dit script niet. Voor een melodie is een kale opname nodig
(alleen zang, gitaar of fluit), of een MIDI/lead sheet van de componist.
"""
import json
import sys

import numpy as np

try:
    import av
except ImportError:  # pragma: no cover - alleen voor de leesbaarheid van de fout
    sys.exit("av ontbreekt: pip install av numpy")

SR = 22050
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def load(path, sr=SR):
    """Decodeer naar mono float32 op `sr` Hz. Werkt voor m4a/aac, mp3, wav, flac."""
    container = av.open(path)
    stream = container.streams.audio[0]
    resampler = av.AudioResampler(format='flt', layout='mono', rate=sr)
    chunks = []
    for frame in container.decode(stream):
        frame.pts = None
        for out in resampler.resample(frame):
            chunks.append(out.to_ndarray().reshape(-1))
    for out in resampler.resample(None):
        chunks.append(out.to_ndarray().reshape(-1))
    return np.concatenate(chunks).astype(np.float32)


def info(path):
    container = av.open(path)
    stream = container.streams.audio[0]
    return {
        'codec': stream.codec_context.name,
        'rate': stream.rate,
        'kanalen': stream.channels,
        'duur_s': round(float(container.duration) / 1e6, 2) if container.duration else None,
        'tags': dict(container.metadata or {}),
    }


def frames(x, n, hop):
    """Windowed magnitude spectra + bijbehorende frequenties."""
    window = np.hanning(n).astype(np.float32)
    blocked = np.array([x[i:i + n] * window for i in range(0, max(1, len(x) - n), hop)])
    return np.abs(np.fft.rfft(blocked, axis=1)), np.fft.rfftfreq(n, 1 / SR)


def onset_envelope(x):
    spec, _ = frames(x, 1024, 256)
    flux = np.maximum(0, np.diff(np.log1p(spec * 10), axis=0)).sum(1)
    return flux - flux.mean(), SR / 256.0


def tempo_lokaal(x, venster=20.0, stap=20.0):
    """Tempo per venster. Onset-autocorrelatie, gezocht tussen 60 en 200 bpm."""
    flux, fps = onset_envelope(x)
    duur = len(x) / SR
    out = []
    t = 0.0
    while t + venster <= duur + 1e-6:
        seg = flux[int(t * fps):int((t + venster) * fps)].copy()
        seg -= seg.mean()
        ac = np.correlate(seg, seg, 'full')[len(seg) - 1:]
        lo, hi = int(fps * 60 / 200), int(fps * 60 / 60)
        hi = min(hi, len(ac) - 1)
        lag = lo + int(np.argmax(ac[lo:hi]))
        out.append({'van_s': round(t, 1), 'tot_s': round(t + venster, 1),
                    'bpm': round(60 * fps / lag, 1)})
        t += stap
    return out


def chroma_van(x, t0=None, t1=None):
    spec, freq = frames(x, 4096, 2048)
    hop_t = 2048 / SR
    a = 0 if t0 is None else max(0, int(t0 / hop_t))
    b = spec.shape[0] if t1 is None else min(spec.shape[0], max(a + 1, int(t1 / hop_t)))
    keep = (freq >= 55) & (freq <= 2000)
    band = spec[a:b][:, keep]
    ff = freq[keep]
    klassen = (np.round(12 * np.log2(ff / 440.0)).astype(int) + 69) % 12
    chroma = np.array([band[:, klassen == j].sum() for j in range(12)], dtype=float)
    return chroma / (np.linalg.norm(chroma) + 1e-9)


def toonsoort(x, t0=None, t1=None):
    chroma = chroma_van(x, t0, t1)
    scores = []
    for rot in range(12):
        for profiel, naam in ((MAJ, 'maj'), (MIN, 'min')):
            p = np.roll(profiel, rot)
            p = p / np.linalg.norm(p)
            scores.append((float(chroma @ p), NAMES[rot] + ' ' + naam))
    scores.sort(reverse=True)
    return scores[0], scores[1]


def secties(x, drempel=2.0, min_lengte=2.0):
    hop = SR // 4
    rms = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    db = np.convolve(20 * np.log10(rms + 1e-9), np.ones(3) / 3, 'same')
    luid = db > np.median(db) + drempel
    uit = []
    huidig, start = bool(luid[0]), 0
    for i, v in enumerate(luid):
        if bool(v) != huidig:
            if (i - start) * 0.25 >= min_lengte:
                uit.append({'van_s': round(start * 0.25, 1), 'tot_s': round(i * 0.25, 1),
                            'niveau': 'vol' if huidig else 'rustig'})
            huidig, start = bool(v), i
    uit.append({'van_s': round(start * 0.25, 1), 'tot_s': round(len(luid) * 0.25, 1),
                'niveau': 'vol' if huidig else 'rustig'})
    return uit, db


def drumgrid(x, bpm=None, vanaf_s=0.0, maten=6, drempel=1.5):
    """Lees per 1/8 noot of kick/snare/hat klinkt. Adaptieve drempel per band."""
    spec, freq = frames(x, 1024, 256)
    hop_t = 256 / SR

    def band(lo, hi):
        m = (freq >= lo) & (freq < hi)
        return spec[:, m].sum(1)

    def adaptief(c, w=64, k=2.0):
        med = np.array([np.median(c[max(0, i - w):i + w]) for i in range(len(c))])
        mad = np.array([np.median(np.abs(c[max(0, i - w):i + w] - med[i])) for i in range(len(c))])
        return (c - med) / (mad + 1e-9) / k

    kick, snare, hat = adaptief(band(35, 110)), adaptief(band(180, 400)), adaptief(band(7000, 11000))
    if bpm is None:
        bpm = tempo_lokaal(x)[0]['bpm']
    beat = 60.0 / bpm
    maten_uit = []
    for maat in range(maten):
        rij = []
        for achtste in range(8):
            i = int((vanaf_s + maat * 4 * beat + achtste * beat / 2) / hop_t)
            hits = []
            if kick[i] > drempel:
                hits.append('K')
            if snare[i] > drempel:
                hits.append('S')
            if hat[i] > drempel:
                hits.append('h')
            rij.append(hits)
        maten_uit.append(rij)
    return {
        'bpm': bpm,
        'vanaf_s': vanaf_s,
        'maten': maten_uit,
        'dichtheid': {'kick': round(float((kick > drempel).mean()), 3),
                      'snare': round(float((snare > drempel).mean()), 3),
                      'hat': round(float((hat > drempel).mean()), 3)},
    }


def rapport(path, van_s=82.0):
    x = load(path)
    secs, db = secties(x)
    temp = tempo_lokaal(x)
    # mediaan is robuuster dan het maximum: één venster met een octaaffout mag niet winnen
    beste = {'bpm': float(np.median([d['bpm'] for d in temp]))}
    return {
        'bestand': path,
        'info': info(path),
        'duur_s': round(len(x) / SR, 2),
        'db_mediaan': round(float(np.median(db)), 1),
        'tempo_per_venster': temp,
        'tempo_waarschijnlijk': beste['bpm'],
        'toonsoort': toonsoort(x),
        'secties': secs,
        'drums': drumgrid(x, bpm=beste['bpm'], vanaf_s=van_s),
    }


def print_rapport(r):
    print(f"bestand        {r['bestand']}")
    print(f"codec          {r['info']['codec']} {r['info']['rate']} Hz, "
          f"{r['info']['kanalen']} kanalen, {r['duur_s']} s")
    if r['info']['tags']:
        print(f"tags           {r['info']['tags']}")
    print(f"tempo          {r['tempo_waarschijnlijk']} bpm (per venster: "
          + ', '.join(f"{d['van_s']:.0f}s={d['bpm']}" for d in r['tempo_per_venster']) + ')')
    (score, naam), tweede = r['toonsoort']
    print(f"toonsoort      {naam} ({score:.3f}; tweede {tweede[1]} {tweede[0]:.3f})")
    print('secties        ' + ' · '.join(f"{s['van_s']:.0f}-{s['tot_s']:.0f}s {s['niveau']}"
                                        for s in r['secties']))
    d = r['drums']
    print(f"drumgrid       vanaf {d['vanaf_s']:.0f}s, 1/8-resolutie "
          f"(dichtheid K{d['dichtheid']['kick']} S{d['dichtheid']['snare']} h{d['dichtheid']['hat']})")
    for i, maat in enumerate(d['maten'], 1):
        cellen = '|'.join(('../..' if not h else ','.join(h)).center(6) for h in maat)
        print(f'  maat {i}       {cellen}')


def main(argv):
    args = [a for a in argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    r = rapport(args[0])
    if '--json' in argv:
        print(json.dumps(r, indent=1, ensure_ascii=False))
    else:
        print_rapport(r)


if __name__ == '__main__':
    main(sys.argv)
