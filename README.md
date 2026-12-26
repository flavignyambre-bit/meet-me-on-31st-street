# Meet Me on 31st Street

A private little street for two people who are far apart. Plain HTML, CSS and JavaScript, no build step and no server to run.

## Launch it with GitHub Pages

1. **Settings, General, Danger Zone, Change visibility:** make the repository public. (GitHub Pages needs a public repository on the free plan. On GitHub Pro you can keep it private.)
2. **Settings, Pages:** under "Build and deployment" choose **Deploy from a branch**, then **main** and **/ (root)**, and save.
3. After a minute or two the address appears at the top of that page.

## Move in

1. One of you opens the site, picks a name and presses **Open our street**.
2. Copy the private link and send it to the other. It contains the key, so share it only with each other and never commit it here.
3. They open it, pick their name, and you are both home. To add another device, open the same link there.

Keep the link somewhere safe. If every device forgets it, nobody can recover what was written.

## What is public and what is not

The code, both first names and the built-in questions are public with the site. What you write is not in this repository. It is encrypted on your device with your key (AES-256-GCM), then kept in three places: on your device, on the other person's device, and in your own Supabase database once that is set up. Supabase and the public relays in `config.js` only ever see encrypted text, its size and your IP addresses.

## Permanent storage

1. In a free [Supabase](https://supabase.com) project, open the SQL editor, paste `supabase/setup.sql` and run it.
2. Put the project URL and the **publishable** key in `config.js`. Both are safe to publish. Never put a secret key there.

The foot of every page then says "Everything is saved online". Supabase pauses free projects after about a week with little use. Nothing is deleted: open the Supabase dashboard and press Resume (possible for a year). The site keeps working from your devices meanwhile and catches up afterwards.

## Make it yours

- `config.js`: names, database and relays
- `content.js` and `bank.js`: questions, this or that, dares, date ideas, drawing words, window prompts. `bank.js` is the big one. Add new lines at the end of a list so saved answers stay with their question.
- `garden.js`: flowers, plants and pots
- `decor.js`: furniture, styles and colours for Maison 31
- `more.js`: date sets, mailbox, florist, Maison 31, Pairs and La Marmotte
- `play.js`: Dinner Rush
- `climb.js`: All the Way Up. The eleven levels and the texts on the platforms are at the top
- `style.css`: colours are at the top

To try it on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

Fonts: Bodoni Moda, Figtree and Pinyon Script (SIL Open Font License). Messaging: MQTT.js and supabase-js (MIT).
