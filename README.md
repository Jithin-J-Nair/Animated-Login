<div align="center">

# Animated Login

**A login form with feelings.** Four hand-drawn SVG characters watch your cursor, lean in while you type your email, look away when your password is revealed, and react when something goes wrong.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0055FF?logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Jithin-J-Nair/Animated-Login&project-name=animated-login&repository-name=Animated-Login)

**Live demo:** [animated-login-jithin-j-nair.vercel.app](https://animated-login-jithin-j-nair.vercel.app)

</div>

---

<p align="center">
  <img src="docs/assets/demo.gif" alt="Animated Login characters reacting while typing and revealing the password" width="900">
</p>

<p align="center"><em>Type your email → the characters lean in. Reveal the password → they react.</em></p>

---

## Why it exists

Most login forms are dead rectangles. This one is alive.

The characters are pure SVG — no images, no canvas. Every eye, blink, bend and flinch is computed from the form's state: where your mouse is, which field is focused, how much you've typed, whether the password is visible, and whether you just made a mistake.

## Character states

| State | What the characters do |
|---|---|
| **Idle** | Eyes follow your cursor around the page |
| **Typing email** | The group bends and leans toward the form, further as the address grows |
| **Typing password** | They politely look away while the password is hidden |
| **Password revealed** | Faces react to the password being visible — then turn back when you hide it |
| **Error** | A kink, a drop, and disappointed faces on invalid input |
| **Busy** | Settled, patient expressions while the request runs |

## Features

- **Four original SVG characters** — purple, black, yellow and orange, each with its own face rig
- **Cursor-tracking eyes** with per-character travel limits so nobody breaks their neck
- **Focus-aware motion** — email bend, password look-away, reveal reaction, error flinch
- **Full auth flow** — sign in, sign up, forgot password, reset, Google sign-in (Supabase Auth)
- **Demo mode** — try it instantly with any `.test` email and a 6+ character password, no account needed
- **Dashboard after login** — course portal with pinned items, served by Vercel serverless API routes
- **Accessible** — labelled fields, `aria-pressed` password toggle, reduced-motion support, keyboard friendly
- **Zero image assets** for the characters — everything is vector and scales cleanly

## Tech stack

| Layer | Tools |
|---|---|
| UI | React 19, TypeScript, Vite 7 |
| Styling | Tailwind CSS 4, Manrope + Poppins |
| Motion | Framer Motion, hand-computed SVG transforms |
| Auth & data | Supabase (Auth, Postgres), Google OAuth |
| API | Vercel serverless functions (`/api/portal`, `/api/pins`) |
| Hosting | Vercel |

## Quick start

```bash
git clone https://github.com/Jithin-J-Nair/Animated-Login.git
cd Animated-Login
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). No environment variables are needed to see the animated login and use demo mode (any `.test` email + 6+ character password).

### Environment variables (optional, for real auth + dashboard)

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for `/api` routes — never expose to the browser |
| `VITE_GOOGLE_CLIENT_ID` | Google sign-in client ID |
| `VITE_GOOGLE_AUTH_PROXY` | Google OAuth redirect proxy URL |

## Scripts

```bash
npm run dev      # start the dev server
npm run build    # type-check + production build
npm run preview  # preview the production build
npm run lint     # ESLint
```

## Project structure

```text
src/
  components/
    Characters.tsx    # the four SVG characters and their face rigs
    SignIn.tsx        # login / sign-up / reset form + state wiring
    Dashboard.tsx     # post-login course portal
    Intro.tsx         # entrance animation
  contexts/           # auth context
  lib/                # Supabase client, Google auth, portal data
api/                  # Vercel serverless functions
docs/assets/          # demo GIF and screenshots
```

## Deploy

One click with the button above, or connect this repo in the [Vercel dashboard](https://vercel.com/new) — framework preset **Vite**, build command `npm run build`, output `dist`. Add the optional environment variables if you want real Supabase auth and the dashboard data.

## Author

**Jithin J Nair** — Senior Full Stack Developer, based in Japan.

[Portfolio](https://jithinjnair.com) · [GitHub](https://github.com/Jithin-J-Nair) · [LinkedIn](https://www.linkedin.com/in/jithin-j-nair/)

## License

[MIT](LICENSE)
