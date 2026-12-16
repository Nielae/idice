# iDICE website in React

Next.js (App Router), React and TypeScript. Every page is built in advance as plain HTML, so any web host can serve it.
No other packages: the styles are one plain stylesheet.

    npm install
    npm run dev        # http://localhost:3100
    npm run typecheck
    npm run build      # writes the finished site to /out

## Where things are

| Folder | What it holds |
|---|---|
| `app/` | One folder per page, plus `layout.tsx` (header, footer, settings) and `site.css` |
| `components/ui` | Buttons, links, tabs, headlines, notices, lists |
| `components/site` | Header, footer, settings, contact form, closing band, and `DetailPage`: the layout of every fund and programme |
| `components/check` | The eligibility checks (`checks.tsx` holds their questions) and the state picker |
| `components/home`, `news`, `stories` | Parts used by those pages |
| `content/programmes.ts` | Every fund and programme: name, status, key facts. Change a status here and every list follows |
| `content/site.ts`, `zones.ts` | Menus, contacts, official sites; the Skills to Jobs zones and forms |
| `content/news.json`, `founders.json` | News stories and founders |
| `lib/content.ts` | The content layer for news and founders. Pages only ask these functions for content |
| `lib/routes.ts` | Every address, inside and outside the site |

## Connecting a CMS

Change the insides of the functions in `lib/content.ts` so they fetch from the CMS and return the same types. No page or component
needs to change. Programmes can move the same way: `content/programmes.ts` is plain data. Page wording is in the page files.

## Adding a page

Create `app/<name>/page.tsx`, wrap it in `<Page>` (or `<DetailPage>` for a fund or programme), then add its address to `PAGES` in
`lib/routes.ts`. Link to it with `page("<name>")`. A link to a page that does not exist stops the build.

## While both versions exist

This branch holds the React version only. The current HTML site is on `main` and is still the master copy: `app/site.css`, `public/assets`,
`content/news.json` and `content/founders.json` are brought across from it, so change those there first. Other wording has to be
changed in both. Merging this branch into `main` replaces the HTML site.

`vercel.json` sends the prototype's old addresses (`/fund-boi-debt.html`) to the new ones. Another host needs the same list.

Build on Linux or macOS for release. On Windows, Next.js misnames some preload files in `/out`; pages still work, with a 404 in the console.
