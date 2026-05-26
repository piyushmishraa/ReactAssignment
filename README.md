# Book Management System

A React book catalog app with create, read, update, delete, search, filtering, loading states, form validation, and basic error handling.

## Features

- View books with title, author, genre, and publication year
- Add new books
- Edit existing books
- Delete books
- Search by title or author
- Filter by genre
- Uses an API service layer with a hosted API option and a local mock fallback

## Tech Stack

- React
- Vite
- lucide-react
- CSS

## Setup

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## API Configuration

By default, the app uses a local mock API backed by `localStorage`, so it works immediately after deployment without extra setup.

To connect a hosted CRUD API such as MockAPI, create an environment variable:

```bash
VITE_BOOKS_API_URL=https://your-api.example.com/books
```

The endpoint should support:

- `GET /books`
- `POST /books`
- `PUT /books/:id`
- `DELETE /books/:id`

If the environment variable is set to a full collection URL, such as `https://your-project.mockapi.io/books`, the app will call that URL for list/create requests and append `/:id` for update/delete requests.

## Deployment

Deploy the repository to Vercel or Netlify as a Vite app.

Vercel settings:

- Build command: `npm run build`
- Output directory: `dist`
- Optional environment variable: `VITE_BOOKS_API_URL`

Netlify settings:

- Build command: `npm run build`
- Publish directory: `dist`
- Optional environment variable: `VITE_BOOKS_API_URL`

## Links

- GitHub repository: add your repository URL here after pushing
- Live deployed URL: add your Vercel or Netlify URL here after deployment
