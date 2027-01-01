# SalonBook client

The website for SalonBook, a salon appointment booking platform. Customers browse services, request an appointment and pay once the salon confirms it. The admin manages services, appointments and customers, and sees every payment.

![The SalonBook logo beside a stylist cutting hair with a comb and scissors](src/app/opengraph-image.jpg)

## Important features

**Everyone**

- Home with featured services, categories and services by duration
- Browse services with search, category filter, sorting and pages, all kept in the address
- Sign up and sign in with email and password or with Google

**Customers**

- Service details, with the times that are still free on each date
- My appointments: see every request, cancel a pending one and pay for a confirmed one with Stripe
- An overview with the next appointment and four totals
- My profile: name, phone number and photo, uploaded or from an address

**Admin**

- An overview with six totals and the newest pending requests
- Manage services: add, update, activate, deactivate and delete
- Manage appointments: confirm or cancel, and filter by status
- Manage users: search, see details, block and unblock
- Transactions, read only

**On every page**

- Works on phones, tablets and desktops, with a keyboard, and with a screen reader
- Loading, empty and error states, and toast messages instead of browser alerts
- Private pages check the session and the role on the server, and survive a refresh

## Technology stack

| Part | Built with |
|---|---|
| Website | Next.js 16 (App Router), React 19, TypeScript |
| Design | Tailwind CSS 4, Lucide icons, Sonner |
| Sign-in | Better Auth with MongoDB, Google, and a JWT for the server |
| Data | TanStack Query |
| Forms | React Hook Form, Zod |
| Payments | Stripe Checkout, through the server |
| Hosting | Vercel |

## Installation instructions

You need Node.js 24 or newer, a MongoDB database, and the [server](https://github.com/myshphew/SalonBook-Server).

```bash
git clone https://github.com/myshphew/SalonBook-Client.git
cd SalonBook-Client
npm install
cp .env.example .env.local
```

Then fill in `.env.local`. Make a value for `BETTER_AUTH_SECRET` with `openssl rand -base64 32`. Without the Google keys, the Google button explains that it isn't ready and email sign-in works.

## How to run the project locally

1. Start the server first. Its README explains how.
2. Start the website: `npm run dev`
3. Open http://localhost:3000

For Google sign-in on your own computer, add `http://localhost:3000/api/auth/callback/google` as a redirect address in Google Cloud.

To get an admin, sign up on the website and then run `npm run make-admin -- name@example.com` in the server project. No page or API route can create one.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site for development |
| `npm run build` | Builds the live version |
| `npm run start` | Runs the built version |
| `npm run lint` | Checks the code style |
| `npm run typecheck` | Checks the types |

## Required environment variables

| Name | What it's for |
|---|---|
| `MONGODB_URI` | The database, the same one as the server |
| `BETTER_AUTH_SECRET` | Signs sessions |
| `BETTER_AUTH_URL` | The website's own address |
| `GOOGLE_CLIENT_ID` | Google sign-in |
| `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `NEXT_PUBLIC_API_URL` | The server's address. Everyone can see this one |

## Live website link

https://salonbook-myshphew.vercel.app

## Client and server repository links

- Client: https://github.com/myshphew/SalonBook-Client
- Server: https://github.com/myshphew/SalonBook-Server

## Photos

The photos come from [Unsplash](https://unsplash.com), by Erinada Valpurgieva, Gabriela, Agustin Fernandez, John Arano, Adam Winger, Ionela Mat, mayank sharma, Marília Castelli, QUENTIN Mahe, Victor Meza, Rosa Rafael, freestocks, Chalo Garcia, Stefan Lehner, Ellie Eshaghi, yury kirillov, engin akyurt, Osteo Tuina, Jonathan Borba and Konstantin Shmatov.
