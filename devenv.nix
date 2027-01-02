{
  pkgs,
  lib,
  config,
  inputs,
  ...
}:

let
  # proto from its own release build: nixpkgs trails it by minor versions or
  # more. Linux takes the static musl build, so no loader needs patching.
  proto =
    let
      version = "0.63.1";
      inherit (pkgs.stdenv.hostPlatform) system;
      target =
        {
          aarch64-darwin = "aarch64-apple-darwin";
          x86_64-darwin = "x86_64-apple-darwin";
          aarch64-linux = "aarch64-unknown-linux-musl";
          x86_64-linux = "x86_64-unknown-linux-musl";
        }
        .${system} or (throw "proto ${version}: no release build for ${system}");
      hashes = {
        aarch64-apple-darwin = "8bfde4c862381eeb6e82d0858bb6215732cbd1e384e4eae45da8fa08095e0ffd";
        x86_64-apple-darwin = "aaaff78c7125de1b765f00177f35da75ee16fb1363e07632ace27213ff5d893b";
        aarch64-unknown-linux-musl = "111f5b6a38d3979ebafbc095c8d91ef69c99d1f018addb3582179d4ab91b3441";
        x86_64-unknown-linux-musl = "8596b98ccd833d1203e71931ba25e866d3239f9d3859c922a035a7b830f29d17";
      };
    in
    pkgs.stdenvNoCC.mkDerivation {
      pname = "proto";
      inherit version;
      src = pkgs.fetchurl {
        url = "https://github.com/moonrepo/proto/releases/download/v${version}/proto_cli-${target}.tar.xz";
        sha256 = hashes.${target};
      };
      sourceRoot = "proto_cli-${target}";
      installPhase = ''
        runHook preInstall
        install -Dm755 -t $out/bin proto proto-shim
        runHook postInstall
      '';
    };

  # The application toolchain .prototools pins (moon), on PATH. proto's home
  # is this repository's, in the git common dir so every worktree shares it,
  # and only this repository's pins are read.
  protoHome = ''
    PROTO_HOME="$(${lib.getExe pkgs.git} rev-parse --path-format=absolute --git-common-dir)/proto"
    export PROTO_HOME
  '';
  activate = ''
    ${protoHome}
    eval "$(${proto}/bin/proto activate bash --export --no-bin --config-mode upwards 2>/dev/null)"
  '';

  # The linter root:lint runs over the tree's Nix, devenv.nix and
  # treefmt.nix: nixpkgs' build, pinned by devenv.lock and asserted to be
  # this version, so every host that runs the gate runs the same. treefmt.nix's
  # nixfmt and deadnix are from the same nixpkgs.
  statix =
    assert pkgs.statix.version == "0.5.8-unstable-2026-07-17";
    pkgs.statix;

  # The reader that flume reads a kind with, which tests:test runs, at weir's
  # v0.9.0. To bump: the revision, then each hash from the mismatch the build
  # reports.
  weirRevision = "3907b073f1e2cd7fe52b1a5a6b0a511b19d90f18";
  weir = pkgs.rustPlatform.buildRustPackage {
    pname = "weir";
    version = weirRevision;
    src = pkgs.fetchFromGitHub {
      owner = "boomdrivedev";
      repo = "weir";
      rev = weirRevision;
      hash = "sha256-n8br4RyyFM3d0N93jy4IzmnrUb1T8E10JVsQ3bVW9XU=";
    };
    cargoHash = "sha256-sV68pAl5jnjoqENEHKCMng0G2RJkSawyTAtRIGJ4smM=";
    env.WEIR_REVISION = weirRevision;
    cargoBuildFlags = [
      "--package"
      "weir"
    ];
    doCheck = false;
    meta.mainProgram = "weir";
  };

  # The packages that the programs of skills/drawing-diagrams/ load, at the
  # versions and hashes of its package-lock.json, and Node's types for their
  # type check. No check installs a package, since the gate's sandbox reaches no
  # network. None of them needs another package. To bump: the version in
  # package.json, then `npm install --package-lock-only` in that folder.
  drawingModules =
    let
      locked = (lib.importJSON ./skills/drawing-diagrams/package-lock.json).packages;
      packages =
        lib.mapAttrs' (path: lib.nameValuePair (lib.removePrefix "node_modules/" path)) (
          removeAttrs locked [ "" ]
        )
        // {
          "@types/node" = {
            version = "24.19.5";
            integrity = "sha512-ec/rFZqAUZi/EC7ULlCz+5PA1LhVyJRuKosNWxIwxqmTBl2s3HrNfHePxJboPKzzjPl4POoSp1b0bSyrjz2sRQ==";
          };
        };
    in
    pkgs.linkFarm "drawing-modules" (
      lib.mapAttrs (
        name:
        { version, integrity, ... }:
        pkgs.runCommand "${baseNameOf name}-${version}"
          {
            src = pkgs.fetchurl {
              url = "https://registry.npmjs.org/${name}/-/${baseNameOf name}-${version}.tgz";
              hash = integrity;
            };
          }
          ''
            mkdir $out
            tar -xzf $src --strip-components=1 -C $out
          ''
      ) packages
    );

  # As weir's devenv.nix pins it, with .claude/'s skills and commands, weir's too.
  openspecVersion = "1.14.3";
  openspec = pkgs.openspec.overrideAttrs (
    finalAttrs: _: {
      version = openspecVersion;
      src = pkgs.fetchFromGitHub {
        owner = "Fission-AI";
        repo = "OpenSpec";
        tag = "v${finalAttrs.version}";
        hash = "sha256-tdTX0nkDe/aNZgLckh6/B6BtoSb40w0Y5qzg+d1LjHU=";
      };
      pnpmDeps = pkgs.fetchPnpmDeps {
        inherit (finalAttrs) pname version src;
        pnpm = pkgs.pnpm_10;
        fetcherVersion = 3;
        hash = "sha256-fKm4sBdTDeQfIiE0k301jtRbiuJrBE7YIEBu8RZxuXI=";
      };
    }
  );
in
{
  # The system tools are this file's, pinned by devenv.lock; moon is
  # .prototools', installed by the plugin-boomdrive:proto:install task on
  # entering the shell and activated by enterShell. A plugin ships only its
  # own program, and a repository pins each other tool that its own gate
  # runs (a-plugin-ships-only-its-own-program-and-a-repository-pins-each-other-tool):
  # this one's checks run treefmt and its formatters, statix, git, Python,
  # ruff, mypy, weir, biome, tsc, Node, openspec and check-openspec. No check of
  # its own runs boom, so it doesn't pin that.
  packages = [
    pkgs.git
    proto
    # The root's lint (moon.yml).
    statix
    # The tests project's checks (tests/moon.yml).
    pkgs.python3
    pkgs.ruff
    pkgs.mypy
    weir
    # The checks of the skill's programs (skills/drawing-diagrams/moon.yml), and
    # Node, which tests:test runs them with.
    pkgs.biome
    pkgs.typescript
    pkgs.nodejs_24
    # The specs and the open changes (root:openspec).
    openspec
    inputs.plugin-openspec.packages.${pkgs.stdenv.hostPlatform.system}.check-openspec
  ];

  env = {
    # Where the skill's programs find their packages, in place of the cache that
    # its SKILL.md names.
    DRAWING_MODULES = "${drawingModules}";

    # moon's maker is called titon now, and moon's and proto's plugins come from
    # there: the older address refuses them. Each line goes once the version
    # pinned here asks titon by itself, moon's in .prototools and proto's above.
    MOON_BUILTIN_REGISTRY_NAMESPACE = "titon";
    PROTO_BUILTIN_REGISTRY_NAMESPACE = "titon";
  };

  # moon's task archives (.moon/cache/outputs) are a link into the git common
  # dir, so every worktree shares them. The rest of .moon/cache records the
  # checkout's absolute paths and stays its own.
  enterShell = ''
    if _moon_root="$(git rev-parse --show-toplevel 2>/dev/null)" &&
      _moon_common="$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)"; then
      _moon_cache="$_moon_root/.moon/cache"
      [ -L "$_moon_cache" ] && rm -f "$_moon_cache"
      mkdir -p "$_moon_common/moon-outputs" "$_moon_cache"
      if [ ! -L "$_moon_cache/outputs" ]; then
        rm -rf "$_moon_cache/outputs"
        ln -s "$_moon_common/moon-outputs" "$_moon_cache/outputs"
      fi
      # moon puts $MOON_HOME/bin on every task's PATH too: this repository's,
      # beside proto's, so no moon of the user's runs in a task.
      MOON_HOME="$_moon_common/moon-home"
      export MOON_HOME
    fi
    unset _moon_root _moon_common _moon_cache
    # Only activates: sluice sources this inside its executor, where
    # nothing may be installed.
    ${activate}
  '';

  # The versions .prototools lists, installed on entering the shell, before
  # enterShell activates them. A task, not part of enterShell: the script
  # `devenv print-dev-env` prints holds enterShell and none of the tasks, so
  # a check run sourcing it never installs.
  tasks."plugin-boomdrive:proto:install" = {
    exec = ''
      cd "$(${lib.getExe pkgs.git} rev-parse --show-toplevel)"
      ${protoHome}
      ${proto}/bin/proto install --config-mode upwards
    '';
    before = [ "devenv:enterShell" ];
  };

  treefmt.enable = true;
  treefmt.config = {
    imports = [ ./treefmt.nix ];
    # The tree is found from where treefmt runs, by this file, rather than
    # devenv's evaluated root written into the wrapper.
    projectRootFile = "devenv.nix";
  };

  # The floor under every commit, installed into the common hooks directory
  # on `devenv shell`: convco refuses a message that is not a conventional
  # commit (.versionrc), and treefmt formats what the commit stages.
  git-hooks.hooks = {
    convco = {
      enable = true;
      settings.configPath = ".versionrc";
    };
    treefmt.enable = true;
  };

  # devenv 2.4 installs the hook with an absolute config path into the hooks
  # directory every worktree shares; a plain `prek install` writes no path,
  # and prek reads the config at the top of the worktree the commit is in.
  # Remove this once devenv installs without the absolute path
  # (cachix/devenv#3270).
  tasks."devenv:git-hooks:install".exec = lib.mkForce ''
    set -euo pipefail
    hooks="$(${lib.getExe pkgs.git} rev-parse --path-format=absolute --git-path hooks)"
    for type in pre-commit commit-msg; do
      if ! grep -q 'File generated by prek' "$hooks/$type" 2>/dev/null || grep -q -- '--config=' "$hooks/$type"; then
        ${lib.getExe config.git-hooks.package} install --force -t "$type"
      fi
    done
  '';
}
