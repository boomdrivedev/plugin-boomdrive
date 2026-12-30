"""The packages of flume/kinds/, as flume reads them on a host.

Each is read through weir, the reader that flume uses, run from PATH. weir
check lists each kind and each stage's shape, and nothing of a kind's other
keys or agents, so the tests read each kind.toml beside it. A prompt is found
by its path, and no test reads its words (no-task-reads-markdown).
"""

import subprocess
import tomllib
import unittest
from pathlib import Path
from typing import Any

SOURCE = Path(__file__).resolve().parent.parent / "flume" / "kinds"

# What an elaboration's stage starts with, in the order of
# a-stage-that-plans-holds-the-context-and-a-stage-that-builds-from-a-plan-holds-the-plan.
CONTEXT = [
    "goals",
    {
        "from": "boom",
        "of": "repository",
        "kinds": ["invariant", "decision", "assumption"],
    },
    "intent",
    "brief",
]
# Its agent runs in full (no-agent-stops-at-a-prompt-no-member-sees), names no
# model, and sets the window of a stage that judges or talks.
AGENTS = [
    {
        "mode": "full",
        "context": CONTEXT,
        "programs": {"claude": {"settings": {"autoCompactWindow": 600000}}},
    }
]
# Each kind whole, so a key that flume's form lacks, such as `hibernates` or a
# `context` beside a stage's prompt, fails the comparison.
EXPECTED: dict[str, dict[str, Any]] = {
    "research@6": {
        "version": 6,
        "branch": "research",
        "starts_unready": True,
        "lands": False,
        "stages": [
            {
                "name": "talk",
                "prompt": "prompts/talk.md",
                "policy": "manual",
                "deliverables": ["claims"],
                "hibernate": True,
                "agents": AGENTS,
            }
        ],
    },
    "ruling@9": {
        "version": 9,
        "branch": "ruling",
        "starts_unready": True,
        "lands": False,
        "stages": [
            {
                "name": "rule",
                "prompt": "prompts/rule.md",
                "policy": "manual",
                "deliverables": ["claims"],
                "agents": AGENTS,
            }
        ],
    },
}
# What weir check lists of each: the kind, then its stage, which delivers
# claims and ends on the person's answer.
LISTED = {
    "research@6": ["research@6", "talk: claims, manual"],
    "ruling@9": ["ruling@9", "rule: claims, manual"],
}


class Kinds(unittest.TestCase):
    def test_the_source_holds_research_and_ruling_and_no_other_entry(self) -> None:
        self.assertEqual(sorted(p.name for p in SOURCE.iterdir()), sorted(EXPECTED))

    def test_each_package_declares_the_one_kind_that_its_folder_names(self) -> None:
        for folder, kind in EXPECTED.items():
            with self.subTest(folder):
                name = folder.split("@")[0]
                declared = tomllib.loads((SOURCE / folder / "kind.toml").read_text())
                self.assertEqual(declared, {"kinds": {name: kind}})

    def test_weir_reads_each_package(self) -> None:
        for folder, listed in LISTED.items():
            with self.subTest(folder):
                run = subprocess.run(
                    ["weir", "check", SOURCE / folder / "kind.toml"],
                    capture_output=True,
                    text=True,
                    check=False,
                )
                self.assertEqual(run.returncode, 0, run.stderr)
                self.assertEqual(
                    [line.strip() for line in run.stdout.splitlines()], listed
                )

    def test_each_package_holds_its_prompts(self) -> None:
        # a-package-holds-one-kind-whole-and-refers-to-nothing-outside-itself
        for folder, kind in EXPECTED.items():
            for stage in kind["stages"]:
                with self.subTest(folder, stage=stage["name"]):
                    prompt = (SOURCE / folder / stage["prompt"]).resolve()
                    self.assertTrue(prompt.is_file())
                    self.assertTrue(prompt.is_relative_to(SOURCE / folder))


if __name__ == "__main__":
    unittest.main()
