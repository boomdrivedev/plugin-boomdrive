# plugin-boomdrive

plugin-boomdrive is the core Boomdrive plugin `boomdrive`: the policy
library, the flume kinds that run no tool's own program, and the skill by
which each agent draws. It gives
the family's five test policy presets, `boomdrive/prototype` for a system that
only its makers use, `boomdrive/early-access`, `boomdrive/production` for a
system that people rely on, `boomdrive/maintenance` and `boomdrive/regulated`,
each a policy that a repository's policy file extends as
`boomdrive/<preset>@<version>`, at this repository's tag
(`the-policy-library-is-the-core-plugin-boomdrive-in-a-repository-of-its-own`,
`a-preset-is-a-policy-that-a-repository-extends`). Boom alone reads a
policy, with `boom policy check`, and the policy format is a schema of
the cloud's set, so the library holds no schema
(`boom-checks-each-policy-and-the-format-is-a-schema-of-the-clouds-set`).
It runs no program of a tool, so it is a repository of its own, made
from the plugin template
(`a-plugin-that-runs-its-tools-program-lives-in-the-tools-repository`).
Each part lies in a folder named for the tool that reads it, and the
plugin holds no manifest
(`a-plugin-gives-each-part-under-a-name-one-tool-owns`): its presets are
Boom's, in `boom/presets/<name>.toml`, its kinds are flume's, in
`flume/kinds/<kind>@<version>/`, and its skill is each agent's, in
`skills/drawing-diagrams/`. It holds no schema, and no script but the
skill's programs. A
preset stays byte for byte as a person signed it, so treefmt passes it over.

The kinds are `boomdrive/research` and `boomdrive/ruling`
(`a-kind-lies-with-the-tool-whose-program-it-runs-else-in-the-core-plugin`).
Whoever writes a kind's next version takes the shared text on how an agent
asks a person, `prompts/how-to-ask.md`, word for word as it stands then
(`a-question-has-one-form-in-each-store-and-on-each-page`).
`prompts/` holds the text that the kinds share, and no tool reads it.
A change to a published kind's `kind.toml` or prompt is a new version, in
a folder of its own: flume refuses a locked version whose content changed
(`a-kinds-content-matches-its-locks-hash-at-each-launch`).

What the plugin teaches an agent is behavior that its users meet, so a change
of it is an OpenSpec change, in `openspec/`. What stood here before the first
change has no spec: a change writes the specs of what it changes alone.

The skill is the one guide by which an agent draws
(`each-diagram-that-an-agent-draws-follows-the-one-guide`). This repository
is public: an example shows the made-up bakery of `bakery/`, never a real
case, and a project's own symbols, ours among them, stay in that project's
repository. After a change of `symbols.mjs`, the style, a drawing or
`bakery/things.json`, write the symbols and the pictures again with the
programs, as `SKILL.md` says; `DRAWING_MODULES` is set in the shell. A new
font, icon set or package goes into the README's table with its licence.

## The design

The plugin's design is in Boom. Its narrative is
`how-a-drive-sets-its-test-policy`: `boom show
how-a-drive-sets-its-test-policy` gives it with each claim that it
includes, and `boom page how-a-drive-sets-its-test-policy` serves it for
a person to read. Start from
`the-policy-library-is-the-core-plugin-boomdrive-in-a-repository-of-its-own`,
`a-preset-is-a-policy-that-a-repository-extends`,
`boom-checks-each-policy-and-the-format-is-a-schema-of-the-clouds-set`
and `the-recommended-policy-gives-three-risk-tiers`. What this
repository pins is
`a-plugin-ships-only-its-own-program-and-a-repository-pins-each-other-tool`:
the tools its own gate runs, and no other. Where this repository and Boom
disagree, Boom wins. The plugin's own work comes through Flume.

## The family

**The family.** This plugin works with the tools of the Boomdrive
family: sluice (the merge queue), flume (places and their agents),
Boomdrive (the runner), Rollway, timber, weir and boom. Each tool's
claims are in Boom, `boom query --repository <tool>`. Before designing
or fixing a behavior here, look at how the related tools do the same
thing, in their code and their claims: readiness, configuration,
credentials, retries, what a place is. Where two tools do one thing,
reconcile them into one design with one owner the others call or cite,
and say so in the design. Never fix one tool alone when the cause is
that the tools differ.

## Rules and decisions

The plugin's rules and decisions are claims in Boom, and nowhere else.
This repository keeps no decision records and no rule pages. Before you
change a file, read the claims that bind it:
`boom query --path plugin-boomdrive:<file>`.
`boom query --repository plugin-boomdrive` gives every claim that stands
for the plugin, and `boom search <words>` finds a claim by its words.
Only an accepted version binds work.

A design or a commit that relies on a claim names it. One that departs
from a claim names it and says why. Propose each new rule or decision
to Boom as a claim, with `boom propose`, naming its provenance. A change
to a rule or a decision is a new version of the claim that covers it,
which amends the version that it replaces. The claim stays proposed
until a person accepts it in Boom.

## Checks

Every tool runs through the shell, one command at a time:
`devenv shell -- <command>`, and every build, check and test through
sluice, `sluice exec main -- <command>`, which runs it in devenv's
environment
(`every-build-and-test-of-an-agent-counts-in-its-hosts-room`). moon
runs the checks, tagged by layer (`.moon/workspace.yml`).
`.config/sluice.toml` requires `#check-static` alone of every branch,
for the projects a candidate affects: no test runs in a gate (the user,
2026-12-03).

| tag | what | who requires it |
|---|---|---|
| `check-static` | the root's format (treefmt, each formatter `treefmt.nix` configures) and lint (statix over the Nix); the tests' format and lint (ruff) and type check (mypy); the skill's programs' format and lint (biome) and type check (tsc) | main and `bolt/*` |
| `check-fast` | the same, and the tests of the presets, of the kinds, which read each package through weir, and of the skill's programs, which run them with Node | no gate |

Run the gate's checks through sluice, so the agents on this host take
turns under its bound: once your work is committed, `sluice exec main`
for the gate's checks, and `sluice exec main -- moon run root:<task>`
for one task. Then submit. `.moon/workspace.yml` lists the projects,
`root`, `drawing-diagrams` (`skills/drawing-diagrams/`, the skill's
programs) and `tests` (`tests/`, the tests of `boom/presets/`, of
`flume/kinds/` and of those programs): a folder of
the plugin's becomes a project of its own once it holds code with checks
of its own.
`sluice exec main -- moon run :#check-static` runs what the gate
requires (`every-build-and-test-of-an-agent-counts-in-its-hosts-room`).

## Commits

Stage by pathspec and commit the paths you wrote: `git add <paths>`, then
`git commit -m "<subject>" -- <paths>`. Never `-a`, never `add .`.
Conventional Commits subjects, scope the part of the tree touched; the
commit-msg hook refuses any other.
