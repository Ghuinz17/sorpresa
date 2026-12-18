#!/usr/bin/env python3
"""Optimiza las fotos originales de img/ para la web.

Uso:
    python scripts/optimize_images.py

Genera:
    assets/fotos/foto1.jpg ... foto31.jpg
    assets/fotos/mini/foto1.jpg ... mini/foto31.jpg
    assets/audio.mp3 (copia del audio original)

Para regenerar solo las miniaturas sin tocar las fotos grandes:
    python scripts/optimize_images.py --solo-miniaturas

Para actualizar un solo día (foto optimizada y su miniatura):
    python scripts/optimize_images.py --dia 31

Las fotos originales no se modifican ni se suben a GitHub.
"""

from __future__ import annotations

import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

try:
    from PIL import Image, ImageOps, UnidentifiedImageError
except ImportError:
    print("Falta Pillow. Instálalo con: pip install Pillow")
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
SOURCE_DIR = ROOT / "img"
OUTPUT_DIR = ROOT / "assets" / "fotos"
THUMB_DIR = OUTPUT_DIR / "mini"
AUDIO_SOURCE = ROOT / "audio.mp3"
AUDIO_OUTPUT = ROOT / "assets" / "audio.mp3"

MAX_SIZE = 1600
QUALITY = 82
MAX_BYTES = 1_200_000
THUMB_SIZE = 360
THUMB_QUALITY = 78
CREAM = (247, 239, 226, 255)
PHOTO_RE = re.compile(r"^foto(\d+)\.(png|jpe?g|webp)$", re.IGNORECASE)


def find_photos() -> dict[int, Path]:
    photos: dict[int, Path] = {}
    if not SOURCE_DIR.exists():
        print(f"No existe la carpeta {SOURCE_DIR}")
        return photos

    for path in sorted(SOURCE_DIR.iterdir()):
        if not path.is_file():
            continue
        match = PHOTO_RE.match(path.name)
        if not match:
            continue
        day = int(match.group(1))
        if 1 <= day <= 31:
            photos[day] = path
    return photos


def flatten_to_rgb(image: Image.Image) -> Image.Image:
    if image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info):
        image = image.convert("RGBA")
        background = Image.new("RGBA", image.size, CREAM)
        image = Image.alpha_composite(background, image)
    return image.convert("RGB")


def convert_with_ffmpeg(source: Path, temp_dir: str) -> Path:
    """Convierte formatos que Pillow no lee (por ejemplo HEIC) a JPEG temporal."""
    destination = Path(temp_dir) / f"{source.stem}.jpg"
    result = subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(source),
            "-frames:v",
            "1",
            "-q:v",
            "3",
            str(destination),
        ],
        capture_output=True,
        text=True,
    )
    if result.returncode != 0 or not destination.exists():
        raise RuntimeError(
            "Pillow no pudo leer la imagen y ffmpeg tampoco. "
            "Conviértela a JPG antes de usarla."
        )
    return destination


def optimize_photo(source: Path, destination: Path, temp_dir: str) -> tuple[int, int]:
    try:
        opened = Image.open(source)
    except UnidentifiedImageError:
        opened = Image.open(convert_with_ffmpeg(source, temp_dir))

    with opened:
        image = ImageOps.exif_transpose(opened)
        image = flatten_to_rgb(image)

        if max(image.size) > MAX_SIZE:
            image.thumbnail((MAX_SIZE, MAX_SIZE), Image.Resampling.LANCZOS)

        quality = QUALITY
        while True:
            image.save(
                destination,
                "JPEG",
                quality=quality,
                optimize=True,
                progressive=True,
            )
            if destination.stat().st_size <= MAX_BYTES or quality <= 68:
                break
            quality -= 4

        return image.size


def create_thumbnail(source: Path, destination: Path) -> tuple[int, int]:
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        image = flatten_to_rgb(image)
        if max(image.size) > THUMB_SIZE:
            image.thumbnail((THUMB_SIZE, THUMB_SIZE), Image.Resampling.LANCZOS)

        image.save(
            destination,
            "JPEG",
            quality=THUMB_QUALITY,
            optimize=True,
            progressive=True,
        )
        return image.size


def generate_thumbnails() -> None:
    THUMB_DIR.mkdir(parents=True, exist_ok=True)
    total_bytes = 0
    generated = 0
    missing: list[int] = []

    for day in range(1, 32):
        source = OUTPUT_DIR / f"foto{day}.jpg"
        destination = THUMB_DIR / f"foto{day}.jpg"

        if not source.exists():
            missing.append(day)
            continue

        width, height = create_thumbnail(source, destination)
        size_bytes = destination.stat().st_size
        total_bytes += size_bytes
        generated += 1
        print(
            f"  miniatura día {day:02d}: {size_bytes / 1024:>5.0f} KB "
            f"({width}x{height})"
        )

    print(
        f"\nMiniaturas: {generated} en {THUMB_DIR.relative_to(ROOT)} "
        f"({total_bytes / 1024 / 1024:.2f} MB)"
    )
    if missing:
        days = ", ".join(str(day) for day in missing)
        print(f"  AVISO: faltan fotos optimizadas para los días: {days}")


def parse_single_day() -> int | None:
    """Devuelve el día indicado con --dia N, None si no se usó, o -1 si es inválido."""
    if "--dia" not in sys.argv:
        return None

    try:
        position = sys.argv.index("--dia")
        day = int(sys.argv[position + 1])
    except (IndexError, ValueError):
        return -1

    return day if 1 <= day <= 31 else -1


def main() -> None:
    Image.MAX_IMAGE_PIXELS = None

    if "--solo-miniaturas" in sys.argv:
        generate_thumbnails()
        print("Listo. Revisa assets/fotos/mini/ antes de subir el repositorio.")
        return

    single_day = parse_single_day()
    if single_day == -1:
        print("Uso: python scripts/optimize_images.py --dia N  (N entre 1 y 31)")
        return

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    (ROOT / "assets").mkdir(parents=True, exist_ok=True)

    photos = find_photos()
    if not photos:
        print("No se encontraron fotos con nombres foto1, foto2, ... en img/")
        return

    days = [single_day] if single_day is not None else list(range(1, 32))
    if single_day is not None:
        print(
            f"Optimizando solo la foto del día {single_day} "
            f"a máximo {MAX_SIZE}px y JPEG q{QUALITY}...\n"
        )
    else:
        print(f"Optimizando {len(photos)} fotos a máximo {MAX_SIZE}px y JPEG q{QUALITY}...\n")

    total_bytes = 0
    updated_days: list[int] = []
    with tempfile.TemporaryDirectory(prefix="calendario_") as temp_dir:
        for day in days:
            source = photos.get(day)
            destination = OUTPUT_DIR / f"foto{day}.jpg"

            if source is None:
                print(f"  AVISO: falta la foto del día {day} (img/foto{day}.*)")
                continue

            try:
                original_kb = source.stat().st_size / 1024
                width, height = optimize_photo(source, destination, temp_dir)
                output_kb = destination.stat().st_size / 1024
                total_bytes += destination.stat().st_size
                updated_days.append(day)
                print(
                    f"  día {day:02d}: {source.name:<12} "
                    f"{original_kb:>8.0f} KB -> {output_kb:>6.0f} KB  ({width}x{height})"
                )
            except Exception as exc:  # noqa: BLE001
                print(f"  ERROR con {source.name}: {exc}")

    if single_day is not None:
        if single_day in updated_days:
            THUMB_DIR.mkdir(parents=True, exist_ok=True)
            optimized = OUTPUT_DIR / f"foto{single_day}.jpg"
            thumb = THUMB_DIR / f"foto{single_day}.jpg"
            width, height = create_thumbnail(optimized, thumb)
            print(
                f"\nMiniatura actualizada: {thumb.relative_to(ROOT)} "
                f"({width}x{height}, {thumb.stat().st_size / 1024:.0f} KB)"
            )
            print("Listo. Revisa assets/fotos/ y assets/fotos/mini/ antes de subir el repositorio.")
        else:
            print(f"\nNo se pudo actualizar la foto del día {single_day}.")
        return

    if AUDIO_SOURCE.exists():
        shutil.copy2(AUDIO_SOURCE, AUDIO_OUTPUT)
        print(f"\nAudio copiado a {AUDIO_OUTPUT.relative_to(ROOT)}")
    else:
        print("\nAVISO: no se encontró audio.mp3 en la raíz.")

    print("\nGenerando miniaturas para la galería del día 31...")
    generate_thumbnails()

    print(f"\nPeso total de las fotos optimizadas: {total_bytes / 1024 / 1024:.1f} MB")
    print("Listo. Revisa assets/fotos/ antes de subir el repositorio.")


if __name__ == "__main__":
    main()
