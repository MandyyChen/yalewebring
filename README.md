# yale webring

a web ring for yale computing majors to add to their personal websites :)

**[yalewebring.vercel.app](https://yalewebring.vercel.app)**

## what's a webring?

a webring is a loop of personal websites that link to each other. every member puts a small
widget on their site with two arrows: one goes to the previous site in the ring, one goes to the
next. click "next" enough times and you visit everyone and end up back where you started. it's an
old-internet way to find people's work without an algorithm in the middle.

this ring is for yale computing majors who have a personal site: a portfolio, a blog, a page of
things you've made.

## how it works

the whole ring lives in one file, [`members.json`](members.json). the order of that list is the
order of the ring: the last person links back to the first. the site builds a set of tiny redirect
pages from it:

| link | goes to |
| --- | --- |
| `/<your-id>/next` | the site after yours in the ring |
| `/<your-id>/prev` | the site before yours |
| `/random` | a random member's site (not yours, if you came from your site) |
| `/` | the ring's homepage, listing everyone |

so your widget only ever links to your own `next` and `prev` pages. when someone new joins, the
redirects update on their own and you never have to touch your site again.

## joining

you need a GitHub account and a site that's already live on `https://`. it takes about five
minutes.

### 1. make your entry

the easiest way: go to **[yalewebring.vercel.app/join](https://yalewebring.vercel.app/join)**, fill
in the form, and copy the entry it makes. or write it by hand:

```json
{
  "id": "handsome-dan",
  "name": "Handsome Dan",
  "url": "https://handsomedan.com",
  "year": 2028,
  "major": "Computer Science"
}
```

| field | required? | what it is |
| --- | --- | --- |
| `id` | yes | your slug, used in your ring links. lowercase letters, numbers and dashes, e.g. `handsome-dan` |
| `name` | yes | your name as you want it listed |
| `url` | yes | your site, starting with `https://` |
| `year` | no | graduation year, as a number without quotes: `2028` |
| `major` | no | your major, or anything short you'd like next to your name |

### 2. add yourself to `members.json`

1. open [`members.json` in the GitHub editor](https://github.com/MandyyChen/yalewebring/edit/main/members.json).
   if you aren't a collaborator, GitHub will offer to fork the repo for you. say yes.
2. go to the end of the list. add a comma after the last `}`, then paste your entry before the
   closing `]`.
3. click **commit changes...**, write a message like `add handsome dan`, and click
   **propose changes**.
4. click **create pull request**.

> **always add yourself at the end.** the order of the list is the order of the ring, so adding
> yourself in the middle would shuffle everyone else's neighbours. the checks will stop you if
> you move anyone.

### 3. wait for the checks

a GitHub Action runs on your pull request and checks that:

- `members.json` is still valid json
- every entry has the right fields, and your `id` and site aren't already in the ring
- nobody else got moved around
- your site actually loads
- the site still builds

if something's wrong, the check fails and its log says what to fix (click **details** next to the
failed check). fix it by editing the file again in your fork; the pull request updates on its own.
it will also remind you, without failing, if it can't find the widget on your site yet.

once the checks are green a maintainer will merge it, and you're in the ring.

### 4. add the widget to your site

the [join page](https://yalewebring.vercel.app/join) gives you a widget with your id filled in. it's
plain html, so it works on any site (squarespace, wix, github pages, astro, next, a single
`index.html`...). paste it wherever you like, usually your footer. the simplest version:

```html
<span class="yale-webring">
  <a href="https://yalewebring.vercel.app/handsome-dan/prev">&larr;</a>
  <a href="https://yalewebring.vercel.app/">yale webring</a>
  <a href="https://yalewebring.vercel.app/handsome-dan/next">&rarr;</a>
</span>
```

#### making it yours

the join page has a few starting looks:

- **text**: `← yale webring →`, in your site's own font
- **pill**: the same, inside a rounded outline
- **mini**: just `← yale →`, for minimal footers

pick any colour, or tick "match my site's link color" so it blends in. past that, restyle it
however you want: target `.yale-webring` in your own css, swap the arrows for your own icons or
images, change the words. the only rules are that your **prev** and **next** links stay pointed at
`/<your-id>/prev` and `/<your-id>/next`, and that it's somewhere visitors can find it.

## updating or leaving

- **new url, name, year or major?** edit your entry in `members.json` and open a pull request. keep
  your `id` the same so your widget keeps working.
- **leaving?** delete your entry (and the comma before it) in a pull request, and take the widget
  off your site. the people on either side of you will link to each other automatically.

sites that are offline for a long time may be removed so the ring doesn't have dead ends.

## running it locally

it's a small [astro](https://astro.build) site with no database and no backend.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # builds to dist/
npm run validate   # checks members.json like ci does (minus loading the sites)
```

```
members.json                 the ring, in order
src/ring.ts                  reads members.json, works out prev/next
src/widget.ts                builds the widget html for the join page
src/pages/index.astro        homepage and member list
src/pages/join.astro         entry and widget builder
src/pages/[id]/next.astro    redirect to the next site, one per member
src/pages/[id]/prev.astro    redirect to the previous site
src/pages/random.astro       redirect to a random site
scripts/validate.mjs         the checks pull requests have to pass
.github/workflows/           runs those checks on every pull request
```

## for maintainers

- merge a join pull request once its checks are green and it looks like a real personal site of a
  yale student. vercel redeploys on merge.
- if the ring gets its own domain, change `site` in [`astro.config.mjs`](astro.config.mjs) and the
  links in this readme. members' widgets point at the old url, so keep it redirecting.

inspired by the [uoft webring](https://github.com/uoft-webring/webring), kept deliberately small.
