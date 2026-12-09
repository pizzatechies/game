# Pizza Stack - store listing kit (Galaxy Store / Google Play)

Everything here is generated from the real game: `node tools/make-store-assets.js` rebuilds the images; the text below is edited by hand.
**Items marked [CONFIRM] are placeholders or claims only you can verify before you submit.**

## 1. Files and where they go

| File | Spec | Use for |
|---|---|---|
| `icon-512.png` | 512 x 512 PNG | App icon (Galaxy Store and Google Play) |
| `screenshots/01..08-*.jpg` | 1080 x 1920 JPG, portrait, real game frames (each under 250 KB) | Phone screenshots. Upload 4 to 8; start with `01-title`, `02-perfect-combo`, `03-pizza-fever`, `05-orbit-galaxy` |
| `screenshots-captioned/01..08-*.jpg` | 1080 x 1920 JPG, marketing captions around the same frames | Promo / "store-style" screenshots. Some stores ask that screenshots show the real app, so keep the raw set as your primary |
| `feature-graphic-1024x500.jpg` | 1024 x 500 JPG | Google Play feature graphic; use as the cover / banner image where Galaxy Store asks for one (check the size in the portal) |

Check the portal's current size rules when you upload: store requirements change, and I wrote these from memory. No tablet or 7-inch images are included. The game is a portrait phone layout.
The ONLINE/OFFLINE status pill and temporary toasts are hidden in the captures, and they use a lightly progressed demo save (some coins and unlocked pizzas), so the shop and missions screens look lived-in. All the gameplay is real.

## 2. Text

**Title** (11 chars): `Pizza Stack`
Check that the name is free in the store and not trademarked before you commit to it. The package id `com.pizzatechnologies.pizzastack` cannot change after publishing. [CONFIRM]

**Short description** (67 chars, 80 max):
`Tap to stack pizza sky-high! One-tap arcade fun, online or offline.`

Alternatives:
- `One-tap pizza stacking. Chain perfects, ignite Pizza Fever, reach the galaxy!` (77)
- `Stack pizza layers, chain perfect drops and climb to the Pizza Galaxy.` (70)

**Full description** (1987 chars, 4000 max):

```
PIZZA STACK: THE ONE-TAP PIZZA TOWER GAME

A fresh pizza slides across the screen. Tap to drop it onto your tower. Line it up perfectly and your stack stays strong. Miss, and whatever hangs over the edge gets sliced off and tumbles away, leaving you a smaller pizza to build on. How high can you stack before you run out of pizza?

Pizza Stack is quick to learn, tough to master and very hard to put down. One finger, one tap, endless "just one more try" runs.

PERFECT DROPS AND PIZZA FEVER
• Land a PERFECT drop to keep every slice of cheese, and hear a musical note that rises with your combo
• Chain perfects to grow your pizza back wider, one layer at a time
• Hit 8 perfects in a row to ignite PIZZA FEVER: rainbow pizzas, bonus points on every layer and a far more forgiving drop zone

CLIMB THROUGH FIVE WORLDS
Your tower rises from the kitchen counter all the way to the stars:
• The Kitchen
• Rooftop
• City Lights
• Orbit
• Pizza Galaxy
The sky changes as you climb, from warm kitchen light to a sunset skyline, glowing city nights and deep space.

UNLOCK 8 PIZZAS
Earn coins on every run and collect them all: Margherita, Pepperoni, Veggie Supreme, Hawaiian, Four Cheese, Inferno, Galaxy Pie and the legendary Golden Pizza.

UPGRADE YOUR KITCHEN
• Thicker Dough: start every run with a wider base
• Coin Magnet: earn more coins on every run
• Chef's Eye: widen the window for a perfect drop

COME BACK EVERY DAY
• Daily rewards with a 7-day streak bonus
• Three fresh missions every day: reach new heights, land perfect drops, build big combos and more

MADE FOR PLAYING ANYWHERE
• 100% ad-free: no banners, no pop-ups, no videos, ever
• Plays fully offline: no internet connection needed
• No account or sign-up needed
• Original lofi-pop soundtrack and satisfying sound effects (switch them off any time)
• Light haptic feedback on perfect drops
• Instant restart for quick sessions on the bus, in a queue or on the sofa

Free to play. Made with love by Pizza Technologies.
```

Optional line to add under "MADE FOR PLAYING ANYWHERE" ONLY once the leaderboard server is deployed (`apiBase` set in `www/js/config.js`); until then the leaderboard is local only, so do not advertise it:
`• [ADD ONLY ONCE THE SCORE SERVER IS LIVE] Compete for a spot on the Top Chefs leaderboard when you're online`

**What's new (v1.0.0):** `First release of Pizza Stack! Tap, stack and chase the Pizza Galaxy.`

**Keywords / tags:** arcade, stacking, tap, casual, one-tap, pizza, offline, lofi, high score, endless

**Category:** Games > Arcade (casual)

## 3. Store questionnaires (draft answers, [CONFIRM] each with your own judgement)

**Content rating:** no violence, no sexual content, no gambling, no user-generated content, no chat. Players choose a display name that appears on the leaderboard (only when the score server is on). Expect an "Everyone / 3+" style rating. No ads.

**Ads:** **No**, the app contains no ads.

**In-app purchases:** none in the Android build today (the web/PC purchase links are not part of the app store build). Update this when you add Play Billing or Samsung IAP.

**Data collected (draft for the Data Safety style form):**
- No advertising ID, no ad or analytics SDKs.
- App activity: gameplay scores and a random player ID, sent only when online and only if you deploy the score server.
- User-chosen display name (optional, shown on the leaderboard).
- No location, contacts, photos, microphone or camera. No account or login.
- Data can be deleted on request (support email) [CONFIRM].
**Privacy policy URL:** `https://pizzastack.pizzatechnologies.dpdns.org/privacy.html` (published from `www/privacy.html` by the Pages workflow). Have a lawyer review it.

## 4. Placeholders to replace [CONFIRM]
- Support email `support@pizzatechnologies.com` is a placeholder in `www/js/config.js` and `www/privacy.html`; make sure you control them.
- Developer / company name exactly as registered with the store.
