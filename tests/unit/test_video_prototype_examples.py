import json
import runpy
from pathlib import Path

import pytest

EXAMPLE = Path(__file__).resolve().parents[2] / "examples/video-prototypes"


def test_prototype_editions_cover_all_voice_tracks():
    editions = json.loads((EXAMPLE / "editions.json").read_text(encoding="utf-8"))
    paths = []
    for stage, edition in editions.items():
        folder = EXAMPLE / stage
        beats = json.loads((folder / "beats.json").read_text(encoding="utf-8"))
        assert beats.keys() == edition["outputs"].keys()
        assert (folder / "stage.html").is_file()
        for lines in beats.values():
            times = [time for time, _ in lines]
            assert times == sorted(set(times))
            assert 0 <= times[0] < times[-1] < edition["seconds"]
        paths.extend(edition["outputs"].values())
    assert paths and len(paths) == len(set(paths))


def test_export_validation_rejects_mismatched_duration_and_channels():
    validate = runpy.run_path(str(EXAMPLE / "finish.py"))["validate_export"]
    metadata = {
        "streams": [
            {
                "codec_type": "video",
                "codec_name": "h264",
                "width": 1080,
                "height": 1920,
                "r_frame_rate": "30/1",
                "nb_frames": "900",
            },
            {"codec_type": "audio", "codec_name": "aac", "channels": 2, "sample_rate": "48000"},
        ],
        "format": {"duration": "30.0"},
    }
    validate(metadata, 30)
    with pytest.raises(ValueError, match="frame count"):
        validate(metadata, 20)
    metadata["streams"][1]["channels"] = 1
    with pytest.raises(ValueError, match="stereo"):
        validate(metadata, 30)
