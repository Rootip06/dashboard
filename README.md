
# Nexa Business Website

A responsive business landing page for Nexa, with service, case study, process, and contact sections. The Express backend accepts contact inquiries and saves them locally.

## Previews

### Desktop

![Nexa desktop preview](image1.png)

### Mobile

![Nexa mobile preview](phone1.png)

## Getting Started

### Run locally

Requirements:

- Node.js 18 or newer
- npm

From the project directory, install dependencies and start the server:

```powershell
npm install
npm start
```

Open <http://localhost:3000>. Contact inquiries are stored in PostgreSQL. Set `DATABASE_URL` when running the server outside Docker:

```powershell
$env:DATABASE_URL="postgresql://nexa:password@localhost:5432/nexadb"
npm start
```

For automatic server restarts while developing:

```powershell
npm run dev
```

The contact form requires the Express server; opening the HTML files directly will not submit inquiries.

## Shared Color Theme

All main pages use the shared `assets/css/shared-theme.css` stylesheet so their base colors stay consistent:

- Ink / page background: `#101312`
- Paper / primary text: `#f1eee7`
- Lime / highlights and buttons: `#b7d77a`
- Coral / accent text: `#f15b40`
- Cards / panels: `#171c19`

The shared stylesheet is loaded after each page's existing stylesheet, allowing it to normalize the project-wide background, text, cards, and form colors.

## Contact API

`POST /api/inquiries` accepts a JSON request with `name`, `email`, `project`, and `message` fields. Valid requests receive HTTP `201`; invalid fields receive HTTP `400` with field-level details. The API does not expose a route for reading saved inquiries.

Example:

```json
{
  "name": "Alex",
  "email": "alex@example.com",
  "project": "Website or digital product",
  "message": "We are planning a new company website."
}
```

## Authentication

The signup page posts to `POST /api/auth/signup`. The server stores the account in PostgreSQL's `users` table:

- `name`
- normalized lowercase `email`
- bcrypt `password_hash`
- unique account ID and creation timestamp

Passwords are never stored as plain text. Login uses `POST /api/auth/login` to verify the submitted password against the stored bcrypt hash.

### Run with Docker Compose

```powershell
docker compose up --build
```

Open <http://localhost:3000>. Stop the application with:

```powershell
docker compose down
```

The container exposes `GET /api/health` for hosting and container health checks.

The Compose database uses PostgreSQL 16 and a persistent `postgres_data` volume. Do not expose PostgreSQL's port publicly.

Before deploying, create a secure password:

```powershell
Copy-Item .env.example .env
```

Set `POSTGRES_PASSWORD` in `.env`, then run:

```powershell
docker compose up --build -d
docker compose ps
```

On Ubuntu, install Docker Engine and Docker Compose, copy the project to the server, set the environment file, and run the same Compose commands. Open port `3000` in the Ubuntu firewall or place an HTTPS reverse proxy in front of it:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo ufw allow 3000/tcp
cd /path/to/dashboard_project
docker compose up --build -d
```

The Compose setup stores PostgreSQL data in a named volume and persists inquiries when the app container is rebuilt.

## Project Structure

```text
.
|-- index.html                 # Business landing page
|-- style.css                  # Landing page styles
|-- script.js                  # Navigation and reveal behavior
|-- server.js                  # Express static server and contact API
|-- package.json               # npm scripts and dependencies
|-- Dockerfile                 # Docker image configuration
|-- docker-compose.yml         # Docker Compose configuration
|-- assets/                    # Project pages and shared assets
|   `-- css/shared-theme.css   # Project-wide color theme
|-- .env.example               # Example PostgreSQL environment variables
|-- image/                     # Site image assets
|-- gif/                       # GIF page resources
|-- contsain game/             # Additional project files
`-- README.md                  # Project documentation
```

## Configuration

- Update landing page content in `index.html`.
- Change colors and layout in `style.css`.
- Change the server port with the `PORT` environment variable:

```powershell
$env:PORT=8080
npm start
```


