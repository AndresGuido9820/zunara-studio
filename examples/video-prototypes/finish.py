"""Mux and verify the locally rendered Zunara example exports."""

import argparse
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent


def validate_export(info: dict, seconds: int) -> None:
    streams = info["streams"]
    if [stream["codec_type"] for stream in streams] != ["video", "audio"]:
        raise ValueError("Expected exactly one video track and one audio track")
    video, audio = streams
    if (video["codec_name"], video["width"], video["height"]) != ("h264", 1080, 1920):
        raise ValueError("Expected vertical 1080 × 1920 H.264")
    if (video["r_frame_rate"], int(video["nb_frames"])) != ("30/1", seconds * 30):
        raise ValueError("Incorrect frame rate or frame count")
    if (audio["codec_name"], audio["channels"], int(audio["sample_rate"])) != ("aac", 2, 48000):
        raise ValueError("Expected stereo 48 kHz AAC")
    if abs(float(info["format"]["duration"]) - seconds) >= 0.04:
        raise ValueError("Unexpected duration")


def mux(ffmpeg: Path, ffprobe: Path, stage: Path, name: str, output: Path, seconds: int) -> None:
    with TemporaryDirectory(dir=output.parent) as temporary:
        pending = Path(temporary) / output.name
        subprocess.run(
            [
                ffmpeg,
                "-v",
                "error",
                "-i",
                stage / f"{name}-picture.mp4",
                "-i",
                stage / f"{name}.wav",
                "-map",
                "0:v:0",
                "-map",
                "1:a:0",
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "192k",
                "-ar",
                "48000",
                "-movflags",
                "+faststart",
                pending,
            ],
            check=True,
        )
        info = json.loads(
            subprocess.check_output(
                [ffprobe, "-v", "error", "-show_streams", "-show_format", "-of", "json", pending]
            )
        )
        validate_export(info, seconds)
        subprocess.run(
            [ffmpeg, "-v", "error", "-xerror", "-i", pending, "-f", "null", "-"], check=True
        )
        pending.replace(output)
        print(f"{output.name}: {seconds} s, {seconds * 30} frames, stereo AAC", flush=True)


def main() -> None:
    editions = json.loads((ROOT / "editions.json").read_text(encoding="utf-8"))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ffmpeg", type=Path, help="absolute path to FFmpeg, next to FFprobe")
    parser.add_argument("edition", choices=tuple(editions))
    args = parser.parse_args()
    ffmpeg = args.ffmpeg.resolve()
    ffprobe = ffmpeg.with_name("ffprobe" + ffmpeg.suffix)
    edition = editions[args.edition]
    output = ROOT / "exports"
    output.mkdir(exist_ok=True)
    for name, filename in edition["outputs"].items():
        mux(ffmpeg, ffprobe, ROOT / args.edition, name, output / filename, edition["seconds"])


if __name__ == "__main__":
    main()
