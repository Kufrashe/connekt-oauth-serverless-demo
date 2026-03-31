# Connekt Auth — Next.js Serverless Boilerplate

A production-ready starting point for integrating **Sign in with Connekt** into a modern Next.js 15 App Router project.

This boilerplate uses **Server Components, Edge API Routes, and HttpOnly Cookies** to facilitate a perfectly secure OAuth 2.0 PKCE Authorization Code flow, guaranteeing that your `CLIENT_SECRET` is never exposed to the browser.

## Features
- App Router native (`app/`)
- Server-side generated PKCE Challenge (`route.ts`)
- Secure token exchange handler mapped to `/api/auth/connekt/callback`
- React Server Component data fetching example (`app/dashboard`)

## Quickstart

1. Clone this repository.
2. Run `npm install`
3. Create an application in [Connekt Studio](https://dev.connekt.social).
4. Set the **Redirect URI** in Connekt Studio to: `http://localhost:3000/api/auth/connekt/callback`
5. Create a `.env.local` file with your credentials:

```env
CONNEKT_CLIENT_ID=ck_your_client_id
CONNEKT_CLIENT_SECRET=your_client_secret

# Ensure this perfectly matches the Redirect URI entered in Connekt Studio
NEXT_PUBLIC_REDIRECT_URI=http://localhost:3000/api/auth/connekt/callback
```

6. Run the dev server: `npm run dev`

## How it works
1. **Login Request:** User clicks sign in (`/api/auth/login`), generating cryptographically secure `state` and `code_challenge` cookies.
2. **Connekt Engine:** User approves scopes on `connekt.social`.
3. **Callback Exchange:** User returns to `/api/auth/connekt/callback`, which verifies state, resolves the OAuth code, and establishes the `connekt_access_token` session natively onto the next.js domain.

## Extending
You can instantly start using the access token across any server-side fetching via `await cookies()`. For standard scopes like `profile.read` or `posts.read`, the `Bearer` token allows continuous authenticated execution.
