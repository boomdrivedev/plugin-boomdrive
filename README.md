# plugin-boomdrive
The core Boomdrive plugin

## boomdrive

This repository is the core Boomdrive plugin `boomdrive`, made from the
plugin template: the policy library, two kinds of work for flume, and the
skill by which an agent draws. It gives the family's five test policy
presets, each a policy that a repository's policy file extends as
`boomdrive/<preset>@<version>`, at this repository's tag. Each part lies
in a folder named for the tool that reads it. Boom's narrative
`how-a-drive-sets-its-test-policy` explains the design, with the claims
that it includes, among them
`the-policy-library-is-the-core-plugin-boomdrive-in-a-repository-of-its-own`,
`a-preset-is-a-policy-that-a-repository-extends`,
`boom-checks-each-policy-and-the-format-is-a-schema-of-the-clouds-set`,
`a-plugin-ships-only-its-own-program-and-a-repository-pins-each-other-tool`
and `a-plugin-that-runs-its-tools-program-lives-in-the-tools-repository`.

The presets lie in `boom/presets/`, each in policy format 4 with the tiers
`low`, `standard` and `critical`:

| Preset | For whom |
|---|---|
| `boomdrive/prototype` | Only the people who make it use it. |
| `boomdrive/early-access` | People outside try it and know that it changes. |
| `boomdrive/production` | People rely on it. |
| `boomdrive/maintenance` | People rely on it, and it is meant to get fixes alone. |
| `boomdrive/regulated` | Production, and an approval for each merge onto main. |

The kinds lie in `flume/kinds/`, each version a package of its own, and a
launch names one by its identity:

| Kind | What it does |
|---|---|
| `boomdrive/research@9` | Settles an open question: its agent reads widely, asks in one set what only the person can say, and proposes what it finds to Boom. |
| `boomdrive/ruling@12` | Drafts each rule that a person's words already state, and proposes them to Boom together. |

An older version stays in its folder, unchanged, for whoever locked it.
`prompts/how-to-ask.md` is the shared text on how an agent asks a person, and
a kind's next version takes it as it stands then.

They lie here since they run no tool's own program
(`a-kind-lies-with-the-tool-whose-program-it-runs-else-in-the-core-plugin`).
On a host, `~/.config/flume/sources/boomdrive.toml` gives the whole path
of this repository's `flume/kinds` as its `kinds_dir`, and
`flume kinds lock boomdrive/research@9` records the kind. The repository
that the work is in declares the source `boom`, as `[context.boom]` in its
`.config/flume.toml`.

`boomdrive/research@9` and `boomdrive/ruling@12` need a flume newer than
v0.73.0, or their agents can't ask: v0.73.0 has no `flume needs --set`. It
also passes over a stage's `context` with no word, and the agent then starts
without its brief.

Both run their agent in the mode `full`, which asks for no permission, and
both can read the web. Run them where that is acceptable. The older
`boomdrive/research@6` and `boomdrive/ruling@9` name no tool for the web, so
with a flume newer than v0.73.0 they can't read it.

Boom's own plugin brings the skills `boom:proposing-claims`, which both name,
and `boom:writing-narratives`, which `boomdrive/research@9` names too.

## How an agent draws

`skills/drawing-diagrams/` is a skill in the open Agent Skills format. It is
the one guide for each agent that draws a diagram
(`each-diagram-that-an-agent-draws-follows-the-one-guide`): the style, fourteen
types to start from, the symbols that every system has, and the programs that
draw a picture and look at it. `SKILL.md` says how to use it. Its examples all
show one made-up bakery. A project's own symbols stay in that project's
repository, in `diagrams/things.json`.

To install it, copy the folder `skills/drawing-diagrams/` to where your agent
looks for skills:

- for agents that Flume starts, the repository's own
  `.claude/skills/drawing-diagrams/`: they don't look in `~/.claude/skills/`;
- for a person's own Claude Code, `~/.claude/skills/drawing-diagrams/`.

Part 4 of `SKILL.md` then installs the packages that its programs load.

What it is made of, each with its licence:

| Part | Where it is | Licence |
|---|---|---|
| [IBM Plex Sans](https://github.com/IBM/plex) 3.006, four cuts, unchanged | copied to `fonts/`; each picture holds the letters that it uses | SIL Open Font License 1.1, in `fonts/OFL.txt`. It allows a copy with its licence beside it, and forbids to sell the font by itself |
| [Lucide](https://lucide.dev) 1.96.0, the icons | the icons in use, copied into `_symbols.d2`, `_project.d2` and the pictures; the rest is installed | ISC, and MIT for the icons that come from Feather, both in `LICENSE-lucide.txt` |
| [Simple Icons](https://simpleicons.org) 16.42.0, the brands | Stripe's mark, copied into the bakery's symbols and pictures; the rest is installed | CC0 1.0 for the collection; a brand's own terms can differ. A mark stays its owner's trademark: use it only to name that company's product |
| [D2](https://github.com/d2lang/d2) 0.5.1 for JavaScript, with its layout engine TALA | installed | MPL 2.0 |
| [Playwright](https://playwright.dev) 1.64.1, `playwright-core` | installed | Apache 2.0 |
| [Node.js](https://nodejs.org) | the machine's own | MIT |
| [Google Chrome](https://www.google.com/chrome/), which `look.mjs` opens | the machine's own | Google's own terms; nothing of it is copied |

`package.json` pins the version of each package that is installed, and
`package-lock.json` its hash, which `npm ci` checks. This repository holds no copy
of them.

**Status.** The five presets, the two kinds and the skill are built. The parts follow
the plugin's claims in Boom, among them
`a-plugin-gives-each-part-under-a-name-one-tool-owns`.

## Working here

```sh
sluice exec main                            # the gate's checks, check-static
sluice exec main -- moon run root:format    # one task
sluice exec main -- moon run tests:test     # the presets', the kinds' and the skill's tests, in no gate
```
