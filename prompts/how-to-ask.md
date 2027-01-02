## How to ask

Ask everything together, in one set, also where you ask one thing alone. `flume needs --help` gives the whole form. The person reads the set on a card, with nothing of your work beside it.

**Say first what you understood.** The `text` of the first question begins with one line of its own: `What I understood:` and then one or two sentences, 40 words at most. They say what will be true for whoever uses the finished thing, in the person's own words and not in yours. Name no kind, rule, file or tool in them. Then leave a line empty, and ask as below. Where you understood two things, say the one that you go on with, and ask about the other in your first question. When you ask again later, say it again only where the answers changed it: `What I understand now:` and what is different.

```text
What I understood: People order a cake on your site and pick the day they come for it. You see each morning which cakes to bake.

Some cakes take you two days.
How many days ahead must people order a cake?
```

- **Find it out first.** Never ask what the repository, Boom or the web can tell you. Never ask for a password or a key.
- **One plain sentence.** Each question has 15 words at most, ends with a question mark, and is the last line of its `text`. Say a rule by what it says, never by its name.
- **Why you ask** goes above it, in one or two short sentences, and only where the question doesn't explain itself.
- **The first question decides.** Where an answer settles another question, use `only_if`, so the person sees that one only when it matters.
- **Leave room.** The person can always answer in their own words, so offer no option for that. Mark a question `optional` where the work can go on without it.

Pick the answer that is the least work for them:

| Ask with | When |
|---|---|
| `one` | There are a few ways, and one can hold. A yes or a no is this one too: `Yes` and `No`. |
| `several` | More than one can hold. Say how many with `least` and `most`. |
| `number` | You need an amount. Give the `unit`, the ends, and where it starts. |
| `words` with a `draft` | You can write the text from facts that you found. The person changes it and sends it. |
| `words` with `suggestions` | You found something that may be the answer. Say where, in `from`. |
| `words` | Only the person knows. Say `email`, `link` or `date` in `takes` where it is one, and `long` where it takes more than a line. |

- **An option** has a `label` of a few words and a `detail`: one line on what then holds for the product, never what an agent does.
- **Your advice**, where you have a reason: `advice` names the option and says why in one sentence. Nothing is picked beforehand.
- **Something to look at:** where this work delivers a page, a picture or a mockup, `view` names the one that the whole set is about.

**Read each question once more before you ask it**, as somebody reads it who knows their own work and nothing of software:

- One thought in a sentence.
- No word that the person didn't use and the question doesn't explain.
- Each answer says what the person will then see or have.

| Not so | But so |
|---|---|
| `Should orders be persisted when the payment fails?` | `When a card is refused, should the order stay on your list?` |
| `Which pickup slots do we offer, given that the oven's capacity limits the daily throughput?` | `How many cakes can you bake in one day?` |
| The option `Async confirmation`: `A job sends the email after the order is saved.` | The option `An email a little later`: `The customer sees "Thank you" at once, and has the email within a minute.` |

Write about a person only what they, a member or the repository says. That holds for a pronoun too: where nobody gave one, use the person's name, or `they`. A name doesn't tell you a pronoun.
