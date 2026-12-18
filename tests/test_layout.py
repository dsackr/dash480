"""Tests for the shared layout builder.

Run with: python3 -m unittest discover -s tests -v
No Home Assistant install required — layout.py is pure Python.
"""
import json
import math
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "custom_components" / "dash480"))

import layout  # noqa: E402


def fake_state(state="on", friendly_name=None, **attrs):
    attributes = dict(attrs)
    if friendly_name is not None:
        attributes["friendly_name"] = friendly_name
    return SimpleNamespace(state=state, attributes=attributes)


class ResolveLayoutTests(unittest.TestCase):
    def test_defaults_to_grid_3x2_when_unset(self):
        self.assertEqual(layout.resolve_layout(None, [("s1", "switch.x")]), "grid_3x2")

    def test_auto_selects_shades_row_for_cover(self):
        slots = [("s1", "switch.x"), ("s2", "cover.blinds")]
        self.assertEqual(layout.resolve_layout("grid_3x2", slots), "shades_row")

    def test_explicit_shades_row_untouched_without_cover(self):
        self.assertEqual(layout.resolve_layout("shades_row", [("s1", "switch.x")]), "shades_row")

    def test_explicit_non_shades_row_preserved_without_cover(self):
        self.assertEqual(layout.resolve_layout("grid_3x3", [("s1", "switch.x")]), "grid_3x3")


class AssignSlotsTests(unittest.TestCase):
    def test_grid_fills_in_order(self):
        slots = [("s1", "switch.a"), ("s2", ""), ("s3", "light.b")]
        assignments = layout.assign_slots("grid_3x2", slots)
        filled = [(spec["row"], spec["col"], slot) for spec, slot in assignments if slot]
        self.assertEqual(filled, [(0, 0, ("s1", "switch.a")), (0, 1, ("s3", "light.b"))])

    def test_shades_row_special_slot_filled_when_regular_slots_saturated_first(self):
        # The "shades_row" template lists its 6 regular cells before the
        # special full-width cell, and assign_slots processes tiles in that
        # order. A cover only reaches the special slot if enough non-cover
        # entities exist to saturate all 6 regular cells first.
        slots = [(f"s{i}", "switch.a") for i in range(1, 7)] + [("s7", "cover.blinds")]
        assignments = layout.assign_slots("shades_row", slots)
        special_slot = next(slot for spec, slot in assignments if spec.get("special") == "shades")
        self.assertEqual(special_slot, ("s7", "cover.blinds"))

    def test_shades_row_special_slot_empty_when_regular_slots_not_saturated(self):
        # Pre-existing quirk, preserved as-is: with too few non-cover
        # entities, an earlier regular tile's fallback greedily consumes the
        # cover before the special (last-iterated) slot is reached.
        slots = [("s1", "switch.a"), ("s2", "cover.blinds")]
        assignments = layout.assign_slots("shades_row", slots)
        special_slot = next(slot for spec, slot in assignments if spec.get("special") == "shades")
        self.assertIsNone(special_slot)

    def test_shades_row_overflow_cover_lands_in_grid_cell(self):
        # Two covers, only one dedicated shades slot -> second cover overflows into a grid cell.
        slots = [("s1", "cover.a"), ("s2", "cover.b")]
        assignments = layout.assign_slots("shades_row", slots)
        assigned_slots = [slot for _, slot in assignments if slot]
        self.assertCountEqual(assigned_slots, [("s1", "cover.a"), ("s2", "cover.b")])


class GeometryTests(unittest.TestCase):
    def test_cell_xy_matches_known_live_values(self):
        # These numbers are load-bearing: they must match what was previously
        # hardcoded independently in the live-publish path.
        self.assertEqual(layout.cell_xy(0, 0), (24, 80))
        self.assertEqual(layout.cell_xy(0, 1), (176, 80))
        self.assertEqual(layout.cell_xy(1, 0), (24, 265))

    def test_cell_wh_matches_known_live_values(self):
        self.assertEqual(layout.cell_wh(1, 1), (128, 120))
        self.assertEqual(layout.cell_wh(1, 3), (432, 120))

    def test_ring_neighbors_wraps(self):
        ring = [1, 2, 3, 4]
        self.assertEqual(layout.ring_neighbors(ring, 1), (4, 2))
        self.assertEqual(layout.ring_neighbors(ring, 4), (3, 1))


class RenderPageTests(unittest.TestCase):
    def setUp(self):
        self.states = {
            "switch.lamp": fake_state("on", friendly_name="Lamp"),
            "light.color": fake_state("on", friendly_name="Color Light", supported_color_modes=["rgb"]),
            "fan.bedroom": fake_state("on", friendly_name="Bedroom Fan"),
            "sensor.temp": fake_state("72"),
        }

    def lookup(self, entity_id):
        return self.states.get(entity_id)

    def test_switch_tile_no_option_page(self):
        slots = [("s1", "switch.lamp")]
        alloc = layout.option_page_allocator(50)
        render = layout.render_page(2, "grid_3x2", slots, {}, self.lookup, alloc)
        self.assertEqual(render.option_specs, [])
        self.assertIn("switch.lamp", render.ent_toggle_map)
        # Every emitted object must be JSON-serializable as-is.
        for obj in render.objects:
            json.dumps(obj)

    def test_fan_tile_registers_option_page(self):
        slots = [("s1", "fan.bedroom")]
        alloc = layout.option_page_allocator(50)
        render = layout.render_page(2, "grid_3x2", slots, {}, self.lookup, alloc)
        self.assertEqual(len(render.option_specs), 1)
        spec = render.option_specs[0]
        self.assertEqual(spec["type"], "fan")
        self.assertEqual(spec["page_id"], 50)
        self.assertIn("fan.bedroom", render.fan_status_map)

    def test_color_light_tile_registers_option_page(self):
        slots = [("s1", "light.color")]
        alloc = layout.option_page_allocator(50)
        render = layout.render_page(2, "grid_3x2", slots, {}, self.lookup, alloc)
        self.assertEqual(len(render.option_specs), 1)
        self.assertEqual(render.option_specs[0]["type"], "light_color")

    def test_sensor_tile_uses_display_state(self):
        slots = [("s1", "sensor.temp")]
        alloc = layout.option_page_allocator(50)
        render = layout.render_page(2, "grid_3x2", slots, {}, self.lookup, alloc)
        text_values = [o["text"] for o in render.objects if o.get("obj") == "btn" and "text" in o]
        self.assertIn("72", text_values)

    def test_unavailable_sensor_renders_dashes(self):
        self.states["sensor.temp"] = fake_state("unavailable")
        slots = [("s1", "sensor.temp")]
        alloc = layout.option_page_allocator(50)
        render = layout.render_page(2, "grid_3x2", slots, {}, self.lookup, alloc)
        text_values = [o["text"] for o in render.objects if o.get("obj") == "btn" and "text" in o]
        self.assertIn("--", text_values)

    def test_icon_override_survives_json_roundtrip(self):
        slots = [("s1", "switch.lamp")]
        alloc = layout.option_page_allocator(50)
        render = layout.render_page(2, "grid_3x2", slots, {"s1": "E335"}, self.lookup, alloc)
        icon_obj = next(o for o in render.objects if o.get("obj") == "btn" and o.get("text_font") == 72)
        wire = json.dumps(icon_obj)
        self.assertIn("\\ue335", wire.lower())
        decoded = json.loads(wire)
        self.assertEqual(decoded["text"], chr(0xE335))

    def test_invalid_icon_override_falls_back(self):
        slots = [("s1", "switch.lamp")]
        alloc = layout.option_page_allocator(50)
        render = layout.render_page(2, "grid_3x2", slots, {"s1": "not-hex"}, self.lookup, alloc)
        icon_obj = next(o for o in render.objects if o.get("obj") == "btn" and o.get("text_font") == 72)
        self.assertEqual(icon_obj["text"], chr(0xE425))

    def test_shades_row_cover_emits_matrix(self):
        slots = [("s1", "cover.blinds")]
        alloc = layout.option_page_allocator(50)
        render = layout.render_page(2, "shades_row", slots, {}, self.lookup, alloc)
        self.assertIn("cover.blinds", render.ent_matrix_map)
        matrix_objs = [o for o in render.objects if o.get("obj") == "btnmatrix"]
        self.assertEqual(len(matrix_objs), 1)
        self.assertEqual(matrix_objs[0]["options"], ["Up", "Pause", "Down"])


    def test_battery_sensor_tile_renders_battery_icon(self):
        self.states["sensor.living_room_frame_1_battery"] = fake_state("76.0", device_class="battery")
        slots = [("s1", "sensor.living_room_frame_1_battery")]
        alloc = layout.option_page_allocator(50)
        render = layout.render_page(2, "grid_3x2", slots, {}, self.lookup, alloc, hass=None)

        # Verify that battery_map has mapped the entity
        self.assertIn("sensor.living_room_frame_1_battery", render.battery_map)

        # Since base for first slot starts at 10 (base = 10)
        obj_types = [o["obj"] for o in render.objects if o.get("id") in (12, 13, 14, 15)]
        self.assertCountEqual(obj_types, ["obj", "obj", "obj", "label"])

    def test_camera_tile_renders_generic_image(self):
        import sys
        from unittest.mock import MagicMock
        
        mock_network = MagicMock()
        mock_network.get_url.return_value = "http://localhost:8123"
        
        mock_helpers = MagicMock()
        mock_helpers.network = mock_network
        
        # Save original homeassistant modules if they exist
        orig_modules = {
            "homeassistant": sys.modules.get("homeassistant"),
            "homeassistant.helpers": sys.modules.get("homeassistant.helpers"),
            "homeassistant.helpers.network": sys.modules.get("homeassistant.helpers.network"),
        }
        
        try:
            sys.modules["homeassistant"] = MagicMock()
            sys.modules["homeassistant.helpers"] = mock_helpers
            sys.modules["homeassistant.helpers.network"] = mock_network
            
            slots = [("s1", "camera.living_room_frame_1_display")]
            alloc = layout.option_page_allocator(50)
            render = layout.render_page(2, "grid_3x2", slots, {}, self.lookup, alloc, hass=MagicMock())
            
            # Verify that camera_map has mapped the entity
            self.assertIn("camera.living_room_frame_1_display", render.camera_map)
            
            # Verify that the image object was rendered
            img_objs = [o for o in render.objects if o.get("obj") == "img"]
            self.assertEqual(len(img_objs), 1)
            self.assertEqual(img_objs[0]["id"], 12)  # base + 2 (base = 10)
            self.assertIn("camera_thumbnail/camera.living_room_frame_1_display", img_objs[0]["src"])
        finally:
            # Restore original modules
            for k, v in orig_modules.items():
                if v is None:
                    sys.modules.pop(k, None)
                else:
                    sys.modules[k] = v


class BatteryTileTests(unittest.TestCase):
    """The percentage is the dominant element on every battery tile.

    56pt is the largest Roboto Condensed size whose shaped "100%" (119px)
    fits a 128px-wide 3×2 cell. The previous readout was 20pt, beside the icon.
    """

    def setUp(self):
        self.states = {
            "sensor.frame_1_battery": fake_state("26", friendly_name="Frame 1 Battery", device_class="battery"),
            "sensor.frame_2_battery": fake_state("100", friendly_name="Frame 2 Battery", device_class="battery"),
            "sensor.temp": fake_state("72", friendly_name="Temp"),
        }

    def lookup(self, entity_id):
        return self.states.get(entity_id)

    def _render(self, slots, palette=None):
        kwargs = {}
        if palette is not None:
            kwargs["palette"] = palette
        return layout.render_page(
            2, "grid_3x2", slots, {}, self.lookup, layout.option_page_allocator(50), **kwargs
        )

    def _tile_bg(self, render, x):
        return next(o for o in render.objects if o.get("obj") == "obj" and o.get("x") == x and o.get("w") == 128)

    def _pct_label(self, render, text):
        return next(o for o in render.objects if o.get("obj") == "label" and o.get("text") == text)

    def test_fill_thresholds_and_width_match_the_icon(self):
        self.assertEqual(layout.battery_fill_color(0), "#EF4444")
        self.assertEqual(layout.battery_fill_color(14), "#EF4444")
        self.assertEqual(layout.battery_fill_color(15), "#F59E0B")
        self.assertEqual(layout.battery_fill_color(26), "#F59E0B")
        self.assertEqual(layout.battery_fill_color(49), "#F59E0B")
        self.assertEqual(layout.battery_fill_color(50), "#10B981")
        self.assertEqual(layout.battery_fill_color(76), "#10B981")
        self.assertEqual(layout.battery_fill_color(100), "#10B981")
        self.assertEqual(layout.battery_fill_width(0), 0)
        self.assertEqual(layout.battery_fill_width(100), layout.BATTERY_BAR_MAX_W)
        self.assertEqual(layout.battery_fill_width(26), int(26 / 100 * layout.BATTERY_BAR_MAX_W))
        self.assertLess(layout.BATTERY_BAR_MAX_W, layout.BATTERY_BODY_W)

    def test_percentage_is_large_centered_and_inside_the_tile(self):
        render = self._render([
            ("s1", "sensor.frame_1_battery"),
            ("s2", "sensor.temp"),
            ("s3", "sensor.frame_2_battery"),
        ])
        for obj in render.objects:
            json.dumps(obj)

        tile = self._tile_bg(render, 24)
        label = self._pct_label(render, "26%")
        self.assertEqual(label["text_font"], layout.BATTERY_PCT_FONT)
        self.assertEqual(layout.BATTERY_PCT_FONT, 56)
        self.assertGreaterEqual(label["text_font"], 20 * 2)
        self.assertEqual(label["align"], "center")
        self.assertEqual(label["text_color"], "#E5E7EB")
        # Shaped "100%" at 56pt is 119px; the box has to be at least that wide
        # and still sit inside the 128px card (inset 4px → 120px).
        self.assertGreaterEqual(label["w"], 119)
        self.assertLessEqual(label["x"] + label["w"], tile["x"] + tile["w"])
        self.assertGreaterEqual(label["x"], tile["x"])
        self.assertGreaterEqual(label["y"], tile["y"])
        self.assertLessEqual(label["y"] + label["h"], tile["y"] + tile["h"])

        # Title drops the trailing "Battery" and sits one font step above the
        # number (18 → 22) without crossing into the percentage or the card.
        title = next(o for o in render.objects if o.get("text") == "Frame 1")
        self.assertEqual(title["text_font"], layout.BATTERY_LABEL_FONT)
        self.assertEqual(layout.BATTERY_LABEL_FONT, 22)
        self.assertEqual(title["h"], layout.BATTERY_LABEL_LINE_H)
        self.assertEqual(title["y"], tile["y"] + layout.BATTERY_LABEL_TOP)
        self.assertEqual(title["mode"], "dots")
        self.assertGreaterEqual(title["h"], 27)  # 22pt Windows line box is ~26.4px
        self.assertGreaterEqual(title["y"], tile["y"])
        self.assertLessEqual(title["x"] + title["w"], tile["x"] + tile["w"])
        self.assertGreaterEqual(label["y"], title["y"] + title["h"] + layout.BATTERY_LABEL_GAP)
        self.assertLess(title["y"] + title["h"], label["y"])

        # A plain sensor beside the batteries keeps the shared 18pt title.
        temp_title = next(o for o in render.objects if o.get("text") == "Temp")
        self.assertEqual(temp_title["text_font"], 18)
        self.assertEqual(temp_title["h"], 24)

        # Icon is under the number, still inside the card, and the live-update
        # ids are the percentage label and the inner bar.
        outline = next(o for o in render.objects if o.get("id") == label["id"] - 3)
        cap = next(o for o in render.objects if o.get("id") == label["id"] - 2)
        bar = next(o for o in render.objects if o.get("id") == label["id"] - 1)
        self.assertEqual(outline["w"], layout.BATTERY_BODY_W)
        self.assertEqual(outline["h"], layout.BATTERY_BODY_H)
        self.assertEqual(outline["border_color"], "#E5E7EB")
        self.assertGreaterEqual(outline["y"], label["y"] + label["h"])
        for part in (outline, cap, bar):
            self.assertGreaterEqual(part["x"], tile["x"])
            self.assertGreaterEqual(part["y"], tile["y"])
            self.assertLessEqual(part["x"] + part["w"], tile["x"] + tile["w"])
            self.assertLessEqual(part["y"] + part["h"], tile["y"] + tile["h"])
        self.assertEqual(bar["w"], layout.battery_fill_width(26))
        self.assertEqual(bar["bg_color"], "#F59E0B")
        self.assertEqual(bar["h"], layout.BATTERY_BAR_H)
        self.assertEqual(render.battery_map["sensor.frame_1_battery"], [(2, label["id"], bar["id"])])

        # The other battery tile gets the same treatment. The sensor between
        # them stays a normal value button.
        full = self._pct_label(render, "100%")
        self.assertEqual(full["text_font"], 56)
        self.assertEqual(full["align"], "center")
        full_bar = next(o for o in render.objects if o.get("id") == full["id"] - 1)
        self.assertEqual(full_bar["w"], layout.BATTERY_BAR_MAX_W)
        self.assertEqual(full_bar["bg_color"], "#10B981")
        temp = next(o for o in render.objects if o.get("obj") == "btn" and o.get("text") == "72")
        self.assertEqual(temp["text_font"], 20)
        self.assertNotIn("sensor.temp", render.battery_map)

    def test_low_battery_stays_red_and_unavailable_falls_back(self):
        self.states["sensor.frame_1_battery"] = fake_state("9", friendly_name="Frame 1 Battery", device_class="battery")
        render = self._render([("s1", "sensor.frame_1_battery")])
        bar = next(o for o in render.objects if o.get("id") == 14)
        self.assertEqual(bar["bg_color"], "#EF4444")
        self.assertEqual(self._pct_label(render, "9%")["text_font"], 56)

        self.states["sensor.frame_1_battery"] = fake_state("unavailable", device_class="battery")
        render = self._render([("s1", "sensor.frame_1_battery")])
        self.assertEqual(self._pct_label(render, "50%")["text_font"], 56)
        bar = next(o for o in render.objects if o.get("id") == 14)
        self.assertEqual(bar["bg_color"], "#10B981")

    def test_device_class_battery_without_battery_in_the_name(self):
        self.states["sensor.frame_1"] = fake_state("40", friendly_name="Frame 1", device_class="battery")
        render = self._render([("s1", "sensor.frame_1")])
        label = self._pct_label(render, "40%")
        self.assertEqual(label["text_font"], 56)
        bar = next(o for o in render.objects if o.get("id") == label["id"] - 1)
        self.assertEqual(bar["bg_color"], "#F59E0B")

    def test_light_palette_keeps_text_color_and_thresholds(self):
        render = self._render([("s1", "sensor.frame_1_battery")], palette=layout.LIGHT_PALETTE)
        label = self._pct_label(render, "26%")
        self.assertEqual(label["text_color"], layout.LIGHT_PALETTE["text"])
        outline = next(o for o in render.objects if o.get("id") == label["id"] - 3)
        self.assertEqual(outline["border_color"], layout.LIGHT_PALETTE["text"])
        bar = next(o for o in render.objects if o.get("id") == label["id"] - 1)
        self.assertEqual(bar["bg_color"], "#F59E0B")

    def test_visual_builder_battery_tile_uses_the_same_readout(self):
        page = {
            "columns": 3,
            "rows": 2,
            "tiles": [{
                "id": "t1",
                "type": "entity",
                "entity_id": "sensor.frame_2_battery",
                "row": 0,
                "col": 0,
            }],
        }
        render = layout.render_tile_page(2, page, self.lookup, layout.option_page_allocator(50))
        label = self._pct_label(render, "100%")
        self.assertEqual(label["text_font"], 56)
        self.assertEqual(label["align"], "center")
        title = next(o for o in render.objects if o.get("text") == "Frame 2")
        self.assertEqual(title["text_font"], layout.BATTERY_LABEL_FONT)
        tile = next(o for o in render.objects if o.get("obj") == "obj" and o.get("radius") == 14)
        for obj in render.objects:
            if obj.get("id") in (label["id"], label["id"] - 1, label["id"] - 2, label["id"] - 3):
                self.assertGreaterEqual(obj["x"], tile["x"])
                self.assertGreaterEqual(obj["y"], tile["y"])
                self.assertLessEqual(obj["x"] + obj["w"], tile["x"] + tile["w"])
                self.assertLessEqual(obj["y"] + obj["h"], tile["y"] + tile["h"])
        self.assertIn("sensor.frame_2_battery", render.battery_map)
        self.assertGreaterEqual(title["y"], tile["y"])
        self.assertLess(title["y"] + title["h"], label["y"])
        self.assertLessEqual(title["y"] + title["h"], tile["y"] + tile["h"])

    def test_display_label_strips_trailing_battery_only(self):
        cases = {
            "Frame 1 Battery": "Frame 1",
            "Fireplace Frame Battery": "Fireplace Frame",
            "Stephanie's Frame Battery": "Stephanie's Frame",
            "frame 1 battery": "frame 1",
            "FRAME 1 BATTERY": "FRAME 1",
            "Frame 1 Battery Level": "Frame 1",
            "Fireplace Frame battery level": "Fireplace Frame",
            "  Frame 1 Battery  ": "Frame 1",
            "Battery Level": "Battery Level",
            "battery level": "battery level",
            "Battery": "Battery",
            "battery": "battery",
            "  Battery  ": "Battery",
            "  Battery Level  ": "Battery Level",
            "MyBattery": "MyBattery",
            "Battery Lamp": "Battery Lamp",
            "Kitchen Battery Sensor": "Kitchen Battery Sensor",
            "sensor.frame_1_battery": "sensor.frame_1_battery",
            "": "",
        }
        for raw, expected in cases.items():
            self.assertEqual(layout.battery_display_label(raw), expected, raw)
            if raw.strip():
                self.assertTrue(layout.battery_display_label(raw), raw)

    def test_battery_only_name_stays_on_the_tile(self):
        # Stripping would leave an empty string; the tile keeps the name.
        for name in ("Battery", "battery", "Battery Level"):
            self.states["sensor.only_battery"] = fake_state("40", friendly_name=name, device_class="battery")
            render = self._render([("s1", "sensor.only_battery")])
            title = next(o for o in render.objects if o.get("id") == 10 and o.get("obj") == "label")
            self.assertEqual(title["text"], name)
            self.assertTrue(title["text"])
            self.assertEqual(title["text_font"], layout.BATTERY_LABEL_FONT)
            self.assertEqual(title["mode"], "dots")

    def test_missing_friendly_name_keeps_the_entity_id(self):
        self.states["sensor.frame_1_battery"] = fake_state("26", device_class="battery")
        render = self._render([("s1", "sensor.frame_1_battery")])
        title = next(o for o in render.objects if o.get("id") == 10 and o.get("obj") == "label")
        self.assertEqual(title["text"], "sensor.frame_1_battery")
        self.assertEqual(title["text_font"], layout.BATTERY_LABEL_FONT)

    def test_non_battery_tile_keeps_a_trailing_battery_word_and_18pt(self):
        self.states["switch.hall_battery"] = fake_state("on", friendly_name="Hall Battery")
        render = self._render([("s1", "switch.hall_battery")])
        title = next(o for o in render.objects if o.get("obj") == "label" and o.get("text") == "Hall Battery")
        self.assertEqual(title["text_font"], 18)
        self.assertEqual(title["h"], 24)


class OptionPageTests(unittest.TestCase):
    def test_fan_option_page_ids(self):
        spec = {"page_id": 50, "origin_page": 2, "friendly_name": "Bedroom Fan", "type": "fan"}
        render = layout.build_option_page(spec)
        self.assertEqual(render.fan_matrix_id, 60)
        self.assertEqual(render.fan_status_label_id, 40)
        for obj in render.objects:
            json.dumps(obj)

    def test_light_color_option_page_swatches(self):
        spec = {"page_id": 51, "origin_page": 2, "friendly_name": "Color Light", "type": "light_color"}
        render = layout.build_option_page(spec)
        self.assertEqual(render.power_button_id, 40)
        self.assertEqual(len(render.color_buttons), 6)
        ids = [b[0] for b in render.color_buttons]
        self.assertEqual(ids, [80, 81, 82, 83, 84, 85])


class HeaderFooterTests(unittest.TestCase):
    def test_title_survives_quotes(self):
        objects = layout.header_footer_objects("plate", 'Dash "Home"')
        for obj in objects:
            json.dumps(obj)  # must not raise
        title_obj = next(o for o in objects if o.get("id") == 2 and o.get("page") == 0)
        self.assertEqual(title_obj["text"], 'Dash "Home"')

    def test_header_right_is_plate_clock(self):
        # Top-right is the panel clock, not a temperature pushed from HA.
        # openHASP applies `template` on labels only, and this object has no
        # tap action — live p0b3.text updates would overwrite the clock.
        objects = layout.header_footer_objects("plate", "Dash")
        clock = next(o for o in objects if o.get("page") == 0 and o.get("id") == 3)
        self.assertEqual(clock["obj"], "label")
        self.assertEqual(clock["template"], "%H:%M")
        self.assertEqual(clock["text"], "00:00")
        self.assertEqual(clock["align"], "right")
        self.assertEqual(clock["x"], 320)
        self.assertEqual(clock["w"], 148)
        self.assertEqual(clock["text_font"], 35)
        self.assertNotIn("action", clock)
        date = next(o for o in objects if o.get("page") == 0 and o.get("id") == 1)
        self.assertEqual(date["obj"], "label")
        self.assertEqual(date["template"], "%b %d")
        json.dumps(clock)

    def test_publisher_does_not_overwrite_header_clock(self):
        # p0b3.text would replace the strftime template until the next tick.
        init_py = Path(__file__).resolve().parents[1] / "custom_components" / "dash480" / "__init__.py"
        source = init_py.read_text(encoding="utf-8")
        self.assertNotIn("p0b3.text", source)
        self.assertNotIn("temp_entity", source)

    def test_nav_icons_survive_json_roundtrip(self):
        objects = layout.header_footer_objects("plate", "Dash")
        nav_objs = [o for o in objects if o.get("page") == 0 and o.get("id") in (90, 91, 92)]
        self.assertEqual(len(nav_objs), 3)
        for obj in nav_objs:
            # HASP-font glyphs are private-use-area chars; they must decode
            # back identically from the JSON wire format.
            self.assertTrue(obj["text"])
            decoded = json.loads(json.dumps(obj))
            self.assertEqual(decoded["text"], obj["text"])


class OptionPageAllocatorTests(unittest.TestCase):
    def test_sequential_starting_point(self):
        alloc = layout.option_page_allocator(50)
        self.assertEqual([alloc(), alloc(), alloc()], [50, 51, 52])


class GridSpecTests(unittest.TestCase):
    """Geometry for the new visual-builder grid — independent of, and must
    not affect, the legacy cell_xy/cell_wh used by render_page()."""

    def test_cells_stay_within_device_bounds(self):
        grid = layout.GridSpec(columns=3, rows=2)
        w, h = grid.wh(1, 1)
        for row in range(2):
            for col in range(3):
                x, y = grid.xy(row, col)
                self.assertGreaterEqual(x, 0)
                self.assertGreaterEqual(y, 0)
                self.assertLessEqual(x + w, 480)
                self.assertLessEqual(y + h, layout.GRID_FOOTER_Y)

    def test_columns_do_not_overlap(self):
        grid = layout.GridSpec(columns=4, rows=1)
        w, _ = grid.wh(1, 1)
        xs = [grid.xy(0, c)[0] for c in range(4)]
        for a, b in zip(xs, xs[1:]):
            self.assertGreaterEqual(b, a + w)

    def test_span_covers_multiple_cells(self):
        grid = layout.GridSpec(columns=3, rows=2)
        single_w, _ = grid.wh(1, 1)
        span_w, _ = grid.wh(1, 3)
        self.assertGreater(span_w, single_w * 2)


class RenderTilePageTests(unittest.TestCase):
    def setUp(self):
        self.states = {
            "switch.lamp": fake_state("on", friendly_name="Lamp"),
            "light.color": fake_state("on", friendly_name="Color Light", supported_color_modes=["rgb"]),
            "fan.bedroom": fake_state("on", friendly_name="Bedroom Fan"),
            "sensor.temp": fake_state("72"),
            "cover.blinds": fake_state("open", friendly_name="Blinds"),
        }

    def lookup(self, entity_id):
        return self.states.get(entity_id)

    def _page(self, tiles, columns=3, rows=2):
        return {"columns": columns, "rows": rows, "tiles": tiles}

    def test_entity_tile_json_roundtrip(self):
        page = self._page([{"id": "t1", "type": "entity", "entity_id": "switch.lamp", "row": 0, "col": 0}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        self.assertIn("switch.lamp", render.ent_toggle_map)
        for obj in render.objects:
            json.dumps(obj)

    def test_sensor_tile_uses_display_state(self):
        page = self._page([{"id": "t1", "type": "entity", "entity_id": "sensor.temp", "row": 0, "col": 0}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        text_values = [o["text"] for o in render.objects if o.get("obj") == "btn" and "text" in o]
        self.assertIn("72", text_values)

    def test_cover_tile_renders_within_own_rect(self):
        # Unlike render_page's legacy shades_row (a hardcoded full-width bar),
        # a tile-page cover must stay inside its own cell so arbitrary grids
        # don't get surprise full-row overlays.
        page = self._page([{"id": "t1", "type": "entity", "entity_id": "cover.blinds", "row": 0, "col": 0}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        self.assertIn("cover.blinds", render.ent_matrix_map)
        matrix_objs = [o for o in render.objects if o.get("obj") == "btnmatrix"]
        self.assertEqual(len(matrix_objs), 1)
        cell_w, _ = layout.GridSpec(columns=3, rows=2).wh(1, 1)
        self.assertLessEqual(matrix_objs[0]["w"], cell_w)

    def test_fan_tile_registers_option_page(self):
        page = self._page([{"id": "t1", "type": "entity", "entity_id": "fan.bedroom", "row": 0, "col": 0}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        self.assertEqual(len(render.option_specs), 1)
        self.assertEqual(render.option_specs[0]["type"], "fan")

    def test_unknown_tile_type_skipped_without_error(self):
        page = self._page([{"id": "t1", "type": "bogus", "entity_id": "sensor.temp", "row": 0, "col": 0}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        self.assertEqual(render.objects, [])

    def test_gauge_tile_json_roundtrip_and_arc_value(self):
        page = self._page([{"id": "t1", "type": "gauge", "entity_id": "sensor.temp", "row": 0, "col": 0,
                             "min": 0, "max": 100}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        self.assertIn("sensor.temp", render.gauge_map)
        for obj in render.objects:
            json.dumps(obj)
        arc = next(o for o in render.objects if o.get("obj") == "arc")
        self.assertEqual(arc["min"], 0)
        self.assertEqual(arc["max"], 100)
        self.assertEqual(arc["val"], 72)
        value_label = next(o for o in render.objects if o.get("obj") == "label" and o.get("align") == "center")
        self.assertEqual(value_label["text"], "72")

    def test_gauge_tile_clamps_out_of_range_value(self):
        self.states["sensor.temp"] = fake_state("999")
        page = self._page([{"id": "t1", "type": "gauge", "entity_id": "sensor.temp", "row": 0, "col": 0,
                             "min": 0, "max": 100}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        arc = next(o for o in render.objects if o.get("obj") == "arc")
        self.assertEqual(arc["val"], 100)

    def test_gauge_tile_unavailable_renders_dashes_and_min_value(self):
        self.states["sensor.temp"] = fake_state("unavailable")
        page = self._page([{"id": "t1", "type": "gauge", "entity_id": "sensor.temp", "row": 0, "col": 0,
                             "min": 10, "max": 100}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        arc = next(o for o in render.objects if o.get("obj") == "arc")
        self.assertEqual(arc["val"], 10)
        value_label = next(o for o in render.objects if o.get("obj") == "label" and o.get("align") == "center")
        self.assertEqual(value_label["text"], "--")

    def test_gauge_tile_shows_unit_of_measurement(self):
        self.states["sensor.temp"] = fake_state("72", unit_of_measurement="°F")
        page = self._page([{"id": "t1", "type": "gauge", "entity_id": "sensor.temp", "row": 0, "col": 0}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        value_label = next(o for o in render.objects if o.get("obj") == "label" and o.get("align") == "center")
        self.assertEqual(value_label["text"], "72°F")

    def test_weather_tile_json_roundtrip_and_icon(self):
        self.states["weather.home"] = fake_state("sunny", friendly_name="Home", temperature=72, temperature_unit="°F")
        page = self._page([{"id": "t1", "type": "weather", "entity_id": "weather.home", "row": 0, "col": 0}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        self.assertIn("weather.home", render.weather_map)
        for obj in render.objects:
            json.dumps(obj)
        icon_obj = next(o for o in render.objects if o.get("text_font") == 48)
        self.assertEqual(icon_obj["text"], chr(0xE599))
        temp_obj = next(o for o in render.objects if o.get("text_font") == 24)
        self.assertEqual(temp_obj["text"], "72°F")

    def test_weather_tile_unknown_condition_falls_back_to_default_icon(self):
        self.states["weather.home"] = fake_state("exceptional", temperature=50, temperature_unit="°F")
        page = self._page([{"id": "t1", "type": "weather", "entity_id": "weather.home", "row": 0, "col": 0}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        icon_obj = next(o for o in render.objects if o.get("text_font") == 48)
        self.assertEqual(icon_obj["text"], chr(int(layout.DEFAULT_WEATHER_ICON, 16)))

    def test_weather_tile_unavailable_renders_dashes(self):
        self.states["weather.home"] = fake_state("unavailable")
        page = self._page([{"id": "t1", "type": "weather", "entity_id": "weather.home", "row": 0, "col": 0}])
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        temp_obj = next(o for o in render.objects if o.get("text_font") == 24)
        self.assertEqual(temp_obj["text"], "--")

    def test_tile_ids_do_not_collide_across_tiles(self):
        tiles = [
            {"id": f"t{i}", "type": "entity", "entity_id": "switch.lamp", "row": 0, "col": i % 3}
            for i in range(5)
        ]
        page = self._page(tiles)
        alloc = layout.option_page_allocator(50)
        render = layout.render_tile_page(2, page, self.lookup, alloc)
        ids = [o["id"] for o in render.objects]
        self.assertEqual(len(ids), len(set(ids)))

    def test_tile_base_id_sequential_and_clear_of_popup_overlay_range(self):
        bases = [layout.tile_base_id(i) for i in range(layout.MAX_TILES_PER_PAGE)]
        self.assertEqual(bases[0], 1)
        self.assertEqual(bases[1], 1 + layout.TILE_ID_BUDGET)
        # __init__.py pre-arms popup-overlay chrome at ids 193..197 on every
        # page (see _publish_page_num) — the highest id used by the last
        # tile (base + budget - 1) must never reach that far.
        self.assertLess(bases[-1] + layout.TILE_ID_BUDGET - 1, 193)


class GaugeSeverityTests(unittest.TestCase):
    def test_litter_waste_bands_are_green_yellow_red(self):
        bands = layout.gauge_severity_bands({"green": 0, "yellow": 50, "red": 80}, 0, 100)
        self.assertEqual([(b.key, b.start_value, b.end_value, b.start_angle, b.end_angle) for b in bands], [
            ("green", 0, 50, 135, 270),
            ("yellow", 50, 80, 270, 351),
            ("red", 80, 100, 351, 45),
        ])
        self.assertEqual([b.color for b in bands], [
            layout.GAUGE_SEVERITY_COLORS["green"],
            layout.GAUGE_SEVERITY_COLORS["yellow"],
            layout.GAUGE_SEVERITY_COLORS["red"],
        ])

    def test_inverted_salt_bands_put_red_at_the_low_end(self):
        bands = layout.gauge_severity_bands({"red": 0, "yellow": 3, "green": 10}, 0, 18)
        self.assertEqual([(b.key, b.start_value, b.end_value, b.start_angle, b.end_angle) for b in bands], [
            ("red", 0, 3, 135, 180),
            ("yellow", 3, 10, 180, 285),
            ("green", 10, 18, 285, 45),
        ])

    def test_subset_and_unsorted_keys(self):
        only_red = layout.gauge_severity_bands({"red": 80}, 0, 100)
        self.assertEqual([(b.key, b.start_value, b.end_value) for b in only_red], [("red", 80, 100)])
        # Leading gap (nothing from 0 to 20) stays uncolored — no extra band.
        gapped = layout.gauge_severity_bands({"red": 80, "green": 20}, 0, 100)
        self.assertEqual([(b.key, b.start_value, b.end_value) for b in gapped], [
            ("green", 20, 80),
            ("red", 80, 100),
        ])

    def test_invalid_entries_are_ignored(self):
        bands = layout.gauge_severity_bands(
            {"green": 0, "yellow": "nope", "red": None, "blue": 10, "orange": 40}, 0, 100
        )
        self.assertEqual([b.key for b in bands], ["green"])
        self.assertEqual(bands[0].end_value, 100)
        self.assertEqual(layout.gauge_severity_bands(None, 0, 100), [])
        self.assertEqual(layout.gauge_severity_bands({}, 0, 100), [])
        self.assertEqual(layout.gauge_severity_bands({"red": True}, 0, 100), [])

    def test_thresholds_outside_the_range_collapse(self):
        # Below min clamps to the start; at/above max has no width and is dropped.
        bands = layout.gauge_severity_bands({"green": -10, "yellow": 50, "red": 150}, 0, 100)
        self.assertEqual([(b.key, b.start_value, b.end_value) for b in bands], [
            ("green", 0, 50),
            ("yellow", 50, 100),
        ])

    def test_duplicate_thresholds_drop_the_zero_width_slice(self):
        bands = layout.gauge_severity_bands({"green": 50, "yellow": 50, "red": 80}, 0, 100)
        self.assertEqual([(b.key, b.start_value, b.end_value) for b in bands], [
            ("yellow", 50, 80),
            ("red", 80, 100),
        ])

    def test_needle_points_follow_the_sweep(self):
        # Mid-scale (50 of 0..100) is openHASP 270°, straight up: tip above the hub.
        up = layout.gauge_needle_points(50, 50, 10, 40, 50, 0, 100)
        self.assertEqual(up[1][0], 50)
        self.assertLess(up[1][1], 50)
        # Minimum parks at 135°, down-left.
        low = layout.gauge_needle_points(50, 50, 10, 40, 0, 0, 100)
        self.assertLess(low[1][0], 50)
        self.assertGreater(low[1][1], 50)
        # Maximum is 45°, down-right.
        high = layout.gauge_needle_points(50, 50, 10, 40, 100, 0, 100)
        self.assertGreater(high[1][0], 50)
        self.assertGreater(high[1][1], 50)

    def test_normalize_severity_keeps_known_numeric_levels(self):
        self.assertEqual(
            layout.normalize_gauge_severity({"green": 0, "yellow": "50", "red": 80.5, "blue": 1, "Green": 9}),
            {"green": 0, "yellow": 50, "red": 80.5},
        )
        self.assertIsNone(layout.normalize_gauge_severity({"blue": 1}))
        self.assertIsNone(layout.normalize_gauge_severity("nope"))
        tile = {"id": "t1", "type": "gauge", "entity_id": "sensor.waste", "min": 0, "max": 100,
                "severity": {"red": "80", "green": 0, "yellow": 50, "nope": 1}}
        normalized = layout.normalize_tile(tile)
        self.assertEqual(normalized["severity"], {"green": 0, "yellow": 50, "red": 80})
        self.assertEqual(normalized["entity_id"], "sensor.waste")
        self.assertEqual(normalized["gauge_style"], "poop")
        self.assertNotIn("severity", layout.normalize_tile({"type": "gauge", "severity": {"blue": 1}}))
        entity = {"type": "entity", "entity_id": "switch.lamp"}
        self.assertIs(layout.normalize_tile(entity), entity)


class GaugeSeverityRenderTests(unittest.TestCase):
    def setUp(self):
        self.states = {"sensor.waste": fake_state("72", friendly_name="Zander Litter", unit_of_measurement="%")}

    def lookup(self, entity_id):
        return self.states.get(entity_id)

    def _render(self, tile):
        page = {"columns": 3, "rows": 2, "tiles": [tile]}
        return layout.render_tile_page(2, page, self.lookup, layout.option_page_allocator(50))

    def _litter_tile(self, **extra):
        tile = {
            "id": "t1", "type": "gauge", "entity_id": "sensor.waste", "row": 0, "col": 0,
            "min": 0, "max": 100, "severity": {"green": 0, "yellow": 50, "red": 80},
            # Explicit arc: this fixture's entity id would otherwise select the poop fill.
            "gauge_style": "arc",
        }
        tile.update(extra)
        return tile

    def test_severity_gauge_draws_three_bands_a_needle_and_the_value(self):
        render = self._render(self._litter_tile())
        for obj in render.objects:
            json.dumps(obj)
        self.assertEqual(len(render.objects), 8)
        arcs = [o for o in render.objects if o.get("obj") == "arc"]
        self.assertEqual([(a["line_color"], a["start_angle"], a["end_angle"]) for a in arcs], [
            (layout.GAUGE_SEVERITY_COLORS["green"], 135, 270),
            (layout.GAUGE_SEVERITY_COLORS["yellow"], 270, 351),
            (layout.GAUGE_SEVERITY_COLORS["red"], 351, 45),
        ])
        for arc in arcs:
            # Indicator stroke matches the band so the slice is solid whichever part openHASP paints.
            self.assertEqual(arc["line_color10"], arc["line_color"])
            self.assertEqual(arc["start_angle10"], arc["start_angle"])
            self.assertEqual(arc["end_angle10"], arc["end_angle"])
            self.assertEqual(arc["val"], 100)
            self.assertFalse(arc["adjustable"])
        lines = [o for o in render.objects if o.get("obj") == "line"]
        self.assertEqual(len(lines), 2)
        backing, needle = lines  # backing is drawn first so the core paints on top
        self.assertEqual(backing["line_color"], layout.GAUGE_NEEDLE_BACKING_COLOR)
        self.assertEqual(needle["line_color"], layout.GAUGE_NEEDLE_COLOR)
        self.assertEqual(needle["line_color"], "#FFFFFF")
        self.assertEqual(backing["line_color"], "#111827")
        # Wider than the old hairline (arc_size // 28) and edged in a darker stroke.
        self.assertGreater(needle["line_width"], max(2, arcs[0]["w"] // 28))
        self.assertEqual(backing["line_width"], needle["line_width"] + 4)
        self.assertLessEqual(backing["line_width"], arcs[0]["line_width"] + 4)
        self.assertEqual(backing["points"], needle["points"])
        self.assertEqual(needle["auto_size"], 0)
        self.assertEqual(backing["auto_size"], 0)
        self.assertEqual(needle["y_invert"], 0)
        self.assertEqual(backing["y_invert"], 0)
        self.assertEqual(needle["line_rounded"], 1)
        self.assertEqual(backing["line_rounded"], 1)
        # No widget box chrome — that would paint a rectangle, not a stroke halo.
        for line in lines:
            self.assertEqual(line["outline_width"], 0)
            self.assertEqual(line["shadow_width"], 0)
            self.assertEqual(line["bg_opa"], 0)
        label = next(o for o in render.objects if o.get("obj") == "label" and o.get("align") == "center")
        self.assertEqual(label["text"], "72%")
        self.assertLess(render.objects.index(backing), render.objects.index(needle))
        self.assertLess(render.objects.index(needle), render.objects.index(label))
        target = render.gauge_map["sensor.waste"][0]
        self.assertEqual(needle["points"], layout.gauge_needle_points(
            target.center_x, target.center_y, target.inner_radius, target.outer_radius, 72, 0, 100,
        ))
        # Hub sits on the pivot; the tip's round cap reaches the band's outer rim.
        self.assertEqual(needle["points"][0], [round(target.center_x), round(target.center_y)])
        tip = needle["points"][1]
        reach = math.hypot(tip[0] - target.center_x, tip[1] - target.center_y)
        self.assertAlmostEqual(reach, target.outer_radius, delta=0.6)
        self.assertGreater(reach + backing["line_width"] / 2, target.center_x - 1)
        self.assertIsNone(target.arc_id)
        self.assertEqual(target.needle_id, needle["id"])
        self.assertEqual(target.backing_id, backing["id"])

    def test_severity_objects_stay_inside_the_tile_id_budget(self):
        render = self._render(self._litter_tile())
        base = layout.tile_base_id(0)
        ids = [o["id"] for o in render.objects]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(base <= i <= base + layout.TILE_ID_BUDGET - 1 for i in ids))
        self.assertLessEqual(len(ids), layout.TILE_ID_BUDGET)
        self.assertEqual(max(ids), base + layout.GAUGE_NEEDLE_BACKING_ID_OFFSET)
        tiles = [
            {"id": f"t{i}", "type": "gauge", "entity_id": "sensor.waste",
             "row": 0, "col": 0, "severity": {"green": 0, "yellow": 50, "red": 80},
             "gauge_style": "arc"}
            for i in range(layout.MAX_TILES_PER_PAGE)
        ]
        full = layout.render_tile_page(
            2, {"columns": 3, "rows": 2, "tiles": tiles}, self.lookup, layout.option_page_allocator(50),
        )
        self.assertLess(max(o["id"] for o in full.objects), 193)

    def test_inverted_thresholds_render_red_then_green(self):
        self.states["sensor.waste"] = fake_state("4", unit_of_measurement="in")
        render = self._render({
            "id": "t1", "type": "gauge", "entity_id": "sensor.waste", "row": 0, "col": 0,
            "min": 0, "max": 18, "severity": {"red": 0, "yellow": 3, "green": 10},
            "gauge_style": "arc",
        })
        arcs = [o for o in render.objects if o.get("obj") == "arc"]
        self.assertEqual([a["line_color"] for a in arcs], [
            layout.GAUGE_SEVERITY_COLORS["red"],
            layout.GAUGE_SEVERITY_COLORS["yellow"],
            layout.GAUGE_SEVERITY_COLORS["green"],
        ])
        self.assertEqual(arcs[0]["start_angle"], 135)
        self.assertEqual(arcs[-1]["end_angle"], 45)
        label = next(o for o in render.objects if o.get("obj") == "label" and o.get("align") == "center")
        self.assertEqual(label["text"], "4in")

    def test_unavailable_parks_the_needle_and_shows_dashes(self):
        self.states["sensor.waste"] = fake_state("unavailable")
        render = self._render(self._litter_tile())
        lines = [o for o in render.objects if o.get("obj") == "line"]
        target = render.gauge_map["sensor.waste"][0]
        parked = layout.gauge_needle_points(
            target.center_x, target.center_y, target.inner_radius, target.outer_radius, 0, 0, 100,
        )
        self.assertEqual(len(lines), 2)
        for line in lines:
            self.assertEqual(line["points"], parked)
        label = next(o for o in render.objects if o.get("obj") == "label" and o.get("align") == "center")
        self.assertEqual(label["text"], "--")

    def test_missing_severity_keeps_the_single_arc(self):
        render = self._render({
            "id": "t1", "type": "gauge", "entity_id": "sensor.waste", "row": 0, "col": 0,
            "min": 0, "max": 100, "gauge_style": "arc",
        })
        arcs = [o for o in render.objects if o.get("obj") == "arc"]
        self.assertEqual(len(arcs), 1)
        self.assertNotIn("line", {o.get("obj") for o in render.objects})
        self.assertEqual(arcs[0]["arc_color"], layout.DARK_PALETTE["gauge_arc"])
        self.assertEqual(arcs[0]["val"], 72)
        target = render.gauge_map["sensor.waste"][0]
        self.assertEqual(target.arc_id, arcs[0]["id"])
        self.assertIsNone(target.needle_id)
        self.assertIsNone(target.backing_id)

    def test_live_update_moves_the_needle_and_the_label(self):
        render = self._render(self._litter_tile())
        target = render.gauge_map["sensor.waste"][0]
        low_updates = layout.gauge_live_updates(target, fake_state("40", unit_of_measurement="%"))
        high_updates = layout.gauge_live_updates(target, fake_state("90", unit_of_measurement="%"))
        low = dict(low_updates)
        high = dict(high_updates)
        points_key = f"p2b{target.needle_id}.points"
        backing_key = f"p2b{target.backing_id}.points"
        text_key = f"p2b{target.label_id}.text"
        # Backing moves first, then the core, so the outline and the bright stroke stay paired.
        self.assertEqual([key for key, _payload in low_updates], [backing_key, points_key, text_key])
        self.assertEqual(set(low), {backing_key, points_key, text_key})
        self.assertEqual(low[backing_key], low[points_key])
        self.assertEqual(high[backing_key], high[points_key])
        self.assertEqual(low[text_key], "40%")
        self.assertEqual(high[text_key], "90%")
        self.assertNotEqual(low[points_key], high[points_key])
        self.assertEqual(
            json.loads(high[points_key]),
            layout.gauge_needle_points(
                target.center_x, target.center_y, target.inner_radius, target.outer_radius, 90, 0, 100,
            ),
        )
        unavailable_updates = layout.gauge_live_updates(target, fake_state("unavailable"))
        unavailable = dict(unavailable_updates)
        self.assertEqual(unavailable[text_key], "--")
        parked = layout.gauge_needle_points(
            target.center_x, target.center_y, target.inner_radius, target.outer_radius, 0, 0, 100,
        )
        self.assertEqual(json.loads(unavailable[points_key]), parked)
        self.assertEqual(json.loads(unavailable[backing_key]), parked)
        self.assertEqual(
            [key for key, _payload in unavailable_updates],
            [backing_key, points_key, text_key],
        )

    def test_live_update_plain_gauge_still_publishes_arc_val(self):
        render = self._render({
            "id": "t1", "type": "gauge", "entity_id": "sensor.waste", "row": 0, "col": 0,
            "min": 0, "max": 100, "gauge_style": "arc",
        })
        target = render.gauge_map["sensor.waste"][0]
        updates = dict(layout.gauge_live_updates(target, fake_state("72", unit_of_measurement="%")))
        self.assertEqual(float(updates[f"p2b{target.arc_id}.val"]), 72)
        self.assertEqual(updates[f"p2b{target.label_id}.text"], "72%")
        self.assertFalse(any(key.endswith(".points") for key in updates))


class PoopGaugeTests(unittest.TestCase):
    def setUp(self):
        self.states = {
            "sensor.zander_waste": fake_state("72", friendly_name="Zander Litter", unit_of_measurement="%"),
            "sensor.temp": fake_state("72", friendly_name="Hall Temp", unit_of_measurement="°F"),
        }

    def lookup(self, entity_id):
        return self.states.get(entity_id)

    def _render(self, tile, columns=3, rows=2):
        page = {"columns": columns, "rows": rows, "tiles": [tile]}
        return layout.render_tile_page(2, page, self.lookup, layout.option_page_allocator(50))

    def _litter(self, **extra):
        tile = {
            "id": "litter", "type": "gauge", "entity_id": "sensor.zander_waste",
            "row": 0, "col": 0, "min": 0, "max": 100,
        }
        tile.update(extra)
        return tile

    def test_litter_entity_uses_poop_without_renaming_it(self):
        normalized = layout.normalize_tile(self._litter())
        self.assertEqual(normalized["entity_id"], "sensor.zander_waste")
        self.assertEqual(normalized["gauge_style"], "poop")
        render = self._render(self._litter())
        for obj in render.objects:
            json.dumps(obj)
        self.assertNotIn("arc", {o.get("obj") for o in render.objects})
        images = [o for o in render.objects if o.get("obj") == "img"]
        self.assertEqual(len(images), 2)
        grey, brown = images
        self.assertEqual(grey["src"], layout.poop_local_src("grey", grey["w"]))
        self.assertEqual(brown["src"], layout.poop_local_src("brown", brown["w"]))
        self.assertTrue(grey["src"].startswith("L:/d480_poop_grey_"))
        self.assertLessEqual(len(grey["src"]) - len("L:/"), 31)
        assets = layout.poop_assets_for_objects(render.objects)
        self.assertEqual(set(assets), {
            grey["src"].removeprefix("L:/"),
            brown["src"].removeprefix("L:/"),
        })
        self.assertTrue(all(blob.startswith(b"\x89PNG") for blob in assets.values()))
        self.assertEqual(grey["auto_size"], 0)
        self.assertEqual(grey["zoom"], 256)
        self.assertEqual(brown["w"], grey["w"])
        self.assertLess(brown["h"], grey["h"])
        self.assertEqual(brown["y"], grey["y"] + (grey["h"] - brown["h"]))
        self.assertEqual(brown["offset_y"], -(grey["h"] - brown["h"]))
        self.assertFalse(brown["hidden"])
        label = next(o for o in render.objects if o.get("id") == layout.tile_base_id(0) + layout.POOP_VALUE_ID_OFFSET)
        self.assertEqual(label["text"], "72%")
        self.assertEqual(label["text_font"], layout.BATTERY_PCT_FONT)
        card = next(o for o in render.objects if o.get("id") == layout.tile_base_id(0) + 1)
        # 72 is in the default yellow band (50 inclusive up to 75).
        self.assertEqual(card["bg_color"], layout.GAUGE_SEVERITY_COLORS["yellow"])
        self.assertEqual(label["text_color"], layout.POOP_LEVEL_TEXT)
        self.assertGreaterEqual(grey["x"], card["x"])
        self.assertLessEqual(grey["x"] + grey["w"], card["x"] + card["w"])
        self.assertGreaterEqual(grey["y"], card["y"])
        self.assertLessEqual(grey["y"] + grey["h"], card["y"] + card["h"])
        self.assertLessEqual(label["y"] + label["h"], grey["y"])

    def test_explicit_arc_on_a_litter_entity_stays_an_arc(self):
        render = self._render(self._litter(gauge_style="arc"))
        self.assertTrue(any(o.get("obj") == "arc" for o in render.objects))
        self.assertFalse(any(o.get("obj") == "img" for o in render.objects))

    def test_explicit_poop_style_on_any_gauge(self):
        render = self._render({
            "id": "t1", "type": "gauge", "entity_id": "sensor.temp", "row": 0, "col": 0,
            "min": 0, "max": 100, "gauge_style": "poop",
        })
        self.assertIn("sensor.temp", render.gauge_map)
        self.assertTrue(render.gauge_map["sensor.temp"][0].poop_size)

    def test_objects_stay_inside_the_tile_id_budget(self):
        render = self._render(self._litter())
        base = layout.tile_base_id(0)
        ids = [o["id"] for o in render.objects]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(base <= i <= base + layout.TILE_ID_BUDGET - 1 for i in ids))
        self.assertLessEqual(max(ids), base + layout.POOP_VALUE_ID_OFFSET)
        self.assertLess(max(ids), base + layout.GAUGE_NEEDLE_BACKING_ID_OFFSET)

    def test_default_thresholds_are_red_from_75_yellow_from_50(self):
        self.assertEqual(layout.POOP_DEFAULT_RED_PCT, 75)
        self.assertEqual(layout.POOP_DEFAULT_YELLOW_PCT, 50)
        neutral = layout.DARK_PALETTE["tile_bg"]
        def color(state):
            return layout.poop_background_color(state, 0, 100, None, neutral)[0]
        self.assertEqual(color(fake_state("49")), layout.GAUGE_SEVERITY_COLORS["green"])
        self.assertEqual(color(fake_state("50")), layout.GAUGE_SEVERITY_COLORS["yellow"])
        self.assertEqual(color(fake_state("74")), layout.GAUGE_SEVERITY_COLORS["yellow"])
        self.assertEqual(color(fake_state("75")), layout.GAUGE_SEVERITY_COLORS["red"])
        self.assertEqual(color(fake_state("100")), layout.GAUGE_SEVERITY_COLORS["red"])
        self.assertEqual(color(fake_state("0")), layout.GAUGE_SEVERITY_COLORS["green"])
        self.assertEqual(color(fake_state("unavailable")), neutral)

    def test_configured_severity_overrides_the_default_thresholds(self):
        # The severity-gauge example for a waste drawer is yellow from 50, red from 80.
        severity = {"green": 0, "yellow": 50, "red": 80}
        neutral = layout.DARK_PALETTE["tile_bg"]
        def color(state):
            return layout.poop_background_color(state, 0, 100, severity, neutral)[0]
        self.assertEqual(color(fake_state("49")), layout.GAUGE_SEVERITY_COLORS["green"])
        self.assertEqual(color(fake_state("72")), layout.GAUGE_SEVERITY_COLORS["yellow"])
        self.assertEqual(color(fake_state("79")), layout.GAUGE_SEVERITY_COLORS["yellow"])
        self.assertEqual(color(fake_state("80")), layout.GAUGE_SEVERITY_COLORS["red"])

    def test_live_update_moves_the_fill_and_the_background(self):
        render = self._render(self._litter())
        target = render.gauge_map["sensor.zander_waste"][0]
        low = dict(layout.gauge_live_updates(target, fake_state("40", unit_of_measurement="%")))
        high = dict(layout.gauge_live_updates(target, fake_state("90", unit_of_measurement="%")))
        prefix = f"p2b{target.brown_id}"
        self.assertEqual(low[f"p2b{target.label_id}.text"], "40%")
        self.assertEqual(high[f"p2b{target.label_id}.text"], "90%")
        self.assertNotEqual(low[f"{prefix}.h"], high[f"{prefix}.h"])
        self.assertNotEqual(low[f"{prefix}.offset_y"], high[f"{prefix}.offset_y"])
        self.assertEqual(low[f"p2b{target.card_id}.bg_color"], layout.GAUGE_SEVERITY_COLORS["green"])
        self.assertEqual(high[f"p2b{target.card_id}.bg_color"], layout.GAUGE_SEVERITY_COLORS["red"])
        self.assertEqual(high[f"p2b{target.label_id}.text_color"], layout.POOP_LEVEL_TEXT)
        self.assertEqual(high[f"p2b{target.title_id}.text_color"], layout.POOP_LEVEL_TEXT)
        window = layout.poop_fill_window(target.poop_y, target.poop_size, 90)
        self.assertEqual(high[prefix + ".y"], str(window["y"]))
        self.assertEqual(high[prefix + ".h"], str(window["h"]))
        self.assertEqual(high[prefix + ".offset_y"], str(window["offset_y"]))
        self.assertEqual(high[prefix + ".hidden"], "0")
        unavailable = dict(layout.gauge_live_updates(target, fake_state("unavailable")))
        self.assertEqual(unavailable[f"p2b{target.label_id}.text"], "--")
        self.assertEqual(unavailable[f"{prefix}.hidden"], "1")
        self.assertEqual(unavailable[f"p2b{target.card_id}.bg_color"], layout.DARK_PALETTE["tile_bg"])
        self.assertFalse(any(key.endswith(".points") or key.endswith(".val") for key in high))

    def test_zero_percent_hides_the_brown_and_stays_green(self):
        self.states["sensor.zander_waste"] = fake_state("0", unit_of_measurement="%")
        render = self._render(self._litter())
        brown = next(o for o in render.objects if o.get("id") == layout.tile_base_id(0) + layout.POOP_BROWN_ID_OFFSET)
        self.assertTrue(brown["hidden"])
        card = next(o for o in render.objects if o.get("id") == layout.tile_base_id(0) + 1)
        self.assertEqual(card["bg_color"], layout.GAUGE_SEVERITY_COLORS["green"])

    def test_friendly_name_litter_selects_poop_without_a_waste_entity_id(self):
        self.states["sensor.drawer_1"] = fake_state("98", friendly_name="Cat litter drawer", unit_of_measurement="%")
        render = self._render({
            "id": "t1", "type": "gauge", "entity_id": "sensor.drawer_1", "row": 0, "col": 0,
            "min": 0, "max": 100,
        })
        self.assertEqual(render.gauge_map["sensor.drawer_1"][0].poop_size > 0, True)
        label = next(o for o in render.objects if o.get("text_font") == layout.BATTERY_PCT_FONT)
        self.assertEqual(label["text"], "98%")
        card = next(o for o in render.objects if o.get("id") == layout.tile_base_id(0) + 1)
        self.assertEqual(card["bg_color"], layout.GAUGE_SEVERITY_COLORS["red"])

    def test_png_is_a_transparent_pile_in_brown_and_grey(self):
        import io
        from PIL import Image
        brown = layout.render_poop_png("brown", 80)
        grey = layout.render_poop_png("grey", 80)
        self.assertTrue(brown.startswith(b"\x89PNG"))
        self.assertTrue(grey.startswith(b"\x89PNG"))
        brown_img = Image.open(io.BytesIO(brown)).convert("RGBA")
        grey_img = Image.open(io.BytesIO(grey)).convert("RGBA")
        self.assertEqual(brown_img.size, (80, 80))

        def rgba_pixels(img):
            raw = img.tobytes()
            return [raw[i:i + 4] for i in range(0, len(raw), 4)]

        brown_px = rgba_pixels(brown_img)
        grey_px = rgba_pixels(grey_img)
        self.assertEqual([px[3] for px in brown_px], [px[3] for px in grey_px])
        self.assertEqual(brown_px[0][3], 0)
        # Bottom-center of the pile is opaque body color, not the face.
        sample = 80 * 70 + 40
        self.assertGreater(brown_px[sample][3], 200)
        self.assertGreater(brown_px[sample][0], brown_px[sample][2] + 20)
        self.assertGreater(grey_px[sample][3], 200)
        self.assertLess(abs(grey_px[sample][0] - grey_px[sample][1]), 12)
        self.assertNotEqual(brown_px[sample][:3], grey_px[sample][:3])
        face = [px for px in brown_px if px[3] > 200 and max(px[:3]) < 80]
        self.assertGreater(len(face), 10)
        # Same bytes come back from the cache.
        self.assertIs(layout.render_poop_png("brown", 80), brown)


if __name__ == "__main__":
    unittest.main()
