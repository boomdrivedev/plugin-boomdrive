_: {
  settings = {
    # A tracked file no formatter claims and no exclude names fails the
    # check (each-tracked-file-has-a-formatter): a new file type is decided
    # in the change that adds it.
    on-unmatched = "fatal";

    # What no formatter owns, each with its reason
    # (each-tracked-file-has-a-formatter).
    excludes = [
      # Markdown: the README, CLAUDE.md and AGENTS.md are kept by their
      # writers, and no task reads one for its words or its form
      # (no-task-reads-markdown).
      "*.md"
      # Written by devenv in its own layout.
      "*.lock"
      # Lists in gitignore syntax.
      ".gitignore"
      # Empty files, which keep a folder in git.
      "*.gitkeep"
      # The presets, byte for byte as a person signed them: taplo would undo
      # their aligned keys and break their longer lists over lines.
      "boom/presets/*.toml"
      # The tests project's own: its ruff lays them out (tests/moon.yml).
      "tests/*.py"
      # The skill's programs and their settings: the project's own biome lays
      # them out (skills/drawing-diagrams/moon.yml).
      "skills/drawing-diagrams/*.mjs"
      "skills/drawing-diagrams/*.json"
      "skills/drawing-diagrams/bakery/things.json"
      # The drawings' sources: the gate holds no formatter of D2, and two of
      # them, _symbols.d2 and _project.d2, are symbols.mjs's own layout.
      "*.d2"
      # The pictures, as draw.mjs writes them.
      "*.svg"
      # The guide's font, and the licences of the font and of the icons, each
      # as its owner gives it.
      "*.ttf"
      "skills/drawing-diagrams/fonts/OFL.txt"
      "skills/drawing-diagrams/LICENSE-lucide.txt"
      # Caches.
      ".devenv/**"
      ".moon/cache/**"
    ];

    formatter = {
      deadnix = {
        pipeline = "nix";
        priority = 1;
      };
      nixfmt = {
        pipeline = "nix";
        priority = 2;
      };
      # .prototools is TOML under a name with no extension.
      taplo.includes = [ ".prototools" ];
      # .versionrc is YAML under a name with no extension.
      yamlfmt.includes = [ ".versionrc" ];
    };
  };

  programs = {
    deadnix.enable = true;
    nixfmt.enable = true;
    taplo.enable = true;
    yamlfmt = {
      enable = true;
      settings.formatter = {
        type = "basic";
        retain_line_breaks_single = true;
      };
    };
  };
}
