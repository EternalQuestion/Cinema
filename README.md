# Nightflix

A Netflix-style movie and series browser built with plain HTML, CSS and JavaScript modules. No build step, no framework, publishable straight to GitHub Pages.

## Publish

1. Create a repository and upload every file, keeping the folder structure.
2. Go to Settings > Pages, choose the `main` branch and the root folder.
3. Your site appears at `https://yourname.github.io/repo-name/`.

## Files

- `index.html` - page structure only
- `css/style.css` - layout, hero, rows, detail sheet
- `css/player.css` - fullscreen player and Skip Intro button
- `js/app.js` - rows, search, detail sheet, episode selection
- `js/player.js` - playback, resume, skip intro
- `js/cast.js` - Google Cast, Remote Playback and AirPlay support
- `js/storage.js` - localStorage for progress
- `js/data.js` - the catalog

## How selection works

Clicking a title never starts playback. It opens a detail sheet where you:

- Pick a season and an episode, which sets the starting point
- Press Play to begin that exact episode
- Press Cast to send it to a TV or projector

## Skip Intro

Each episode carries its own `intro: { start, end }` in seconds inside `js/data.js`. The Skip Intro button appears only inside that range and jumps to `end`. Nothing is guessed, so you set the real timestamps once per episode.

## Adding titles

Add an object to the `movies` array in `js/data.js`.

For a movie, set `type: "movie"` and a direct `url` to an mp4, webm or ogv file.

For a series, set `type: "series"` and fill `seasons` with episodes, each with its own `url` and optional `intro` markers.

## Casting and TVs

The Cast button tries three paths in order:

1. **Google Cast** - Chromecast, Google TV, Android TV, and any TV with Chromecast built in. Uses the Cast SDK with the default media receiver, so no app registration is needed. Works on Chrome, Edge, and Android Chrome.
2. **Remote Playback API** - a browser-level fallback for devices that expose themselves that way.
3. **AirPlay** - Apple TV, plus Samsung and LG sets with AirPlay 2 support.

Samsung and LG do not speak Google Cast. For those, open the site directly in the TV browser; it is responsive and the player runs fullscreen. Everything must be on the same Wi-Fi network.

Casting needs HTTPS, which GitHub Pages provides. It will not work when opening the files from disk.

## Local testing

ES modules do not load over `file://`. Run a local server:

```
python -m http.server 8000
```

Then open `http://localhost:8000`.
