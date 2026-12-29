# dkdlab.github.io
DKD Lab website

A plain static site: HTML, CSS, and a little vanilla JavaScript. There is no build step.

## Structure

| File | Content |
| --- | --- |
| `index.html` | Home: introduction, research areas, news, openings |
| `research.html` | The five research areas, projects, and related papers |
| `people.html` | PI, current students, alumni |
| `publications.html` | Recent selected publications |
| `join.html` | Openings, deadlines, how to apply |
| `contact.html` | Contact details |
| `assets/style.css` | All styles |
| `assets/site.js` | Mobile menu, "Closed" labels on past deadlines, home page matrix |
| `assets/favicon.svg` | Site icon |

The header and footer are repeated in every HTML file, so change them in all six.

Deadlines appear on `index.html` and `join.html`. When you change one, update both the visible date and the `datetime` attribute. The postdoc date also appears in the Postdocs section of `join.html`.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
