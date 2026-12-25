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

The code, both first names and the built-in questions are public with the site. What you write is not in this repository. It is stored on your devices and passed between them, encrypted with your key (AES-256-GCM), through two free public MQTT relays listed in `config.js`. The relays can see that encrypted messages pass, their size and your IP addresses, but not what they say. They come with no guarantee of uptime. Your devices each keep a full copy and fill in whatever a relay loses, the next time you connect.

## Make it yours

- `config.js`: names and relays
- `content.js`: questions, dares, date ideas, window prompts. Add new lines at the end of a list so saved answers stay with their question.
- `style.css`: colours are at the top

To try it on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

Fonts: Bodoni Moda, Figtree and Pinyon Script (SIL Open Font License). Messaging: MQTT.js (MIT).
