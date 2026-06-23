# Personal Portfolio — Full-Stack

A complete personal portfolio with a dark-themed frontend, Node.js/Express backend, and PostgreSQL database.

## Project structure

```
portfolio/
├── index.html       ← Frontend (single-file, deploy to Netlify/Vercel)
├── server.js        ← Backend API (Express.js)
├── package.json
├── .env.example     ← Copy to .env and fill in your values
└── README.md
```

---

## 1. Customise the frontend

Open `index.html` and replace:
- **"Alex Morgan"** → your name (appears in nav, hero, and footer)
- **Hero subtitle** → your actual job title / tagline
- **About section** → your real bio and stats
- **Skills** → your actual tech stack
- **Projects** → your real projects (title, description, links)
- **Contact links** → your real email, GitHub, LinkedIn

---

## 2. Run the backend locally

### Prerequisites
- Node.js 18+ installed
- PostgreSQL running locally (or use a free cloud DB like Supabase / Neon)

### Steps

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your PostgreSQL connection string

# Start the server (dev mode with auto-reload)
npm run dev

# Or production mode
npm start
```

The API will be live at `http://localhost:5000`.

### API endpoints

| Method | Endpoint           | Description               |
|--------|--------------------|---------------------------|
| GET    | /api/projects      | List all projects         |
| GET    | /api/projects/:id  | Get a single project      |
| POST   | /api/projects      | Add a new project         |
| DELETE | /api/projects/:id  | Delete a project          |
| POST   | /api/contact       | Submit the contact form   |
| GET    | /api/contacts      | View all messages (admin) |

---

## 3. Connect frontend to backend

In `index.html`, the contact form submit handler has a `TODO` comment.
Replace it with a real fetch call:

```javascript
const res = await fetch('https://YOUR-API-URL/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name, email, message })
});
const data = await res.json();
if (data.success) { /* show success message */ }
```

Also fetch your projects dynamically:

```javascript
const res = await fetch('https://YOUR-API-URL/api/projects');
const projects = await res.json();
// Render project cards from the array
```

---

## 4. Deploy

### Frontend → Netlify or Vercel (free)
1. Drag & drop `index.html` to [netlify.com/drop](https://netlify.com/drop), OR
2. Push to GitHub → connect repo to [vercel.com](https://vercel.com)

### Backend → Render or Railway (free tier)
1. Push to GitHub
2. Create a new **Web Service** on [render.com](https://render.com) or [railway.app](https://railway.app)
3. Set **Build command**: `npm install`
4. Set **Start command**: `npm start`
5. Add your `DATABASE_URL` as an environment variable in the dashboard

### Database → Supabase or Neon (free PostgreSQL)
1. Sign up at [supabase.com](https://supabase.com) or [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string into your `.env` / hosting environment variables

---

## 5. Optional enhancements
- Add **JWT auth** to protect POST/DELETE project routes
- Add **nodemailer** to get email notifications on new contact form submissions
- Add a **React frontend** with `create-react-app` or `Vite` for a richer UI
- Add **Multer** for project screenshot uploads
