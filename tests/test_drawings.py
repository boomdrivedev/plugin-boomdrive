"""The skill drawing-diagrams, as an agent uses it: its programs, run with Node.

The packages come from DRAWING_MODULES, which devenv.nix sets. No test reads
SKILL.md (no-task-reads-markdown).
"""

import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest
import xml.etree.ElementTree as ET
from collections.abc import Iterator
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent / "skills" / "drawing-diagrams"
BAKERY = SKILL / "bakery"
EXAMPLES = sorted(p for p in BAKERY.glob("*.d2") if not p.name.startswith("_"))
CHROME = [
    Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
    Path("/opt/google/chrome/chrome"),
]


def classes(file: Path) -> set[str]:
    """The names of the classes that a file of D2 declares."""
    return set(re.findall(r"^  ([\w-]+): \{", file.read_text(), re.MULTILINE))


def node(program: str, *args: str | Path) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["node", SKILL / program, *args], capture_output=True, text=True, check=False
    )


# What an SVG holds and does not paint where it stands.
UNPAINTED = {"clipPath", "defs", "marker", "mask", "pattern", "style"}
Box = tuple[float, float, float, float, str]


def luminance(colour: str) -> float:
    """The relative luminance of a colour, as WCAG 2 gives it."""
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", colour):
        raise ValueError(f"no colour that this test can read: {colour!r}")
    parts = [int(colour[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    red, green, blue = (
        p / 12.92 if p <= 0.04045 else ((p + 0.055) / 1.055) ** 2.4 for p in parts
    )
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue


def contrast(one: str, other: str) -> float:
    """How far two colours stand apart, from 1 to 21, as WCAG 2 gives it."""
    low, high = sorted((luminance(one), luminance(other)))
    return (high + 0.05) / (low + 0.05)


def words(picture: str) -> Iterator[tuple[str, str, str]]:
    """Each text of a picture that draw.mjs wrote, its colour and its ground's.

    The ground is the last shape painted before the text that lies behind it. A
    colour of the picture's own CSS stands above the one in the element.
    """
    root = ET.fromstring(picture)
    theme = dict(re.findall(r"\.(fill-\w+)\{fill:([^;}]+)", picture))
    second = re.search(r"\.md-text:not\(\.text-bold\)\{fill:([^!;}]+)", picture)
    painted: list[Box] = []

    def walk(at: ET.Element, left: float, top: float) -> Iterator[tuple[str, str, str]]:
        tag = at.tag.rpartition("}")[2]
        if tag in UNPAINTED:
            return
        if tag == "foreignObject":
            raise ValueError("words that this test cannot read: foreignObject")
        names = at.get("class", "").split()
        fill = next((theme[n] for n in names if n in theme), at.get("fill"))
        x, y = left + float(at.get("x", 0)), top + float(at.get("y", 0))
        if tag == "svg":
            view = [float(n) for n in at.get("viewBox", "0 0 0 0").split()]
            left, top = x - view[0], y - view[1]
        elif tag == "text":
            if second and "md-text" in names and "text-bold" not in names:
                fill = second[1]
            y -= 4  # y is the line that the letters stand on.
            ground = [
                colour
                for x1, y1, x2, y2, colour in painted
                if x1 <= x <= x2 and y1 <= y <= y2
            ]
            yield "".join(at.itertext()), fill or "", ground[-1] if ground else ""
        elif tag in ("rect", "path") and fill not in ("none", "transparent"):
            if tag == "rect":
                size = float(at.get("width", 0)), float(at.get("height", 0))
                box = (x, y, x + size[0], y + size[1])
            else:
                points = [float(n) for n in re.findall(r"-?[\d.]+", at.get("d", ""))]
                across, down = points[::2], points[1::2]
                box = (
                    left + min(across),
                    top + min(down),
                    left + max(across),
                    top + max(down),
                )
            painted.append((*box, fill or ""))
        for child in at:
            yield from walk(child, left, top)

    yield from walk(root, 0, 0)


class Drawings(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.repository = Path(folder.name).resolve()
        (self.repository / ".git").mkdir()
        self.diagrams = self.repository / "diagrams"
        self.diagrams.mkdir()

    def things(self, things: dict[str, list[str]]) -> None:
        (self.diagrams / "things.json").write_text(json.dumps(things))

    def drawing(self, kind: str, folder: Path | None = None) -> Path:
        file = (folder or self.diagrams) / "one.d2"
        file.write_text(
            "...@_style\n...@_project\n"
            f"one: |md\n  **One**  \n  A thing\n| {{class: {kind}}}\n"
        )
        return file

    def test_each_example_uses_only_classes_that_the_guide_or_the_bakery_has(
        self,
    ) -> None:
        known = set[str]().union(
            *(
                classes(file)
                for file in (
                    SKILL / "_style.d2",
                    SKILL / "_symbols.d2",
                    BAKERY / "_project.d2",
                )
            )
        )
        self.assertTrue(EXAMPLES)
        for file in EXAMPLES:
            with self.subTest(file.name):
                used = re.findall(r"class: (?:\[([^\]]+)\]|([\w-]+))", file.read_text())
                names = {
                    n.strip() for many, one in used for n in (many or one).split(";")
                }
                self.assertLessEqual(names, known)

    def test_the_symbols_are_what_symbols_mjs_writes(self) -> None:
        copy = self.repository / "skill"
        shutil.copytree(SKILL, copy)
        for args, written in (
            ([], "_symbols.d2"),
            ([copy / "bakery"], "bakery/_project.d2"),
        ):
            with self.subTest(written):
                (copy / written).unlink()
                subprocess.run(["node", copy / "symbols.mjs", *args], check=True)
                self.assertEqual(
                    (copy / written).read_text(), (SKILL / written).read_text()
                )

    def test_each_picture_is_what_draw_mjs_draws(self) -> None:
        copy = self.repository / "bakery"
        copy.mkdir()
        for file in [*EXAMPLES, BAKERY / "things.json", BAKERY / "_project.d2"]:
            shutil.copy(file, copy)
        run = node("draw.mjs", *(copy / file.name for file in EXAMPLES))
        self.assertEqual(run.returncode, 0, run.stderr)
        for file in EXAMPLES:
            for tail in (".svg", ".dark.svg"):
                name = file.stem + tail
                with self.subTest(name):
                    # The bytes alone: a difference of two pictures is no text to read.
                    same = (copy / name).read_bytes() == (BAKERY / name).read_bytes()
                    self.assertTrue(same)

    def test_each_word_of_a_dark_picture_stands_out_from_its_ground(self) -> None:
        for file in EXAMPLES:
            picture = file.with_suffix(".dark.svg").read_text()
            found = list(words(picture))
            with self.subTest(file.name):
                self.assertTrue(found)
                self.assertEqual(len(found), len(re.findall(r"<text\b", picture)))
            for word, colour, ground in found:
                with self.subTest(file.name, word=word):
                    self.assertGreaterEqual(contrast(colour, ground), 4.5)

    def test_a_drawing_takes_its_repositorys_symbols(self) -> None:
        self.things({"kiln": ["flame", "red"]})
        run = node("symbols.mjs", self.diagrams)
        self.assertEqual(run.returncode, 0, run.stderr)
        deeper = self.repository / "docs" / "design"
        deeper.mkdir(parents=True)
        for file in (self.drawing("kiln"), self.drawing("kiln", deeper)):
            with self.subTest(file.relative_to(self.repository)):
                run = node("draw.mjs", file)
                self.assertEqual(run.returncode, 0, run.stderr)
                self.assertIn(".kiln>image", file.with_suffix(".svg").read_text())
                self.assertTrue(file.with_suffix(".dark.svg").is_file())

    def test_a_drawing_that_lies_elsewhere_takes_the_named_projects_symbols(
        self,
    ) -> None:
        self.things({"kiln": ["flame", "red"]})
        self.assertEqual(node("symbols.mjs", self.diagrams).returncode, 0)
        with tempfile.TemporaryDirectory() as elsewhere:
            file = self.drawing("kiln", Path(elsewhere))
            run = node("draw.mjs", "--project", self.diagrams, file)
            self.assertEqual(run.returncode, 0, run.stderr)
            self.assertIn(".kiln>image", file.with_suffix(".svg").read_text())

    def test_a_project_with_no_symbols_draws_with_those_of_every_system(self) -> None:
        file = self.drawing("person")
        run = node("draw.mjs", file)
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertTrue(file.with_suffix(".svg").is_file())

    def test_symbols_that_were_not_written_are_named(self) -> None:
        self.things({"kiln": ["flame", "red"]})
        run = node("draw.mjs", self.drawing("kiln"))
        self.assertEqual(run.returncode, 1)
        self.assertIn("symbols.mjs", run.stderr)

    def test_a_project_gives_no_name_of_the_guide_a_second_symbol(self) -> None:
        for name in ("person", "panel", "two words"):
            with self.subTest(name):
                self.things({name: ["flame", "red"]})
                run = node("symbols.mjs", self.diagrams)
                self.assertEqual(run.returncode, 1)
                self.assertIn(name, run.stderr)
                self.assertFalse((self.diagrams / "_project.d2").exists())

    def test_a_program_names_the_package_that_is_missing(self) -> None:
        run = subprocess.run(
            ["node", SKILL / "draw.mjs", self.drawing("person")],
            capture_output=True,
            text=True,
            check=False,
            env={**os.environ, "DRAWING_MODULES": str(self.repository)},
        )
        self.assertEqual(run.returncode, 1)
        self.assertIn("@d2lang/d2", run.stderr)

    @unittest.skipUnless(any(p.exists() for p in CHROME), "Google Chrome is not here")
    def test_no_word_of_an_example_runs_out_of_its_box(self) -> None:
        pictures = self.repository / "pictures"
        run = node("look.mjs", pictures, *EXAMPLES)
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertEqual(len(list(pictures.glob("*.png"))), 2 * len(EXAMPLES))


if __name__ == "__main__":
    unittest.main()
