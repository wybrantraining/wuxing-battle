# 五行之战 · THE BATTLE OF FIVE ELEMENTS
## Setup Guide

---

## 📁 Project Files
```
wuxing-battle/
├── index.html      ← Main app (open this)
├── style.css       ← All styles
├── script.js       ← All game logic + Firebase sync
└── README.md       ← This file
```

---

## 🔥 Firebase Setup (Real-Time Sync)

### Step 1: Create Firebase Project
1. Go to https://console.firebase.google.com
2. Click **"Add project"** → name it (e.g. `wuxing-battle`)
3. Disable Google Analytics (optional) → **Create project**

### Step 2: Create Realtime Database
1. In left sidebar → **Build → Realtime Database**
2. Click **"Create Database"**
3. Choose your region → **Start in test mode** (for development)

### Step 3: Get Your Config
1. Go to **Project Settings** (gear icon) → **General**
2. Scroll to **"Your apps"** → Click **`</>`** (Web)
3. Register your app → Copy the `firebaseConfig` object

### Step 4: Paste Config into script.js
Open `script.js` and replace lines at the top:

```javascript
const FIREBASE_CONFIG = {
  apiKey:            "YOUR_ACTUAL_API_KEY",
  authDomain:        "your-project.firebaseapp.com",
  databaseURL:       "https://your-project-default-rtdb.firebaseio.com",
  projectId:         "your-project-id",
  storageBucket:     "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abcdef"
};
```

### Step 5: Set Database Rules (for testing)
In Firebase Console → Realtime Database → Rules:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```
> ⚠️ For production, restrict these rules to authenticated users.

---

## 🌐 Hosting on GitHub Pages

1. Create a GitHub repository (e.g. `wuxing-battle`)
2. Upload all 3 files: `index.html`, `style.css`, `script.js`
3. Go to **Settings → Pages**
4. Source: **Deploy from a branch** → `main` → `/root`
5. Save → Your app will be live at `https://yourusername.github.io/wuxing-battle`

---

## 🚀 Hosting on Netlify

1. Go to https://netlify.com → Sign up free
2. Drag & drop your project folder onto the Netlify dashboard
3. Done! Netlify gives you a URL instantly.

**Or via Netlify CLI:**
```bash
npm install -g netlify-cli
cd wuxing-battle
netlify deploy --prod
```

---

## 🖥️ Multi-Device Setup

For a team-building event:
- **Admin device** → Open app → Click **Admin** tab
- **Participant tablets** → Open same URL → Click **Participant** tab
- **Projector/TV** → Open same URL → Click **Scoreboard** tab

All devices sync in real-time via Firebase!

**Offline fallback**: If Firebase is not configured or network fails, the app automatically switches to `localStorage` mode (single-device only).

---

## 🎮 How to Run a Game

### Before the game:
1. Admin → **Team Management** → Add all teams with colors
2. Admin → **Grid Setup** → Select each team → Place elements → Save
   - Or use **Auto Fill** for quick setup
3. Share the URL with all participants

### During the game:
1. Teams view their own grid on their tablet (Participant tab)
2. Teams choose which coordinate to attack
3. Admin → **Attack System** → Enter attacking team + coordinate + defending team + coordinate → **Execute Attack**
4. Battle animation plays, scores update live on all devices
5. Scoreboard tab shows live rankings

### After the game:
- Use **Export** to save the game record as JSON
- Use **Reset Game** to start fresh

---

## 🔧 Troubleshooting

| Problem | Solution |
|---|---|
| Firebase not syncing | Check your config in script.js matches Firebase console exactly |
| Sync dot stays grey | Firebase databaseURL must be exact (include `https://` and `-default-rtdb`) |
| Grid validation warnings | Neighbor placement rules: check the RELATED element chart |
| App not loading | Make sure all 3 files are in the same folder |
| Sound not playing | Click anywhere on the page first (browser requires user interaction) |
| Fullscreen not working | Use HTTPS hosting (required by browsers) |

---

## 🎨 Customization

### Change colors (style.css line ~10):
```css
--fire:  #ff3a1a;   /* Fire element color */
--earth: #d4a017;   /* Earth element color */
/* etc. */
```

### Add more languages (script.js):
```javascript
const T = {
  en: { ... },
  zh: { ... },
  bm: { ... },
  /* add your language: */
  jp: { tagline: 'Japanese text...', ... }
};
```

---

## 📜 Game Rules Summary

| Attacker | Defender | Attacker | Defender |
|----------|----------|----------|----------|
| 相克 Counter | -  | +100 | -200 |
| 相生 Generate | - | +100 | +200 |
| Same element | Same | +100 | +100 |
| No relation | - | 0 | 0 |
| Any | Bomb | -200 | 0 |
| Any | Penalty | 0 | 0 + mini-challenge |
| Any | Safe | 0 | 0 |

**Conquering cycle (相克):** Water→Fire→Metal→Wood→Earth→Water  
**Generating cycle (相生):** Wood→Fire→Earth→Metal→Water→Wood

---

Built with ❤️ for team building · 五行之战 © 2025
