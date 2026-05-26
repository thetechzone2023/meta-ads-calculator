# Meta Ads Profit Calculator

A free tool for Meta Ads marketers to predict real profit before spending.

---

## ⚡ Run locally in VS Code (10 minutes)

### Step 1 — Install Node.js
Go to https://nodejs.org → download the LTS version → install it.
Check it worked: open Terminal in VS Code and type `node -v` (should show a version number).

### Step 2 — Open this folder in VS Code
File → Open Folder → select the `meta-ads-calculator` folder.

### Step 3 — Install dependencies
Open the Terminal in VS Code (View → Terminal) and run:
```
npm install
```
This downloads React and Vite. Takes ~1 minute.

### Step 4 — Start the app
```
npm run dev
```
Open your browser and go to: **http://localhost:5173**
Your calculator is running! It hot-reloads as you edit code.

---

## 🚀 Deploy to Vercel (free, 5 minutes)

### Step 1 — Push to GitHub
1. Go to https://github.com → create a free account
2. Create a new repository called `meta-ads-calculator`
3. In VS Code Terminal:
```
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/YOURUSERNAME/meta-ads-calculator.git
git push -u origin main
```

### Step 2 — Deploy on Vercel
1. Go to https://vercel.com → sign up with your GitHub account
2. Click "Add New Project"
3. Import your `meta-ads-calculator` repo
4. Click Deploy — done!

Your app is live at: `https://meta-ads-calculator.vercel.app`

Every time you push to GitHub, Vercel auto-deploys the new version.

### Step 3 — Add custom domain (optional, ~$12/year)
1. Buy a domain on Namecheap (e.g. metaadscalculator.com)
2. In Vercel → your project → Settings → Domains → Add domain
3. Follow the DNS setup instructions (takes ~10 minutes)

---

## 📁 File structure

```
meta-ads-calculator/
├── index.html          ← entry point
├── package.json        ← dependencies
├── vite.config.js      ← build config
└── src/
    ├── main.jsx        ← mounts React app
    ├── App.jsx         ← ALL the calculator logic & UI
    └── index.css       ← global styles
```

Everything is in `src/App.jsx`. That's the only file you'll edit.

---

## 🛠️ How to customize

**Change your brand name:**
Search for "Meta Ads Profit Calculator" in App.jsx and replace with your tool name.

**Change default values:**
In App.jsx, find these lines and change the numbers:
```js
const [budget,    setBudget]    = useState(1000)   // default $1000 budget
const [cpm,       setCpm]       = useState(12)     // default $12 CPM
const [ctr,       setCtr]       = useState(1.5)    // default 1.5% CTR
const [cvr,       setCvr]       = useState(2.5)    // default 2.5% CVR
const [aov,       setAov]       = useState(60)     // default $60 AOV
```

**Add your logo:**
Replace the 📊 emoji in the header section with an `<img>` tag pointing to your logo file.

---

## 📈 What's built in

- ✅ Live funnel predictor (Impressions → Clicks → Purchases)
- ✅ Real net profit calculator (includes COGS, shipping, refunds)
- ✅ Break-even ROAS gauge (visual, updates in real time)
- ✅ Cost breakdown chart
- ✅ Smart optimization tips based on user's numbers
- ✅ CPA, CPC, net margin calculations

## 🔜 Week 2 additions (coming)

- Scenario A/B/C simulator
- Reverse planner (enter revenue goal → get budget)
- PDF export
- Stripe payment integration

---

Made with React + Vite · Deployed on Vercel · Free forever (base version)
