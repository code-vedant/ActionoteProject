# ActionNote cookie authentication setup

## Frontend

Set the local environment file:

```env
VITE_BASE_URL=http://localhost:3000/v1
VITE_GOOGLE_CLIENT_ID=
```

The shared Axios client in `src/Services/api.js` already uses `withCredentials: true`.
The app uses HttpOnly cookies; JavaScript cannot read them and the browser does not
show a permission prompt for ordinary first-party/cross-origin HTTP cookies.

## Backend requirements

The backend must:

1. Set the access/refresh cookies on login/register/Google login/refresh responses.
2. Clear cookies on logout using the same cookie options.
3. Enable CORS for the exact frontend origin and credentials, for example:

```js
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
```

4. Use cookie options suitable for local development:

```js
{
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  path: "/"
}
```

For production HTTPS, set `secure: true`. If frontend and API are on different sites,
`sameSite: "none"` plus `secure: true` is generally required, and browser third-party
cookie restrictions may still apply.

Do not add `Access-Control-Allow-Origin: *` when credentials are enabled. The backend
must also parse cookies before auth middleware (e.g. `cookie-parser`).

## What changed in this frontend patch

Removed access-token truthiness guards from cookie-authenticated data loaders. The Redux
accessToken is intentionally null in HttpOnly-cookie mode, so those guards prevented
pages such as Notes, Calendar, Dashboard, Tags, Diary, Drawings and Todo widgets from
fetching. Existing service signatures remain compatible; the shared Axios interceptor
strips `Bearer null` and requests include cookies.

This patch does not change backend CORS/cookie settings. Verify those against the deployed
backend and the actual frontend origin.
