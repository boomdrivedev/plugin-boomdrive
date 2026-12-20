# plugin-template
Template for a Boomdrive plugin repository

## boomdrive

This repository is the core Boomdrive plugin `boomdrive`, made from the
plugin template: the policy library. It gives the family's test policy
presets, `boomdrive/prototype` and `boomdrive/recommended`, each a
policy that a repository's policy file extends as
`boomdrive/<preset>@<version>`, at this repository's tag. Each part lies
in a folder named for the tool that reads it. Boom's narrative
`how-a-drive-sets-its-test-policy` explains the design, with the claims
that it includes, among them
`the-policy-library-is-the-core-plugin-boomdrive-in-a-repository-of-its-own`,
`a-preset-is-a-policy-that-a-repository-extends`,
`boom-checks-each-policy-and-the-format-is-a-schema-of-the-clouds-set`,
`a-plugin-ships-only-its-own-program-and-a-repository-pins-each-other-tool`
and `a-plugin-that-runs-its-tools-program-lives-in-the-tools-repository`.

**Status: designed, not built.** This repository holds the scaffold:
`boom/presets/`, where the presets go, holds only a `.gitkeep`. The
parts follow the plugin's claims in Boom, among them
`a-plugin-gives-each-part-under-a-name-one-tool-owns`.

## Working here

```sh
sluice exec main                            # the gate's checks, check-static
sluice exec main -- moon run root:format    # one task
```
