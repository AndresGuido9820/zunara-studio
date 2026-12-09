import json
import os
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
RATE = 24000
LENGTH = 16
MUSIC = {
    "eco": ([45, 48, 52, 55], [3.75, 7.02, 7.44, 11.1, 14.45], 1120),
    "gravedad": ([39, 46, 51, 53], [3.7, 5.8, 8.0, 10.88, 12.1], 150),
    "manta": ([48, 55, 59, 62], [2.65, 4.55, 6.4, 10.95, 13.4], 480),
    "faro": ([50, 54, 57, 61], [1.2, 3.26, 5.1, 7.01, 9.0, 11.45, 13.7, 16.35, 18.45], 400),
    "senal": (
        [35, 42, 47, 54],
        [1.48, 4.18, 7.9, 8.55, 9.57, 10.58, 11.61, 12.69, 15.62, 18.02],
        181,
    ),
    "senal_ilustrada": (
        [34, 41, 46, 53],
        [
            1.35,
            3.8,
            5.05,
            6.42,
            7.72,
            9.02,
            10.28,
            11.92,
            14.45,
            16.12,
            17.35,
            19.1,
            22.4,
            25.38,
            27.65,
        ],
        218,
    ),
}


def music_track(name, t):
    notes, accents, effect = MUSIC[name]
    end = t[-1]
    voices = np.zeros((len(t), 2))
    for i, note in enumerate(notes):
        hz = 440 * 2 ** ((note - 69) / 12)
        swell = 0.6 + 0.4 * np.sin(2 * np.pi * (0.095 + 0.013 * i) * t + i)
        for side, detune in enumerate((0.997, 1.003)):
            voices[:, side] += (
                0.018
                * swell
                * (np.sin(2 * np.pi * hz * detune * t) + 0.2 * np.sin(4 * np.pi * hz * t))
            )
    for i, at in enumerate(np.arange(0.42, end - 1, 0.58 if name != "manta" else 0.71)):
        age = np.maximum(0, t - at)
        hz = 440 * 2 ** ((notes[(i * 3) % 4] + 12 + (12 if i % 5 == 4 else 0) - 69) / 12)
        bell = (
            (1 - np.exp(-age * 56))
            * np.exp(-age * 4.9)
            * (0.7 * np.sin(2 * np.pi * hz * age) + 0.3 * np.sin(4.02 * np.pi * hz * age))
        )
        voices += bell[:, None] * np.array([0.059, 0.034] if i % 2 else [0.034, 0.059])
    for i, at in enumerate(accents):
        age = np.maximum(0, t - at)
        tone = np.sin(
            2 * np.pi * (effect * age * 0.46 + effect * 0.54 * (1 - np.exp(-age * 6)) / 6)
        )
        hit = (1 - np.exp(-age * 92)) * np.exp(-age * (5 if name == "eco" else 3))
        voices += (tone * hit)[:, None] * np.array([0.040, 0.068] if i % 2 else [0.068, 0.040])
    if name == "faro":
        grain = np.random.default_rng(162).uniform(-1, 1, len(t))
        paper = np.convolve(grain, np.array([-0.24, 0.55, 0.48, -0.29]), mode="same")
        for i, at in enumerate([0.59, 2.64, 3.37, 4.02, 4.75, 6.16, 7.43, 8.58]):
            age = np.maximum(0, t - at)
            rustle = (1 - np.exp(-age * 22)) * np.exp(-age * (5 + i % 3))
            voices += (paper * rustle)[:, None] * np.array(
                [0.065, 0.040] if i % 2 == 0 else [0.040, 0.064]
            )
    if name in ("senal", "senal_ilustrada"):
        for at, hz in [
            (6.85, 310),
            (8.55, 155),
            (9.57, 259),
            (10.58, 368),
            (11.61, 477),
            (15.62, 660),
            (16.21, 956),
        ]:
            age = np.maximum(0, t - at)
            drift = np.sin(2 * np.pi * (hz * age + 210 * (1 - np.exp(-1.8 * age))))
            impact = (1 - np.exp(-age * 50)) * np.exp(-age * 3.45)
            echo_age = np.maximum(0, age - 0.075)
            echo = np.sin(2 * np.pi * (hz * echo_age + 210 * (1 - np.exp(-1.8 * echo_age))))
            echo *= (1 - np.exp(-echo_age * 46)) * np.exp(-echo_age * 3.6)
            voices += np.stack(
                (0.081 * impact * drift + 0.023 * echo, 0.047 * impact * drift + 0.049 * echo),
                axis=1,
            )
    if name == "senal_ilustrada":
        noise = np.random.default_rng(592).normal(0, 0.28, len(t))
        pencil = np.convolve(noise, np.array([-0.35, 0.72, -0.26, -0.11]), mode="same")
        for begin, end in [
            (20.2, 22.3),
            (23.27, 23.94),
            (24.29, 24.96),
            (25.27, 25.94),
            (26.57, 27.89),
            (27.92, 28.6),
        ]:
            envelope = np.minimum(np.clip((t - begin) * 24, 0, 1), np.clip((end - t) * 17, 0, 1))
            scrape = pencil * envelope * (0.55 + 0.45 * np.sin(t * 35) ** 2)
            voices += scrape[:, None] * np.array([0.087, 0.052])
    return voices * np.minimum(1, np.minimum(t * 4, (end - t) * 1.45))[:, None]


def normalize_voice(wave, rate):
    significant = np.flatnonzero(np.abs(wave) > 0.014)
    if not significant.size:
        raise RuntimeError("Narración vacía")
    wave = wave[max(0, significant[0] - rate // 45) : significant[-1] + rate // 12]
    wave *= 0.69 / np.max(np.abs(wave))
    fade = min(160, len(wave) // 2)
    wave[:fade] *= np.linspace(0, 1, fade)
    wave[-fade:] *= np.linspace(1, 0, fade)
    return wave


def main():
    companion = Path(os.getenv("ZUNARA_GENVID", str(Path.home() / "zunara-genvid")))
    os.environ.setdefault("HF_HOME", str(companion / "pocs/avatar-local/tools/models/huggingface"))
    os.environ["HF_HUB_OFFLINE"] = "1"
    import soundfile as sf
    import torch
    from kokoro import KPipeline
    from misaki import espeak

    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Kokoro en {device}", flush=True)
    pipe = KPipeline(lang_code="e", device=device)
    pipe.g2p = espeak.EspeakG2P(language="es-419")
    project = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT
    duration = int(sys.argv[2]) if len(sys.argv) > 2 else LENGTH
    clock = np.arange(RATE * duration) / RATE
    for name, beats in json.loads((project / "beats.json").read_text(encoding="utf-8")).items():
        spoken = np.zeros(len(clock))
        duck = np.ones(len(clock))
        for index, (at, line) in enumerate(beats):
            voice = "em_alex" if name in ("eco", "senal", "senal_ilustrada") else "ef_dora"
            next_start = (beats[index + 1][0] if index + 1 < len(beats) else duration) - 0.16
            for speed in (1.04, 1.17, 1.31, 1.45):
                generated = np.concatenate(
                    [wave.cpu().numpy() for _, _, wave in pipe(line, voice=voice, speed=speed)]
                )
                wave = normalize_voice(generated, RATE)
                if len(wave) / RATE <= next_start - at:
                    break
            else:
                raise RuntimeError(f"La línea no cabe en {name}: {line}")
            first = round(at * RATE)
            last = first + len(wave)
            spoken[first:last] += wave
            engagement = np.minimum(
                np.clip((clock - at + 0.13) / 0.13, 0, 1),
                np.clip((last / RATE + 0.25 - clock) / 0.25, 0, 1),
            )
            duck = np.minimum(duck, 1 - 0.47 * engagement)
            print(name, f"{at:.2f}–{last / RATE:.2f}", line, flush=True)
        mixed = spoken[:, None] + music_track(name, clock) * duck[:, None]
        sf.write(project / f"{name}.wav", mixed, RATE)
    if device == "cuda":
        print(f"Pico VRAM reservada {torch.cuda.max_memory_reserved() / 2**20:.0f} MiB", flush=True)


if __name__ == "__main__":
    main()
