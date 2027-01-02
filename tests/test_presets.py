"""The test policy presets of boom/presets/, as Python's tomllib reads them.

Each gives the library's three tiers, and each tier the same gates
(the-recommended-policy-gives-three-risk-tiers). What a gate may ask is the
policy format's to say, and Boom's to check
(boom-checks-each-policy-and-the-format-is-a-schema-of-the-clouds-set).
"""

import tomllib
import unittest
from pathlib import Path

PRESETS = Path(__file__).resolve().parent.parent / "boom" / "presets"

# a-preset-is-a-policy-that-a-repository-extends
NAMES = ["prototype", "early-access", "production", "maintenance", "regulated"]
FORMAT = 4
TIERS = ["low", "standard", "critical"]
GATES = ["submit", "bolt", "main", "beta", "stable", "deploy", "flaky"]


class Presets(unittest.TestCase):
    def test_the_library_holds_the_five_presets_and_no_other_entry(self) -> None:
        self.assertEqual(
            sorted(p.name for p in PRESETS.iterdir()),
            sorted(f"{name}.toml" for name in NAMES),
        )

    def test_each_preset_gives_every_tier_the_same_gates_in_format_4(self) -> None:
        for name in NAMES:
            with self.subTest(name):
                preset = tomllib.loads((PRESETS / f"{name}.toml").read_text())
                self.assertEqual(preset["format"], FORMAT)
                self.assertEqual(
                    {tier: sorted(gates) for tier, gates in preset["tier"].items()},
                    {tier: sorted(GATES) for tier in TIERS},
                )


if __name__ == "__main__":
    unittest.main()
