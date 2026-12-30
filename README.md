# plugin-boomdrive
The core Boomdrive plugin

## boomdrive

This repository is the core Boomdrive plugin `boomdrive`, made from the
plugin template: the policy library, and two kinds of work for flume. It
gives the family's test policy presets, `boomdrive/prototype` and
`boomdrive/recommended`, each a policy that a repository's policy file
extends as
`boomdrive/<preset>@<version>`, at this repository's tag. Each part lies
in a folder named for the tool that reads it. Boom's narrative
`how-a-drive-sets-its-test-policy` explains the design, with the claims
that it includes, among them
`the-policy-library-is-the-core-plugin-boomdrive-in-a-repository-of-its-own`,
`a-preset-is-a-policy-that-a-repository-extends`,
`boom-checks-each-policy-and-the-format-is-a-schema-of-the-clouds-set`,
`a-plugin-ships-only-its-own-program-and-a-repository-pins-each-other-tool`
and `a-plugin-that-runs-its-tools-program-lives-in-the-tools-repository`.

The kinds lie in `flume/kinds/`, each version a package of its own, and a
launch names one by its identity:

| Kind | What it does |
|---|---|
| `boomdrive/research@6` | Settles an open question: its agent reads widely, asks one question at a time, and proposes what it finds to Boom. |
| `boomdrive/ruling@9` | Drafts each rule that a person's words already state, and proposes them to Boom together. |

They lie here since they run no tool's own program
(`a-kind-lies-with-the-tool-whose-program-it-runs-else-in-the-core-plugin`).
On a host, `~/.config/flume/sources/boomdrive.toml` gives the whole path
of this repository's `flume/kinds` as its `kinds_dir`, and
`flume kinds lock boomdrive/research@6` records the kind. The repository
that the work is in declares the source `boom`, as `[context.boom]` in its
`.config/flume.toml`.

Both need a flume that reads a stage's `context` and takes a question as a
set (`flume needs --set`). No release up to v0.73.0 does: it passes over
the key with no word, and the agent then starts without its brief.

Both run their agent in the mode `full`, which asks for no permission, and
both can read the web. Run them where that is acceptable.

**Status.** The two kinds are built. The presets are designed, not built:
`boom/presets/`, where they go, holds only a `.gitkeep`. The parts follow
the plugin's claims in Boom, among them
`a-plugin-gives-each-part-under-a-name-one-tool-owns`.

## Working here

```sh
sluice exec main                            # the gate's checks, check-static
sluice exec main -- moon run root:format    # one task
sluice exec main -- moon run tests:test     # the kinds' tests, in no gate
```
