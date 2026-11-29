"""Uploading poop-gauge bitmaps onto an openHASP plate.

plate_files has no Home Assistant import, same as layout.py.
"""
import asyncio
import hashlib
import logging
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "custom_components" / "dash480"))

import plate_files  # noqa: E402


class PlateFileTests(unittest.TestCase):
    def test_filename_is_short_and_matches_the_l_path(self):
        name = plate_files.poop_filename("grey", 61)
        self.assertEqual(name, "d480_poop_grey_61.png")
        self.assertLessEqual(len(name), plate_files.POOP_NAME_MAX)
        self.assertEqual(plate_files.poop_local_src("grey", 61), "L:/d480_poop_grey_61.png")
        self.assertEqual(plate_files.poop_filename("brown", 160), "d480_poop_brown_160.png")
        self.assertEqual(plate_files.parse_poop_src("L:/d480_poop_brown_160.png"), ("brown", 160))
        self.assertIsNone(plate_files.parse_poop_src("http://ha.example/api/dash480/poop.png"))
        self.assertIsNone(plate_files.parse_poop_src(None))

    def test_statusupdate_ip(self):
        self.assertEqual(
            plate_files.plate_ip_from_status({"ip": "192.168.1.203", "version": "0.7.0-rc12"}),
            "192.168.1.203",
        )
        self.assertEqual(plate_files.plate_ip_from_status({"ip": " 10.0.0.8 "}), "10.0.0.8")
        self.assertIsNone(plate_files.plate_ip_from_status({"ip": "ha.dalesackrider.com"}))
        self.assertIsNone(plate_files.plate_ip_from_status({"ip": "https://192.168.1.185:8123"}))
        self.assertIsNone(plate_files.plate_ip_from_status({"node": "plate"}))
        self.assertIsNone(plate_files.plate_ip_from_status("192.168.1.203"))
        self.assertIsNone(plate_files.plate_ip_from_status({"ip": "999.1.1.1"}))

    def test_same_file_uses_size_then_hash(self):
        local = b"png-bytes"
        self.assertTrue(plate_files.same_file(local, local))
        self.assertFalse(plate_files.same_file(local, None))
        self.assertFalse(plate_files.same_file(local, b"png"))
        self.assertFalse(plate_files.same_file(local, b"png-byteX"))
        self.assertEqual(len(local), len(b"png-byteX"))

    def test_upload_body_matches_the_file_editor_field(self):
        content_type, body = plate_files.build_upload_request("d480_poop_grey_61.png", b"\x89PNG-data")
        self.assertTrue(content_type.startswith("multipart/form-data; boundary="))
        self.assertIn(b'name="upload"; filename="d480_poop_grey_61.png"', body)
        self.assertIn(b"\x89PNG-data", body)
        self.assertTrue(body.endswith(b"--\r\n"))

    def test_sync_skips_an_unchanged_file_and_uploads_a_new_one(self):
        store = {"d480_poop_grey_61.png": b"grey-v1"}
        posts = []

        async def get(url):
            name = url.rsplit("/", 1)[-1]
            return store.get(name)

        async def post(url, filename, data):
            self.assertTrue(url.endswith("/edit"))
            posts.append((filename, data))
            store[filename] = data
            return True

        assets = {
            "d480_poop_grey_61.png": b"grey-v1",
            "d480_poop_brown_61.png": b"brown-v1",
        }
        cache = {}
        asyncio.run(plate_files.sync_plate_files(get, post, "192.168.1.203", assets, cache))
        self.assertEqual(posts, [("d480_poop_brown_61.png", b"brown-v1")])
        self.assertEqual(
            cache["192.168.1.203/d480_poop_grey_61.png"],
            hashlib.sha256(b"grey-v1").hexdigest(),
        )
        posts.clear()
        asyncio.run(plate_files.sync_plate_files(get, post, "192.168.1.203", assets, cache))
        self.assertEqual(posts, [])

    def test_upload_failure_is_logged_and_does_not_raise(self):
        async def get(url):
            return None

        async def post(url, filename, data):
            raise ConnectionError("plate unreachable")

        cache = {}
        with self.assertLogs(plate_files._LOGGER, level=logging.WARNING) as captured:
            asyncio.run(plate_files.sync_plate_files(
                get, post, "192.168.1.203", {"d480_poop_grey_61.png": b"grey"}, cache,
            ))
        self.assertTrue(any("failed" in line for line in captured.output))
        self.assertEqual(cache, {})

    def test_rejected_upload_is_not_cached(self):
        async def get(url):
            return b"stale"

        async def post(url, filename, data):
            return False

        cache = {}
        with self.assertLogs(plate_files._LOGGER, level=logging.WARNING) as captured:
            asyncio.run(plate_files.sync_plate_files(
                get, post, "192.168.1.203", {"d480_poop_grey_61.png": b"fresh"}, cache,
            ))
        self.assertTrue(any("rejected" in line for line in captured.output))
        self.assertEqual(cache, {})


if __name__ == "__main__":
    unittest.main()
