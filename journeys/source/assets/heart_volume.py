"""Build the intact teaching surface and the field that fills its moving cut edges."""

import sys

import numpy as np
from heart_section import LOW, STEP, tissue
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes


def model():
    field, blue, lumen = tissue(full=True)
    field = gaussian_filter(field, 0.61)
    field = np.copysign(np.maximum(abs(field), 0.0005), field)
    xyz, faces, _, _ = marching_cubes(field, 0, allow_degenerate=False)

    def take(channel):
        return map_coordinates(channel, xyz.T, order=1)

    solid = (field < 0).astype(np.float32)
    shade = 0.55 * take(gaussian_filter(solid, 5)) + 0.45 * take(
        gaussian_filter(solid, 12)
    )
    vertices = np.column_stack(
        [
            xyz * STEP + LOW,
            take(blue),
            np.clip((shade - 0.19) * 1.89, 0, 1),
            np.clip(0.67 + take(lumen) * 5, 0, 1),
        ]
    )
    # Negative inside. Only the thin band around zero needs precision.
    distance = np.round(np.clip(field * 1620 + 128, 0, 255)).astype("u1")
    out = sys.stdout.buffer
    out.write(np.array([len(vertices), faces.size, *distance.shape], "<u4").tobytes())
    out.write(vertices.astype("<f4").tobytes())
    out.write(faces.astype("<u4").tobytes())
    out.write(distance.tobytes(order="F"))


if __name__ == "__main__":
    model()
