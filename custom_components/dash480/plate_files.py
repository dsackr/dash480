"""Put static images on an openHASP plate's LittleFS.

The plate draws `img` objects from `L:/` paths. Its web file editor uploads
those files with a multipart POST to `/edit` (form field `upload`), the same
request as `curl -F upload=@file.png http://<plate-ip>/edit`. The plate's
address comes from the `ip` field of `hasp/<node>/state/statusupdate`.

Cloudflare in front of Home Assistant answers the plate with HTTP 403, and
the LAN URL's certificate does not match, so the images cannot be fetched
from Home Assistant. They have to live on the plate.
"""
from __future__ import annotations

import hashlib
import logging
import re
from typing import Any, Awaitable, Callable

_LOGGER = logging.getLogger(__name__)

# ESP-IDF LittleFS is often built with a 32-byte name (including the NUL).
# Stay under that: `d480_poop_brown_160.png` is 23 characters.
POOP_NAME_MAX = 31
_POOP_SRC = re.compile(r"^L:/d480_poop_(grey|brown)_(\d+)\.png$")
_IPV4 = re.compile(r"^(?:\d{1,3}\.){3}\d{1,3}$")


def poop_filename(color: str, size: int) -> str:
    """LittleFS file name for one pile bitmap. No directory, no `L:/`."""
    if color not in ("grey", "brown"):
        raise ValueError(f"unknown poop color {color!r}")
    name = f"d480_poop_{color}_{int(size)}.png"
    if len(name) > POOP_NAME_MAX:
        raise ValueError(f"poop filename {name!r} exceeds {POOP_NAME_MAX} characters")
    return name


def poop_local_src(color: str, size: int) -> str:
    """openHASP image source for a file uploaded to LittleFS."""
    return f"L:/{poop_filename(color, size)}"


def parse_poop_src(src: Any) -> tuple[str, int] | None:
    """`(color, size)` from an `L:/d480_poop_...` source, or None."""
    if not isinstance(src, str):
        return None
    match = _POOP_SRC.match(src)
    if not match:
        return None
    return match.group(1), int(match.group(2))


def plate_ip_from_status(payload: Any) -> str | None:
    """IPv4 address from an openHASP statusupdate JSON object, or None."""
    if not isinstance(payload, dict):
        return None
    raw = payload.get("ip")
    if not isinstance(raw, str):
        return None
    ip = raw.strip()
    if not _IPV4.match(ip):
        return None
    try:
        if not all(part.isdigit() and 0 <= int(part) <= 255 for part in ip.split(".")):
            return None
    except ValueError:
        return None
    return ip


def same_file(local: bytes, remote: bytes | None) -> bool:
    """True when `remote` is the same bytes as `local`.

    Length is checked first. Equal lengths still compare a SHA-256, so a
    redrawn icon that happens to be the same size is uploaded again.
    """
    if remote is None or len(remote) != len(local):
        return False
    return hashlib.sha256(remote).digest() == hashlib.sha256(local).digest()


def build_upload_request(filename: str, data: bytes, boundary: str = "----dash480poop") -> tuple[str, bytes]:
    """`(content_type, body)` for the file editor's POST `/edit`.

    The part name is `upload` and the part filename is the LittleFS name.
    openHASP stores that name at the root of the flash filesystem.
    """
    if "/" in filename or "\\" in filename or '"' in filename or "\r" in filename or "\n" in filename:
        raise ValueError(f"unsafe plate filename {filename!r}")
    head = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="upload"; filename="{filename}"\r\n'
        f"Content-Type: image/png\r\n"
        f"\r\n"
    ).encode("ascii")
    tail = f"\r\n--{boundary}--\r\n".encode("ascii")
    content_type = f"multipart/form-data; boundary={boundary}"
    return content_type, head + data + tail


async def sync_plate_files(
    get: Callable[[str], Awaitable[bytes | None]],
    post: Callable[[str, str, bytes], Awaitable[bool]],
    ip: str,
    assets: dict[str, bytes],
    cache: dict[str, str],
    log: logging.Logger | None = None,
) -> None:
    """Upload each asset that is missing or different on the plate.

    `get(url)` returns the response body, or None when the file is absent.
    `post(url, filename, data)` returns True when the plate accepted the upload.
    `cache` maps `ip/filename` to the SHA-256 hex of the bytes last confirmed
    there, so a later publish skips the HTTP round trip. A failed upload is
    logged and left out of the cache. This never raises.
    """
    logger = log or _LOGGER
    for name, data in assets.items():
        digest = hashlib.sha256(data).hexdigest()
        cache_key = f"{ip}/{name}"
        if cache.get(cache_key) == digest:
            continue
        url_file = f"http://{ip}/{name}"
        url_edit = f"http://{ip}/edit"
        try:
            remote = await get(url_file)
        except Exception as err:
            logger.warning("Dash480: could not read %s from the plate: %s", name, err)
            remote = None
        if same_file(data, remote):
            cache[cache_key] = digest
            continue
        try:
            ok = await post(url_edit, name, data)
        except Exception as err:
            logger.warning(
                "Dash480: upload of %s to plate %s failed: %s. The poop gauge may show No data.",
                name, ip, err,
            )
            continue
        if ok:
            cache[cache_key] = digest
            logger.info("Dash480: uploaded %s to plate %s", name, ip)
        else:
            logger.warning(
                "Dash480: plate %s rejected %s. The poop gauge may show No data until the next publish.",
                ip, name,
            )
