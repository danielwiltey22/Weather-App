# Weather-App

Quick setup:

1. Copy `config.example.js` to `config.js` next to `index.html`.
2. Put your OpenWeatherMap API key into `config.js` like:

```js
window.APP_CONFIG = { API_KEY: 'a1b2c3d4e5f6g7h8' };
```

3. Open `index.html` in your browser and enter a ZIP/city.

Notes:
- `config.js` is ignored by `.gitignore` so your key won't be committed.
- If you prefer a server-backed approach for secrecy, run a small server that injects the key.
