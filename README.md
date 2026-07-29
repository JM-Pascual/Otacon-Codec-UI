# Otacon-Codec-UI

A Metal Gear Solid–style "codec" screen, built as a single static page (plain HTML + CSS + JS, no build step, no dependencies). Renders streamed/typed dialogue text in the codec's text box while Otacon's portrait switches between sprite poses (idle, thumbs up, talking, glitched/static, etc.) from a single sprite sheet.

| Idle chat | Static/interference pose |
|---|---|
| ![Codec UI idle](docs/screenshot-idle.png) | ![Codec UI static pose](docs/screenshot-static.png) |

## Run it

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Use the pose buttons to switch Otacon's sprite, and the text field to try the typewriter/talking animation.
