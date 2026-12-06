# Run the Dashboard Project as an Application

This project is prepared to run as a simple Node application serving the existing static files.

Quick start:

1. Install dependencies:

```powershell
npm install
```

2. Start the app:

```powershell
npm start
```

The app will be available at http://localhost:3000

Notes:

- `server.js` serves static files from the project root and falls back to `index.html`.
- Use `npm run dev` if you want auto-restart during development (requires `nodemon`).
