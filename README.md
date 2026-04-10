# 🚀 Life Dashboard (Flask Version)

A full-featured personal life dashboard — Flask backend + beautiful dark UI with Chart.js.

## Setup

```bash
cd flask_dashboard
pip install flask
python app.py
```

Opens at: **http://localhost:5000**

## Structure

```
flask_dashboard/
├── app.py                  # Flask server + all API routes
├── requirements.txt        # Just Flask!
├── templates/
│   └── base.html           # Single HTML shell
├── static/
│   ├── css/main.css        # Full dark theme, sidebar, cards
│   └── js/
│       ├── main.js         # Core: sidebar, nav, toast, charts
│       └── pages.js        # All 9 page renderers
└── data/                   # Auto-created JSON files
```

## Pages

| Page | URL |
|------|-----|
| 🏠 Dashboard | `/home` |
| ✅ Daily Checklist | `/checklist` |
| 📅 Weekly Targets | `/weekly` |
| 📆 Monthly View | `/monthly` |
| 🔥 21-Day Challenge | `/challenge` |
| ⏰ Reminders | `/reminders` |
| 📊 Analytics | `/analytics` |
| 💰 Finance & Goals | `/finance` |
| ⚙️ Settings | `/settings` |

## Features

- Dark theme with vibrant accent colors
- Fully interactive sidebar with XP bar, streak, level badge
- All data saved to `data/` as JSON — no database needed
- Chart.js for beautiful interactive charts
- Habit ring gauge, weekly bar charts, monthly heatmaps
- 21-day challenge grid with confetti on completion
- XP & leveling system (Beginner → Consistent → Disciplined → Legendary)
- Finance tracker with pie charts
- Backup/restore data as ZIP
