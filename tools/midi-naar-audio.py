#!/usr/bin/env python3
"""midi-naar-audio.py - maakt van een .mid een renderbare mp3 zonder externe synth.

Gebruik:
    pip install av numpy
    python3 tools/midi-naar-audio.py --midi Spel/audio/midi/akemi.mid --uit Spel/audio/music/akemi.mp3
    python3 tools/midi-naar-audio.py --zelftest

Waarom dit bestaat: het spel speelt mp3 (`Spel/game-audio.js` laadt `audio/music/*.mp3`).
Een MIDI is bronmateriaal; zonder render komt er geen klank uit. Hier zit een kleine
synth in: kick/snare/hat, bas, distortion-gitaar en - voor de zang - een formantsynth.

Die formantsynth is het punt: de zang in het Mais-nummer is een *niet-talige synthstem*,
dus geen woorden maar klinkers. Dat maak je met een bron (zaagtand + ruis) door een
filterbank van formanten (F1 730 / F2 1090 / F3 2440 Hz, de klinker "a"). Zo klinkt de
zanglijn als dezelfde stem, niet als een zangeres en niet als een piep.

Uitvoer: 44,1 kHz, genormaliseerd op -1 dBFS, mp3 128 kbit/s mono.
"""
import argparse
import importlib.util
import os
import sys
import wave

import numpy as np

SR = 44100
HIER = os.path.dirname(os.path.abspath(__file__))

# klinkerformanten (F in Hz, bandbreedte in Hz) - "a" uit "ma"
FORMANTEN = [(730, 70, 1.0), (1090, 90, 0.6), (2440, 120, 0.28)]


def _lees_module():
    pad = os.path.join(HIER, 'stem-naar-midi.py')
    spec = importlib.util.spec_from_file_location('snm', pad)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


# ---------------------------------------------------------------- bronnen

def zaagtand(freqs, n, sr=SR):
    """Som van zaagtanden; freqs is een array per sample (voor vibrato/glissando)."""
    fase = 2 * np.pi * np.cumsum(freqs) / sr
    uit = np.zeros(n)
    for k in range(1, 12):
        uit += np.sin(k * fase) / k
    return uit


def formant_filter(sig, sr=SR):
    """Filter via de frequentierespons van de formanten: snel en zonder lus in Python."""
    n = len(sig)
    N = 1
    while N < 2 * n:
        N *= 2
    S = np.fft.rfft(sig, N)
    f = np.fft.rfftfreq(N, 1 / sr)
    H = np.zeros_like(f)
    for fc, bw, amp in FORMANTEN:
        H += amp / (1 + ((f - fc) / bw) ** 2)
    H = H / (H.max() + 1e-9)
    H = H * 0.9 + 0.08                    # altijd wat bron doorklinken
    return np.fft.irfft(S * H, N)[:n]


def enkel(n, aa, dd, ss, rr, sr=SR):
    """Eenvoudige ADSR-envelope van n samples."""
    a = max(1, int(aa * sr))
    d = max(1, int(dd * sr))
    r = max(1, int(rr * sr))
    s = max(0, n - a - d - r)
    env = np.concatenate([
        np.linspace(0, 1, a),
        np.linspace(1, ss, d),
        np.full(s, ss),
        np.linspace(ss, 0, r),
    ])
    if len(env) < n:
        env = np.pad(env, (0, n - len(env)))
    return env[:n]


def laagdoorlaat(sig, fc, sr=SR, orde=2):
    n = len(sig)
    N = 1
    while N < 2 * n:
        N *= 2
    S = np.fft.rfft(sig, N)
    f = np.fft.rfftfreq(N, 1 / sr)
    H = 1 / np.sqrt(1 + (f / fc) ** (2 * orde))
    return np.fft.irfft(S * H, N)[:n]


def hoogdoorlaat(sig, fc, sr=SR, orde=2):
    n = len(sig)
    N = 1
    while N < 2 * n:
        N *= 2
    S = np.fft.rfft(sig, N)
    f = np.fft.rfftfreq(N, 1 / sr)
    H = 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-6)) ** (2 * orde))
    return np.fft.irfft(S * H, N)[:n]


# ---------------------------------------------------------------- instrumenten

def kick(n):
    t = np.arange(n) / SR
    f = 55 + 90 * np.exp(-t * 42)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return sig * np.exp(-t * 9)


def snare(n, rng):
    t = np.arange(n) / SR
    ruis = hoogdoorlaat(rng.standard_normal(n), 900) * np.exp(-t * 22)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return 0.8 * ruis / (np.abs(ruis).max() + 1e-9) + 0.5 * body


def hat(n, rng):
    t = np.arange(n) / SR
    ruis = hoogdoorlaat(rng.standard_normal(n), 7000, orde=3)
    return ruis / (np.abs(ruis).max() + 1e-9) * np.exp(-t * 90)


def bas(noot, duur, sr=SR):
    n = max(1, int(duur * sr))
    f = 440 * 2 ** ((noot - 69) / 12)
    t = np.arange(n) / sr
    freqs = np.full(n, f)
    sig = zaagtand(freqs, n, sr) + 1.1 * np.sin(2 * np.pi * np.cumsum(freqs) / sr)
    sig = laagdoorlaat(sig, max(220, f * 8), sr)
    return sig * enkel(n, 0.004, 0.09, 0.75, 0.06, sr)


def riff(noot, duur, sr=SR):
    """Palm-muted drop-D gitaar: kort, veel drive, met een octaaf eronder voor gewicht.
    Dit is de klank die het Mais-nummer ook heeft: laag zwaar, mid ingehouden."""
    n = max(1, int(duur * sr))
    f = 440 * 2 ** ((noot - 69) / 12)
    sig = np.zeros(n)
    for det in (-0.06, 0.05, 0.11):
        sig += zaagtand(np.full(n, f * 2 ** (det / 12)), n, sr)
    sub = zaagtand(np.full(n, f / 2), n, sr) * 0.55
    sig = laagdoorlaat(sig + sub, 3200, sr)
    sig = np.tanh(sig * 3.2)                      # stevige distortion
    sig = laagdoorlaat(sig, 5200, sr)
    # palm-mute: snel uitdoven, korte klik in de attack
    t = np.arange(n) / sr
    env = np.exp(-t * 26) * (1 - np.exp(-t * 700))
    return sig * env


def gitaar(noot, duur, sr=SR):
    n = max(1, int(duur * sr))
    f = 440 * 2 ** ((noot - 69) / 12)
    t = np.arange(n) / sr
    sig = np.zeros(n)
    for det in (-0.08, 0.0, 0.09):
        sig += zaagtand(np.full(n, f * 2 ** (det / 12)), n, sr)
    sig = laagdoorlaat(sig, 4200, sr)
    sig = np.tanh(sig * 1.6)
    return sig * enkel(n, 0.008, 0.12, 0.6, 0.08, sr)


def zang(noot, duur, vorige=None, sr=SR, rng=None):
    """De niet-talige synthstem: zaagtand + ruis door de formantbank."""
    n = max(1, int(duur * sr))
    rng = rng or np.random.default_rng(7)
    f = 440 * 2 ** ((noot - 69) / 12)
    t = np.arange(n) / sr
    vibrato = 1 + 0.007 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.18)
    glij = np.ones(n)
    if vorige is not None:
        start = 440 * 2 ** ((vorige - 69) / 12)
        glij = (start / f) ** np.exp(-t / 0.045)
    freqs = f * vibrato * glij
    bron = zaagtand(freqs, n, sr) + 0.12 * rng.standard_normal(n)
    stem = formant_filter(bron, sr)
    env = enkel(n, 0.02, 0.05, 0.85, 0.09, sr)
    return stem * env


# ---------------------------------------------------------------- mixen

def stereobreedte(mono, sr=SR, breedte=0.055):
    """Bijna mono, maar niet helemaal: de Mais-track meet 5,4% zij-signaal.
    Een korte Haas-vertraging (11 ms) op het rechterkanaal geeft precies dat gevoel."""
    vertraging = int(0.011 * sr)
    links = mono.copy()
    rechts = np.concatenate([np.zeros(vertraging, dtype=mono.dtype), mono[:-vertraging]])
    rechts *= 1.04
    # zij aandeel terugrekenen naar de gevraagde breedte
    mid = (links + rechts) / 2
    zij = (links - rechts) / 2
    huidig = np.sqrt((zij ** 2).mean()) / (np.sqrt((mid ** 2).mean()) + 1e-9)
    if huidig > 1e-9:
        zij *= breedte / huidig
    links = mid + zij
    rechts = mid - zij
    return np.clip(links, -1, 1), np.clip(rechts, -1, 1)


def eq_tilt(x, sr=SR, laag_db=4.5, laag_hz=70, mid_omlaag_db=-2.0, mid_hz=180, hoog_db=-1.5, hoog_hz=7000):
    """Laag erbij, laag-mid eraf: dat is het verschil tussen Mais en mijn eerste mix."""
    n = len(x)
    N = 1
    while N < 2 * n:
        N *= 2
    S = np.fft.rfft(x, N)
    f = np.fft.rfftfreq(N, 1 / sr)
    laag = 1 / (1 + (f / laag_hz) ** 4)
    mid = 1 / (1 + ((f - mid_hz) / (mid_hz * 0.8)) ** 4)
    versterking = np.ones_like(f)
    versterking += (10 ** (laag_db / 20) - 1) * laag
    versterking += (10 ** (mid_omlaag_db / 20) - 1) * mid
    hoog = 1 / (1 + (hoog_hz / np.maximum(f, 1e-6)) ** 4)
    versterking += (10 ** (hoog_db / 20) - 1) * hoog
    return np.fft.irfft(S * versterking, N)[:n]


def vorm_van(pad, lengte, sr=SR, blok=0.5):
    """RMS-envelope van een referentieopname, gladgemaakt - als gain-automatisering."""
    x = _lees_module().laad(pad, sr)
    h = max(1, int(blok * sr))
    rms = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)])
    db = 20 * np.log10(rms + 1e-9)
    db = np.convolve(db, np.ones(9) / 9, 'same')
    # naar een gain tussen 0,30 (stil) en 1,0 (vol), zodat het niveau blijft kloppen
    onder, boven = np.percentile(db, 10), np.percentile(db, 95)
    genormeerd = np.clip((db - onder) / max(boven - onder, 1e-6), 0, 1)
    gain = 0.30 + 0.70 * genormeerd ** 0.8
    tellen = np.arange(len(gain))
    nieuw = np.linspace(0, len(gain) - 1, lengte)
    return np.clip(np.interp(nieuw, tellen, gain), 0.02, 1.4)


def master(x, doel_crest=15.0, sr=SR):
    """Zachte limiter: haalt de crest naar het niveau van de referentie (Mais 15,2 dB)."""
    piek = np.abs(x).max()
    if piek <= 0:
        return x
    x = x / piek
    for _ in range(24):
        crest = 20 * np.log10(np.abs(x).max() / (np.sqrt((x ** 2).mean()) + 1e-12))
        if crest <= doel_crest + 0.3:
            break
        aandrijving = 1.15 + 0.05 * (crest - doel_crest) * 4
        x = np.tanh(x * aandrijving) / np.tanh(aandrijving)
        x = x / (np.abs(x).max() + 1e-12)
    return x


def render(midi_pad, uit_pad, sr=SR, mp3=True, vorm_pad=None, stereo=True):
    snm = _lees_module()
    gegevens = snm.lees_midi(midi_pad)
    tpq = gegevens['tpq']
    bpm = next((s['bpm'] for s in gegevens['sporen'] if s['bpm']), 107.56)
    tik_s = 60.0 / bpm / tpq
    alles = [n for s in gegevens['sporen'] for n in s['noten']]
    if not alles:
        raise SystemExit('geen noten in het bestand')
    duur = max(n[1] for n in alles) * tik_s + 1.0
    buffer = np.zeros(int(duur * sr) + sr)
    spoor_map = {s['naam']: s for s in gegevens['sporen']}
    rng = np.random.default_rng(1234)

    niveaus = {'drums': 0.95, 'bas': 0.88, 'akkoord': 0.26, 'riff': 0.52, 'zang': 0.38}

    for naam, spoor in spoor_map.items():
        if not spoor['noten']:
            continue
        vorige_zang = None
        noten = sorted(spoor['noten'])
        for start, eind, noot, kanaal in noten:
            t0 = start * tik_s
            lengte = max(0.02, (eind - start) * tik_s)
            if naam == 'drums':
                if noot == 36:
                    sig = kick(int(0.22 * sr))
                elif noot == 38:
                    sig = snare(int(0.18 * sr), rng)
                else:
                    sig = 1.5 * hat(int(0.06 * sr), rng)
            elif naam == 'bas':
                sig = bas(noot, lengte + 0.03, sr)
            elif naam == 'riff':
                sig = riff(noot, max(0.09, lengte + 0.05), sr)
            elif naam == 'akkoord':
                sig = gitaar(noot, lengte + 0.02, sr)
            elif naam == 'zang':
                sig = zang(noot, lengte + 0.03, vorige_zang, sr, rng)
                vorige_zang = noot
            else:
                continue
            i = int(t0 * sr)
            j = min(len(buffer), i + len(sig))
            if j > i:
                buffer[i:j] += niveaus.get(naam, 0.3) * sig[:j - i]

    buffer = eq_tilt(buffer, sr)
    if vorm_pad:
        g = vorm_van(vorm_pad, len(buffer), sr)
        buffer = buffer * g
    buffer = master(buffer)
    piek = np.abs(buffer).max()
    if piek > 0:
        buffer = buffer / piek * 0.95
    buffer = np.tanh(buffer * 1.15)             # zachte begrenzing, geen clipping
    top = np.abs(buffer).max()
    if top > 0:
        buffer = buffer / top * 0.95
    if stereo:
        links, rechts = stereobreedte(buffer, sr)
        data16 = np.stack([(np.clip(links, -1, 1) * 32767).astype(np.int16),
                           (np.clip(rechts, -1, 1) * 32767).astype(np.int16)], axis=1)
        if mp3:
            _schrijf_mp3(data16, uit_pad, sr, stereo=True)
        else:
            _schrijf_wav_stereo(data16, uit_pad, sr)
        return {'bpm': bpm, 'duur_s': round(len(data16) / sr, 1), 'noten': len(alles),
                'piek': round(float(np.abs(buffer).max()), 3), 'uit': uit_pad,
                'bytes': os.path.getsize(uit_pad), 'stereo': True}
    data16 = (np.clip(buffer, -1, 1) * 32767).astype(np.int16)

    if mp3:
        _schrijf_mp3(data16, uit_pad, sr)
    else:
        with wave.open(uit_pad, 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes(data16.tobytes())
    return {'bpm': bpm, 'duur_s': round(len(data16) / sr, 1), 'noten': len(alles),
            'piek': round(float(piek), 3), 'uit': uit_pad,
            'bytes': os.path.getsize(uit_pad)}


def _schrijf_wav_stereo(data16, pad, sr):
    with wave.open(pad, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(data16.tobytes())


def _schrijf_mp3(data16, pad, sr, stereo=False):
    import av
    container = av.open(pad, 'w', format='mp3')
    stream = container.add_stream('libmp3lame', rate=sr)
    stream.bit_rate = 192000 if stereo else 128000
    stream.layout = 'stereo' if stereo else 'mono'
    frame_len = 1152
    for i in range(0, len(data16), frame_len):
        blok = data16[i:i + frame_len]
        if stereo:
            if len(blok) < frame_len:
                blok = np.pad(blok, ((0, frame_len - len(blok)), (0, 0)))
            frame = av.AudioFrame.from_ndarray(blok.reshape(1, -1), format='s16', layout='stereo')
        else:
            if len(blok) < frame_len:
                blok = np.pad(blok, (0, frame_len - len(blok)))
            frame = av.AudioFrame.from_ndarray(blok.reshape(1, -1), format='s16', layout='mono')
        frame.sample_rate = sr
        for pakket in stream.encode(frame):
            container.mux(pakket)
    for pakket in stream.encode(None):
        container.mux(pakket)
    container.close()


def zelftest():
    """Kleine MIDI renderen en de uitkomst nameten: duur, niveau, geen stilte."""
    import tempfile
    snm = _lees_module()
    sporen = [
        ('drums', 9, None, [(0, 30, 36, 100), (480, 30, 38, 90)]),
        ('bas', 1, 34, [(0, 480 // 2, 40, 90)]),
        ('zang', 3, 85, [(0, 480, 69, 96)]),
    ]
    with tempfile.TemporaryDirectory() as d:
        mid = os.path.join(d, 'proef.mid')
        uit = os.path.join(d, 'proef.wav')
        snm.schrijf_midi(mid, sporen, 120.0)
        info = render(mid, uit, mp3=False)
        with wave.open(uit, 'rb') as w:
            data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16) / 32768
    assert info['duur_s'] > 0.4, f"te kort: {info['duur_s']}"
    assert np.abs(data).max() > 0.05, 'render is (bijna) stil'
    assert np.abs(data).max() <= 1.0, 'clipping'
    # de zanglijn moet in de formantbanden zitten, niet alleen in de hoogste harmonischen
    spec = np.abs(np.fft.rfft(data))
    f = np.fft.rfftfreq(len(data), 1 / SR)
    laag = spec[(f > 600) & (f < 1300)].sum()
    hoog = spec[(f > 3000) & (f < 6000)].sum()
    assert laag > hoog, f'formanten niet dominant (laag {laag:.3g} vs hoog {hoog:.3g})'
    print(f"zelftest ok: {info['duur_s']}s, piek {np.abs(data).max():.2f}, "
          f"formantband {laag/hoog:.1f}x sterker dan 3-6 kHz")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--midi', default='Spel/audio/midi/akemi.mid')
    ap.add_argument('--uit', default='Spel/audio/music/akemi.mp3')
    ap.add_argument('--wav', action='store_true', help='schrijf wav in plaats van mp3')
    ap.add_argument('--vorm', help='volg de dynamiek (RMS-envelope) van dit bestand')
    ap.add_argument('--mono', action='store_true', help='geen stereobreedte toevoegen')
    ap.add_argument('--zelftest', action='store_true')
    a = ap.parse_args()
    if a.zelftest:
        zelftest()
        return
    os.makedirs(os.path.dirname(a.uit), exist_ok=True)
    info = render(a.midi, a.uit, mp3=not a.wav, vorm_pad=a.vorm, stereo=not a.mono)
    print(f"gerenderd {info['uit']}  {info['duur_s']}s  {info['noten']} noten  "
          f"{info['bytes']/1e6:.1f} MB  (tempo {info['bpm']} bpm)")


if __name__ == '__main__':
    main()
