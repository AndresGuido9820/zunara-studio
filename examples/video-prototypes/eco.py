"""Cueva en clave de pixel art. Fotogramas 270×480, vecino más cercano a 1080p."""

import math
import random
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 270, 480
ROOT = Path(__file__).resolve().parent
FONT = "C:/Windows/Fonts/consolab.ttf"
BIG = ImageFont.truetype(FONT, 23)
SMALL = ImageFont.truetype(FONT, 12)
MID = ImageFont.truetype(FONT, 16)
BG = "#070f1c"
PALE = "#d7eee3"
ORANGE = "#ff955e"
GREEN = "#78edcc"


def smooth(a, b, t):
    u = min(1, max(0, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


def label(draw, x, y, text, font, color=PALE, centered=False):
    box = font.getbbox(text)
    mask = Image.new("1", (box[2] + 1, box[3] + 1))
    ImageDraw.Draw(mask).text((0, 0), text, font=font, fill=1)
    if centered:
        x -= box[2] // 2
    draw.bitmap((round(x) + 1, y + 2), mask, fill="#07111c")
    draw.bitmap((round(x), y), mask, fill=color)


def curve(x, floor):
    if floor:
        return (
            355
            + 10 * math.sin(x / 12)
            + 12 * math.cos(x / 33)
            - 110 * smooth(185, 270, x)
            - 28 * abs(math.sin(x * 0.13))
        )
    return 105 + 21 * math.sin(x * 0.082) + 21 * math.cos(x / 33) + 53 * smooth(163, 270, x)


def tiers(floor):
    rng = random.Random(23 if floor else 29)
    points = [(x, round(curve(x, floor) + rng.uniform(-12, 12))) for x in range(-4, W + 8, 8)]
    points[-1] = (W + 7, points[-1][1])
    return points


CEILING = tiers(False)
FLOOR = tiers(True)
PARTICLES = [
    (random.Random(i * 425).random() * W, random.Random(i * 682).random() * H, i % 5)
    for i in range(125)
]


def cave():
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    for y in range(H):
        for x in range(W):
            n = max(0, 1 - math.hypot((x - 172) / 170, (y - 236) / 202))
            draw.point((x, y), (6 + int(n * 10), 12 + int(n * 32), 24 + int(n * 40)))
    for points, edge in [(CEILING, 0), (FLOOR, H)]:
        direction = -1 if edge == 0 else 1
        for offset, color in [(0, "#182637"), (12, "#26374a"), (25, "#192a3d"), (48, "#101c2e")]:
            line = [(x, y + direction * offset) for x, y in points]
            draw.polygon(line + [(W + 7, edge), (-4, edge)], fill=color)
            draw.line(line, fill="#314457" if offset == 12 else "#1a2a3e", width=2)
        rng = random.Random(8 + edge)
        for x, y in points[1:-1]:
            for _ in range(8):
                xx = x + rng.randrange(-6, 8)
                yy = y + direction * rng.randrange(4, 60)
                c = rng.choice(["#34475a", "#243b51", "#0d1829", "#415368", "#182536"])
                draw.line(
                    (xx, yy, xx + rng.randrange(1, 8), yy + direction * rng.randrange(0, 4)),
                    fill=c,
                    width=1,
                )
    return img


CAVE = cave()
ROCK = [
    (208, 340),
    (215, 313),
    (220, 316),
    (224, 270),
    (232, 247),
    (242, 202),
    (251, 224),
    (258, 233),
    (266, 256),
    (274, 254),
    (275, 380),
]


def bat(draw, x, y, t, heading=1):
    flap = math.sin(t * 13.2)

    def poly(points, color, outline=None):
        draw.polygon(
            [(round(x + heading * xx), round(y + yy)) for xx, yy in points],
            fill=color,
            outline=outline,
        )

    for side in (-1, 1):
        lift = round((10 if side < 0 else 17) * flap)
        spread = 32 if side < 0 else 39
        ox = side * spread
        wing = [
            (side * 6, 3),
            (side * 12, -12),
            (ox, -18 + lift),
            (side * (spread - 7), -3 + lift),
            (side * (spread - 5), 8 + lift),
            (side * (spread - 17), 4 + lift),
            (side * (spread - 20), 14 + lift),
            (side * (spread - 27), 10),
            (side * 7, 20),
        ]
        poly(wing, "#724f79", "#211930")
        poly([wing[1], wing[2], wing[6], wing[7]], "#9f7196")
        poly([wing[2], wing[3], wing[4], wing[5]], "#4c3a60")
        draw.line(
            [(round(x + heading * xx), round(y + yy)) for xx, yy in wing[:3]],
            fill="#d099a7",
            width=2,
        )
    poly(
        [
            (-9, 0),
            (-8, -10),
            (-3, -6),
            (4, -7),
            (10, -16),
            (14, -9),
            (14, 0),
            (22, 5),
            (16, 10),
            (6, 11),
            (6, 20),
            (-2, 16),
            (-9, 11),
        ],
        "#c78583",
        "#392744",
    )
    poly([(2, 2), (8, -7), (12, -10), (13, 2), (21, 5), (14, 7)], "#e9a997")
    poly([(-9, 9), (-3, 13), (8, 9), (5, 16), (4, 20), (-2, 16)], "#80577b")
    draw.rectangle(
        (
            min(x + heading * 11, x + heading * 13),
            y,
            max(x + heading * 11, x + heading * 13),
            y + 1,
        ),
        fill="#f5dfa0",
    )


def echo(draw, t, start, x, y, speed, reverse=False):
    age = t - start
    if age < 0 or age > 1.29:
        return
    radius = 8 + round(age * speed)
    color = (
        ("#85f3df" if age < 0.64 else "#2f7f82")
        if reverse
        else ("#ffb873" if age < 0.81 else "#be694d")
    )
    angles = (127, 232) if reverse else (309, 411)
    draw.arc(
        (x - radius, y - radius * 0.71, x + radius, y + radius * 0.71), *angles, fill=color, width=2
    )
    draw.arc(
        (x - radius + 5, y - radius * 0.71 + 3, x + radius - 5, y + radius * 0.71 - 3),
        *angles,
        fill="#256063" if reverse else "#75434a",
        width=1,
    )


def frame(t):
    img = CAVE.copy()
    d = ImageDraw.Draw(img)
    for x, y, kind in PARTICLES:
        x = round((x - 5 * t) % W)
        y = round(y + 2 * math.sin(t + kind + x * 0.14))
        d.point((x, y), fill="#294359" if kind else "#475e6e")
    shade = max(
        smooth(6.65, 7.18, t) * (1 - smooth(8.1, 9, t)),
        smooth(10.35, 10.7, t) * (1 - smooth(11.8, 12.8, t)),
        smooth(12.8, 14.65, t) * 0.65,
    )
    d.polygon(ROCK, fill="#192943", outline="#293a51")
    d.polygon(
        [(208, 340), (224, 270), (242, 202), (248, 251), (236, 298), (243, 347)], fill="#233953"
    )
    d.polygon(
        [(242, 202), (258, 233), (275, 254), (273, 346), (239, 350), (236, 298), (248, 251)],
        fill="#152437",
    )
    if shade > 0.02:
        h = round(64 * shade)
        edge = (45 + h, 91 + h, 105 + h)
        d.line(ROCK[:8], fill=edge, width=3)
        for j in range(16):
            x = round(241 + math.sin(j) * 16 + j * 0.8)
            y = 253 + j * 5
            d.line((x, y, x + 8, y - 5), fill=(27 + h // 2, 53 + h // 2, 64 + h // 2), width=1)
    turn = smooth(12.47, 15.65, t)
    x = round(84 + 17 * math.sin(0.45 * t) - 31 * turn)
    y = round(253 + 7 * math.sin(t * 2.05) - 88 * turn)
    for at in (4.3, 4.57, 5.78, 6.03, 9.24, 9.48, 12.05):
        echo(d, t, at, 116, 251, 93)
    for at in (6.75, 7, 10.49, 10.72, 13.3):
        echo(d, t, at, 226, 252, 97, True)
    for at in (6.76, 7.01, 10.47, 10.7, 13.28):
        progress = (t - at) * 2.5
        if 0 <= progress <= 1:
            for angle in range(5, 360, 40):
                r = 4 + progress * 33
                xx = 226 + round(math.cos(math.radians(angle)) * r)
                yy = 252 + round(math.sin(math.radians(angle)) * r)
                d.rectangle((xx, yy, xx + 1, yy + 1), fill=GREEN if progress > 0.3 else "#fcf7c1")
    bat(d, x, y, t)
    if 4.0 < t < 7.03:
        label(d, 150, 187, "PULSO", SMALL, ORANGE)
        d.line((164, 205, 171, 232), fill=ORANGE, width=1)
    if 7.08 < t < 11.12:
        label(d, 146, 191, "ECO", SMALL, GREEN)
        d.line((157, 207, 142, 231), fill=GREEN, width=1)
    if 10.95 < t < 13.3:
        d.line((108, 304, 213, 304), fill=GREEN, width=1)
        d.line((108, 301, 108, 308), fill=GREEN, width=1)
        d.line((213, 301, 213, 308), fill=GREEN, width=1)
        label(d, 160, 316, "DISTANCIA", SMALL, GREEN, True)
    if t < 4:
        label(d, 135, 88, "EL ECO DIBUJA", BIG, PALE, True)
        label(d, 135, 116, "LA NOCHE", BIG, GREEN, True)
    elif t < 7.13:
        label(d, 135, 366, "El murciélago emite", MID, PALE, True)
        label(d, 135, 387, "un pulso de sonido.", MID, ORANGE, True)
    elif t < 10.93:
        label(d, 135, 366, "El sonido rebota", MID, PALE, True)
        label(d, 135, 387, "y regresa como eco.", MID, GREEN, True)
    else:
        label(d, 135, 366, "La demora del eco", MID, PALE, True)
        label(d, 135, 387, "revela la distancia.", MID, GREEN, True)
    return img


def main():
    if len(sys.argv) > 2:
        for value in sys.argv[2:]:
            frame(float(value)).resize((540, 960), Image.Resampling.NEAREST).save(
                ROOT / f"eco-{value}.png"
            )
        return
    command = [
        sys.argv[1],
        "-v",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        "270x480",
        "-r",
        "30",
        "-i",
        "-",
        "-vf",
        "scale=1080:1920:flags=neighbor",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-threads",
        "3",
        "-crf",
        "17",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(ROOT / "eco-picture.mp4"),
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as ff:
        for i in range(480):
            ff.stdin.write(frame(i / 30).tobytes())
        ff.stdin.close()
        if ff.wait():
            raise RuntimeError("Falló la codificación del pixel art")


if __name__ == "__main__":
    main()
