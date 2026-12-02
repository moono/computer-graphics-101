"""Graphics Lab intermediate project — original student starter.

한국어: TODO 세 함수를 구현한 뒤 --check를 실행하세요.
English: Complete the three TODO functions, then run --check.

python3 renderer-starter.py --check
python3 renderer-starter.py --output perspective.ppm
python3 renderer-starter.py --affine --output affine.ppm

No dependencies. Output: a P3 PPM image in sRGB encoding.
The three assessed functions are intentionally unfinished.
"""

import argparse
import math
from pathlib import Path


def barycentric(point, a, b, c):
    """Return three screen-space weights, or None for a degenerate triangle.

    TODO / 구현: signed edge functions divided by signed total area.
    Support both windings. Keep negative weights for outside points.
    """
    raise NotImplementedError("Implement barycentric() — chapter 2 / 2장")


def perspective_attribute(weights, attributes, clip_w):
    """Return one scalar attribute with perspective correction.

    TODO / 구현: interpolate a/w and 1/w, then divide.
    The renderer supplies positive clip w; reject zero denominators.
    """
    raise NotImplementedError("Implement perspective_attribute() — chapter 2 / 2장")


def lambert(albedo, normal, light_direction, normal_irradiance):
    """Return outgoing radiance for a nonemissive Lambertian surface.

    TODO / 구현: albedo * E0 * max(0, dot(n,l)) / pi.
    Normal and light direction are unit vectors pointing outwards.
    E0 is normal-incidence irradiance in W/m². Return linear radiance.
    """
    raise NotImplementedError("Implement lambert() — chapter 5 / 5장")


def self_check():
    def close(actual, expected):
        assert actual is not None, "Unexpected None"
        assert abs(actual - expected) < 1e-8, (actual, expected)

    a, b, c = (0, 0), (2, 0), (0, 2)
    for actual, expected in zip(barycentric((0.5, 0.5), a, b, c), (0.5, 0.25, 0.25)):
        close(actual, expected)
    close(barycentric(a, a, b, c)[0], 1)
    close(barycentric((0.5, 0.5), a, c, b)[0], 0.5)
    assert min(barycentric((3, 3), a, b, c)) < 0
    assert barycentric((1, 1), (0, 0), (1, 1), (2, 2)) is None
    close(perspective_attribute((0.5, 0.5), (0, 1), (1, 2)), 1 / 3)
    close(perspective_attribute((0.25, 0.75), (0, 1), (2, 2)), 0.75)
    close(lambert(0.6, (0, 0, 1), (0, 0, 1), math.pi), 0.6)
    close(lambert(0.6, (0, 0, 1), (0, 0, -1), math.pi), 0)
    close(lambert(0, (0, 0, 1), (0, 0, 1), math.pi), 0)
    print("PASS: vertices, interior, exterior, winding, degeneracy, perspective, lighting")


def srgb_byte(linear):
    linear = max(0, min(1, linear))
    encoded = 12.92 * linear if linear <= 0.0031308 else 1.055 * linear ** (1 / 2.4) - 0.055
    return round(255 * encoded)


def render(output, affine):
    width, height = 320, 240
    vertices = ((30, 210), (290, 210), (160, 25))
    uv = ((0, 0), (1, 0), (0.5, 1))
    clip_w = (1, 1, 4)
    pixels = []
    for y in range(height):
        row = []
        for x in range(width):
            weights = barycentric((x + 0.5, y + 0.5), *vertices)
            color = (0.025, 0.06, 0.045)
            if weights is not None and min(weights) >= 0:
                values = []
                for axis in range(2):
                    attributes = [point[axis] for point in uv]
                    value = sum(w * a for w, a in zip(weights, attributes)) if affine else perspective_attribute(weights, attributes, clip_w)
                    values.append(value)
                u, v = values
                albedo = 0.8 if (math.floor(u * 12) + math.floor(v * 12)) % 2 else 0.15
                intensity = lambert(albedo, (0, 0, 1), (0, 0, 1), math.pi)
                color = (intensity * 0.6, intensity, intensity * 0.7)
            row.append(" ".join(str(srgb_byte(channel)) for channel in color))
        pixels.append(" ".join(row))
    Path(output).write_text(f"P3\n{width} {height}\n255\n" + "\n".join(pixels) + "\n", encoding="ascii")
    print(f"Wrote {output} ({'affine' if affine else 'perspective-correct'})")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--affine", action="store_true")
    parser.add_argument("--output", default="perspective.ppm")
    args = parser.parse_args()
    try:
        if args.check:
            self_check()
        else:
            render(args.output, args.affine)
    except NotImplementedError as error:
        parser.exit(1, f"TODO: {error}\n")
