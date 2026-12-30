---
name: drawing-diagrams
description: Draw a diagram of a system in Boomdrive's one style, and look at it before anybody sees it. Use before you draw any diagram, such as a context, a path, containers, an event model, a sequence, a lifecycle, a decision tree, a data model, a trust boundary or a failure path, for a design, an elaboration, a narrative, a claim or a document, and when a project needs a symbol of its own. It gives the types to start from, the symbols that every system has, and the programs that draw a picture and look at it.
---

# How an agent draws a diagram

A diagram is there so that a person and an agent can point at the same thing in an elaboration. It then stands in the design book, and the agent that builds reads it. Draw one when a picture says it faster than a sentence.

## 1. Pick the type by the question

| Question | Type | Start from |
|---|---|---|
| What is it, and who is around it? | [Context](bakery/context.svg) | `context.d2` |
| What happens from start to end, and who decides? | [Path](bakery/path.svg) | `path.d2` |
| Which parts are there, and what do they hand on? | [Context map](bakery/context-map.svg) | `context-map.d2` |
| Which screen leads where? | [Screen flow](bakery/screen-flow.svg) | `screen-flow.d2` |
| What runs inside, and how does it talk? | [Containers](bakery/containers.svg) | `containers.d2` |
| What does somebody see, do and get back, step by step? | [Event model](bakery/event-model.svg) | `event-model.d2` |
| Who says what to whom, in time? | [Sequence](bakery/sequence.svg) | `sequence.d2` |
| Which states does a thing have? | [Lifecycle](bakery/lifecycle.svg) | `lifecycle.d2` |
| Which rule applies when? | [Decision tree](bakery/decision-tree.svg) | `decision-tree.d2` |
| What is kept, and what belongs to what? | [Data model](bakery/data-model.svg) | `data-model.d2` |
| Which program lives in what? | [Where it runs](bakery/where-it-runs.svg), or [in a cloud](bakery/where.svg) | `where-it-runs.d2`, `where.d2` |
| Who gets how far in? | [Trust boundary](bakery/trust-boundary.svg) | `trust-boundary.d2` |
| How does a version get out? | [Release path](bakery/release-path.svg) | `release-path.d2` |
| What happens when a step breaks? | [Failure path](bakery/failure-path.svg) | `failure-path.d2` |

The drawings lie in `bakery/`, beside this file, and all show one made-up bakery. Copy the one that you start from into your own project, and change it there.

One picture answers one question. Two questions are two pictures. For work that is planned next, draw the event model: each of its panels can become one unit. Draw the failure path wherever something leaves the computer.

## 2. Say what a thing is, never how it looks

```d2
...@_style
...@_project
bakery: The bakery {
  class: panel
  oven: |md
    **The oven**  
    Bakes one batch
  | {class: oven}
}
```

- **Symbols that every system has** are in `_symbols.d2`: person, team, page, store, key, touch, site, laptop, phone, server, function, queue, files, ask, happened, shown, running, done, broken, again, tests, stop, bell. For a screen flow it has five small screens: screen-rail, screen-drawer, screen-touch, screen-board, screen-form.
- **A project's own symbols** are in its own repository, in `diagrams/things.json`, one line each: a name, an icon of [Lucide](https://lucide.dev/icons) or `si:` and a brand of [Simple Icons](https://simpleicons.org), and one of eight colours: gold, blue, green, violet, teal, orange, red, gray. The bakery's are in `bakery/things.json`. A thing that comes up in two drawings gets a line there. One name keeps one symbol in every drawing.
- **Borders say what kind of inside it is:** `panel` a machine or a system, `inside` a program in it, `sandbox`, `vault`, `elsewhere` what is not ours.
- **Arrows say what the relationship is:** `step` goes on, `decides` a person's act, `moves` runs by itself, `copied` a copy or a report back, `refused`.
- `hot` marks the one thing the picture is about. `many` is more than one. `later` is not built.
- No colour, size or font in a drawing. If it needs one, a class is missing.

## 3. Few words

- A box has a name of one to three words and a second line of six at most. An arrow has one to three, or none where the direction says it.
- Use the person's own system and its real names. Check that a command or a program exists before you name it.
- Twelve boxes are many. Past that, leave out what the question doesn't need, or draw one level deeper as a second picture.
- A drawing that stands on a page is at most 950 wide, or its words get too small to read. Copy an example's parts, not its width. `draw.mjs` prints the size: the third number of the viewBox.

## 4. Draw it, and look at it

The programs need Node 22 or newer, and `look.mjs` needs Google Chrome. Install their packages once on a machine, with `skill` as this file's folder:

```sh
cache="${XDG_CACHE_HOME:-$HOME/.cache}/drawing-diagrams"
mkdir -p "$cache" && install -m 644 "$skill/package.json" "$skill/package-lock.json" "$cache/"
npm ci --ignore-scripts --prefix "$cache"
```

Then, in the repository that you draw:

```sh
node "$skill/symbols.mjs" diagrams                   # after a change of diagrams/things.json: writes diagrams/_project.d2
node "$skill/draw.mjs" diagrams/<name>.d2            # writes <name>.svg and <name>.dark.svg beside it
node "$skill/look.mjs" /tmp/pictures diagrams/<name>.d2   # takes a picture of both, and names words that run out of their box
```

`draw.mjs` finds the project's symbols from the drawing's folder upward, as far as the root of its repository. For a drawing that lies somewhere else, name their folder with `--project <repository>/diagrams`. A project that has no `things.json` draws with the symbols that every system has.

Open both pictures at full size. `look.mjs` cannot see a line that crosses a word, a box with nothing in it, or an arrow that points the wrong way. You can. If the layout is wrong, place the boxes with `left` and `top`. Don't change the style.

## 5. A new type

Fourteen is no limit. A project adds a type when it has a question that none of these answers. It says the question in one line, and draws one example that others start from. `bakery/two-tills-that-sync.d2` is such a one: how do two machines stay the same?
