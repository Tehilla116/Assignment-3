# Multilingual Translation Web Application

This project is a browser-based translation app built with HTML, CSS, and JavaScript. It uses the MyMemory Translation API to translate short messages between languages.

## Features

- Default translation from English to French on page load
- Text input with a 500-character limit
- Manual translation with a Translate button
- Debounced auto-translation while typing
- Source and target language selectors
- Language swap button
- Text-to-speech for original and translated text
- Copy-to-clipboard actions for both text areas
- Loading, error, and responsive UI states

## Files

- `index.html`: application structure
- `main.css`: responsive UI styling
- `main.js`: translation logic and interaction handlers

## Run Locally

1. Open the project folder in your browser or VS Code.
2. Launch `index.html` with a local server or directly in the browser.
3. Ensure your internet connection is available so the translation API can be reached.

## API

The app integrates with:

`https://api.mymemory.translated.net/get`

Translations are sent as JSON using `fetch` with the source text and language pair.