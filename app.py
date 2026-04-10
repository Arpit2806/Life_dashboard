"""
app.py — Flask Life Dashboard backend.
Run: python app.py  → opens at http://localhost:5000
"""

from flask import Flask, render_template, request, jsonify, send_file
import json, os, zipfile, io, calendar
from datetime import date, datetime, timedelta
from pathlib import Path
from collections import Counter

app = Flask(__name__)
DATA_DIR = Path("data")

# ── Helpers ───────────────────────────────────────────────────────────────────

def ensure_data():
    DATA_DIR.mkdir(exist_ok=True)

def load_json(fname, default=None):
    ensure_data()
    path = DATA_DIR / fname
    if not path.exists():
        return default if default is not None else {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except:
        return default if default is not None else {}

def save_json(fname, data):
    ensure_data()
    (DATA_DIR / fname).write_text(json.dumps(data, indent=2, default=str), encoding="utf-8")

def default_profile():
    return {
        "name": "Champion", "wake_up_time": "06:00", "timezone": "Asia/Kolkata",
        "xp": 0, "level": "Beginner", "streak": 0, "last_active_date": "",
        "accent_color": "#FF6B6B", "openweather_api_key": "", "top_priorities": ["", "", ""],
        "custom_habits": [
            {"name": "Meditation", "emoji": "🧘", "category": "Wellness"},
            {"name": "Gym / Workout", "emoji": "💪", "category": "Health"},
            {"name": "Reading", "emoji": "📚", "category": "Learning"},
            {"name": "Journaling", "emoji": "📝", "category": "Mindfulness"},
            {"name": "Cold Shower", "emoji": "🚿", "category": "Health"},
            {"name": "Screen-Free Time", "emoji": "📵", "category": "Wellness"},
        ],
        "weekly_targets": {"Meditation": 7, "Gym / Workout": 5, "Reading": 7,
                           "Journaling": 7, "Cold Shower": 5, "Screen-Free Time": 5},
    }

def default_daily_log(d=None):
    d = d or date.today().isoformat()
    return {"date": d, "habits": {}, "study_hours": 0, "deep_work_hours": 0,
            "gratitude": "", "water_glasses": 0, "mood": 5, "energy": 5,
            "sleep_hours": 7, "steps": 0, "win_of_day": "", "improve_tomorrow": "",
            "tomorrow_priorities": ["", "", ""], "day_rating": 5, "xp_earned": 0}

def get_profile():
    p = load_json("user_profile.json", default_profile())
    for k, v in default_profile().items():
        if k not in p:
            p[k] = v
    return p

def get_level(xp):
    if xp < 500: return "🌱 Beginner"
    if xp < 1500: return "⚡ Consistent"
    if xp < 3000: return "🔥 Disciplined"
    return "🏆 Legendary"

def get_level_pct(xp):
    thresholds = [(0,500),(500,1500),(1500,3000),(3000,4000)]
    for lo, hi in thresholds:
        if xp < hi:
            return int((xp - lo) / (hi - lo) * 100)
    return 100

def today_str(): return date.today().isoformat()

def calc_xp(log, total_habits):
    done = sum(1 for v in log.get("habits", {}).values() if v.get("done"))
    xp = done * 10
    if done == total_habits and total_habits > 0: xp += 50
    return xp

def get_week_dates():
    today = date.today()
    mon = today - timedelta(days=today.weekday())
    return [(mon + timedelta(days=i)).isoformat() for i in range(7)]

QUOTES = [
    ("The secret of getting ahead is getting started.", "Mark Twain"),
    ("It always seems impossible until it's done.", "Nelson Mandela"),
    ("Discipline is the bridge between goals and accomplishment.", "Jim Rohn"),
    ("We are what we repeatedly do. Excellence is not an act, but a habit.", "Aristotle"),
    ("The only way to do great work is to love what you do.", "Steve Jobs"),
    ("Believe you can and you're halfway there.", "Theodore Roosevelt"),
    ("Success is the sum of small efforts, repeated day in and day out.", "Robert Collier"),
    ("Don't stop when you're tired. Stop when you're done.", "Unknown"),
    ("Push yourself, because no one else is going to do it for you.", "Unknown"),
    ("Great things never come from comfort zones.", "Unknown"),
    ("Your future is created by what you do today, not tomorrow.", "Robert Kiyosaki"),
    ("Hardships often prepare ordinary people for an extraordinary destiny.", "C.S. Lewis"),
    ("Opportunities don't happen. You create them.", "Chris Grosser"),
    ("I find that the harder I work, the more luck I seem to have.", "Thomas Jefferson"),
    ("The difference between ordinary and extraordinary is that little extra.", "Jimmy Johnson"),
    ("Whether you think you can or think you can't, you're right.", "Henry Ford"),
    ("Creativity is intelligence having fun.", "Albert Einstein"),
    ("What you do today can improve all your tomorrows.", "Ralph Marston"),
    ("The road to success and the road to failure are almost exactly the same.", "Colin R. Davis"),
    ("Action is the foundational key to all success.", "Pablo Picasso"),
]

def get_quote():
    idx = date.today().toordinal() % len(QUOTES)
    return QUOTES[idx]

def get_greeting():
    h = datetime.now().hour
    if 5 <= h < 12: return "Good morning"
    if 12 <= h < 17: return "Good afternoon"
    if 17 <= h < 21: return "Good evening"
    return "Good night"

# ── Page Routes ───────────────────────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("base.html", page="home")

@app.route("/home")
def home(): return render_template("base.html", page="home")

@app.route("/checklist")
def checklist(): return render_template("base.html", page="checklist")

@app.route("/weekly")
def weekly(): return render_template("base.html", page="weekly")

@app.route("/monthly")
def monthly(): return render_template("base.html", page="monthly")

@app.route("/challenge")
def challenge(): return render_template("base.html", page="challenge")

@app.route("/reminders")
def reminders(): return render_template("base.html", page="reminders")

@app.route("/analytics")
def analytics(): return render_template("base.html", page="analytics")

@app.route("/finance")
def finance(): return render_template("base.html", page="finance")

@app.route("/settings")
def settings(): return render_template("base.html", page="settings")

# ── API Routes ────────────────────────────────────────────────────────────────

@app.route("/api/sidebar")
def api_sidebar():
    p = get_profile()
    xp = p.get("xp", 0)
    today = today_str()
    logs = load_json("daily_logs.json", {})
    today_log = logs.get(today, {})
    habits_done = sum(1 for v in today_log.get("habits", {}).values() if v.get("done"))
    total = len(p.get("custom_habits", []))
    return jsonify({
        "name": p.get("name", "Champion"),
        "xp": xp, "level": get_level(xp), "level_pct": get_level_pct(xp),
        "streak": p.get("streak", 0),
        "habits_done": habits_done, "total_habits": total,
        "accent_color": p.get("accent_color", "#FF6B6B"),
    })

@app.route("/api/home")
def api_home():
    p = get_profile()
    logs = load_json("daily_logs.json", {})
    today = today_str()
    today_log = logs.get(today, default_daily_log(today))
    habits = p.get("custom_habits", [])
    total = len(habits)
    done = sum(1 for h in habits if today_log.get("habits", {}).get(h["name"], {}).get("done"))
    xp = p.get("xp", 0)
    quote_text, quote_author = get_quote()

    week_dates = get_week_dates()
    week_counts = []
    for d in week_dates:
        log = logs.get(d, {})
        cnt = sum(1 for v in log.get("habits", {}).values() if v.get("done"))
        week_counts.append(cnt)

    # Habit status list
    habit_status = [{"name": h["name"], "emoji": h["emoji"],
                     "done": today_log.get("habits", {}).get(h["name"], {}).get("done", False)}
                    for h in habits]

    # Active challenges
    challenges = load_json("challenges.json", [])
    active_ch = [c for c in challenges if not c.get("completed") and not c.get("failed")]
    active_challenges = []
    for c in active_ch[:3]:
        days_done = sum(1 for d in c.get("days", {}).values() if d.get("done"))
        active_challenges.append({"name": c["name"], "days_done": days_done, "pct": int(days_done/21*100)})

    return jsonify({
        "greeting": get_greeting(), "name": p.get("name", "Champion"),
        "date_label": date.today().strftime("%A, %d %B %Y"),
        "quote_text": quote_text, "quote_author": quote_author,
        "xp": xp, "level": get_level(xp), "level_pct": get_level_pct(xp),
        "streak": p.get("streak", 0), "habits_done": done, "total_habits": total,
        "pct": int(done/total*100) if total > 0 else 0,
        "week_counts": week_counts,
        "habit_status": habit_status,
        "active_challenges": active_challenges,
        "priorities": p.get("top_priorities", ["", "", ""]),
        "mood": today_log.get("mood", 0),
        "xp_today": calc_xp(today_log, total),
        "is_morning": 5 <= datetime.now().hour < 9,
    })

@app.route("/api/checklist")
def api_checklist():
    p = get_profile()
    logs = load_json("daily_logs.json", {})
    today = today_str()
    if today not in logs:
        logs[today] = default_daily_log(today)
    log = logs[today]
    habits = p.get("custom_habits", [])
    total = len(habits)
    return jsonify({
        "habits": habits, "log": log,
        "streak": p.get("streak", 0), "xp": p.get("xp", 0),
        "xp_today": calc_xp(log, total), "total_habits": total,
        "habits_done": sum(1 for h in habits if log.get("habits", {}).get(h["name"], {}).get("done")),
        "show_review": datetime.now().hour >= 18,
    })

@app.route("/api/checklist/save", methods=["POST"])
def api_checklist_save():
    data = request.json
    p = get_profile()
    logs = load_json("daily_logs.json", {})
    today = today_str()
    if today not in logs:
        logs[today] = default_daily_log(today)
    log = logs[today]

    field = data.get("field")
    value = data.get("value")

    if field == "habit":
        hname = data.get("habit_name")
        if "habits" not in log: log["habits"] = {}
        if hname not in log["habits"]: log["habits"][hname] = {}
        log["habits"][hname]["done"] = value
        if data.get("note"): log["habits"][hname]["note"] = data.get("note")
        if data.get("time"): log["habits"][hname]["time"] = data.get("time")
    elif field in log:
        log[field] = value
    else:
        log[field] = value

    total = len(p.get("custom_habits", []))
    xp_today = calc_xp(log, total)
    log["xp_earned"] = xp_today

    # Update cumulative XP
    prev_xp = log.get("_prev_xp", 0)
    delta = xp_today - prev_xp
    if delta > 0:
        p["xp"] = p.get("xp", 0) + delta
        log["_prev_xp"] = xp_today
        p["level"] = get_level(p["xp"])
        save_json("user_profile.json", p)

    # Update streak
    p["last_active_date"] = today
    save_json("user_profile.json", p)
    save_json("daily_logs.json", logs)
    return jsonify({"ok": True, "xp_today": xp_today, "total_xp": p.get("xp", 0)})

@app.route("/api/weekly")
def api_weekly():
    p = get_profile()
    logs = load_json("daily_logs.json", {})
    habits = p.get("custom_habits", [])
    targets = p.get("weekly_targets", {})
    week_dates = get_week_dates()
    day_names = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]

    stats = []
    for h in habits:
        hname = h["name"]
        target = targets.get(hname, 5)
        done_days = []
        for d in week_dates:
            done = logs.get(d, {}).get("habits", {}).get(hname, {}).get("done", False)
            done_days.append(done)
        done_count = sum(done_days)
        stats.append({
            "name": hname, "emoji": h.get("emoji","•"),
            "target": target, "done": done_count,
            "pct": int(min(done_count/target,1)*100) if target>0 else 0,
            "days": done_days,
        })

    targets_hit = sum(1 for s in stats if s["done"] >= s["target"])
    score = int(targets_hit/len(stats)*100) if stats else 0

    day_totals = []
    for i, d in enumerate(week_dates):
        log = logs.get(d, {})
        cnt = sum(1 for v in log.get("habits",{}).values() if v.get("done"))
        day_totals.append({"day": day_names[i], "count": cnt})

    return jsonify({"stats": stats, "day_names": day_names, "targets_hit": targets_hit,
                    "score": score, "day_totals": day_totals, "targets": targets,
                    "total": len(stats)})

@app.route("/api/weekly/targets", methods=["POST"])
def api_weekly_targets_save():
    p = get_profile()
    p["weekly_targets"] = request.json
    save_json("user_profile.json", p)
    return jsonify({"ok": True})

@app.route("/api/monthly")
def api_monthly():
    year = int(request.args.get("year", date.today().year))
    month = int(request.args.get("month", date.today().month))
    p = get_profile()
    logs = load_json("daily_logs.json", {})
    habits = p.get("custom_habits", [])

    # Build month dates
    _, days_in_month = calendar.monthrange(year, month)
    month_dates = [(date(year, month, d)).isoformat() for d in range(1, days_in_month+1)]

    # Stats
    active_days = sum(1 for d in month_dates if any(v.get("done") for v in logs.get(d,{}).get("habits",{}).values()))
    moods = [logs[d]["mood"] for d in month_dates if d in logs and logs[d].get("mood")]
    avg_mood = round(sum(moods)/len(moods),1) if moods else None

    # Best streak this month
    best_streak = cur = 0
    for d in month_dates:
        has = any(v.get("done") for v in logs.get(d,{}).get("habits",{}).values())
        cur = cur+1 if has else 0
        best_streak = max(best_streak, cur)

    # Trend data
    trend_data = []
    for d in month_dates:
        log = logs.get(d, {})
        trend_data.append({
            "date": d, "mood": log.get("mood"), "energy": log.get("energy"),
            "sleep": log.get("sleep_hours"), "study": log.get("study_hours"),
        })

    # Habit grid: habit x day
    habit_grid = []
    for h in habits:
        row = {"name": h["name"], "emoji": h.get("emoji","•"),
               "days": [1 if logs.get(d,{}).get("habits",{}).get(h["name"],{}).get("done") else 0 for d in month_dates]}
        habit_grid.append(row)

    return jsonify({
        "year": year, "month": month,
        "month_name": calendar.month_name[month],
        "active_days": active_days, "total_days": len(month_dates),
        "avg_mood": avg_mood, "best_streak": best_streak,
        "trend_data": trend_data, "habit_grid": habit_grid,
        "day_labels": [str(d) for d in range(1, days_in_month+1)],
    })

@app.route("/api/monthly/export")
def api_monthly_export():
    year = int(request.args.get("year", date.today().year))
    month = int(request.args.get("month", date.today().month))
    p = get_profile()
    logs = load_json("daily_logs.json", {})
    habits = p.get("custom_habits", [])
    _, days_in_month = calendar.monthrange(year, month)
    month_dates = [(date(year, month, d)).isoformat() for d in range(1, days_in_month+1)]

    rows = ["date,mood,energy,sleep,study,water,steps," + ",".join(h["name"] for h in habits)]
    for d in month_dates:
        log = logs.get(d, {})
        habit_vals = ",".join("1" if log.get("habits",{}).get(h["name"],{}).get("done") else "0" for h in habits)
        rows.append(f"{d},{log.get('mood','')},{log.get('energy','')},{log.get('sleep_hours','')},{log.get('study_hours','')},{log.get('water_glasses','')},{log.get('steps','')},{habit_vals}")

    buf = io.BytesIO("\n".join(rows).encode())
    return send_file(buf, mimetype="text/csv", as_attachment=True,
                     download_name=f"life_dashboard_{year}_{month:02d}.csv")

@app.route("/api/challenges")
def api_challenges():
    return jsonify(load_json("challenges.json", []))

@app.route("/api/challenges/create", methods=["POST"])
def api_challenges_create():
    data = request.json
    chs = load_json("challenges.json", [])
    chs.append({
        "id": len(chs)+1, "name": data["name"],
        "start_date": data.get("start_date", today_str()),
        "target": data.get("target", ""),
        "days": {}, "completed": False, "failed": False,
    })
    save_json("challenges.json", chs)
    return jsonify({"ok": True})

@app.route("/api/challenges/checkin", methods=["POST"])
def api_challenges_checkin():
    data = request.json
    chs = load_json("challenges.json", [])
    for c in chs:
        if c["id"] == data["id"]:
            if "days" not in c: c["days"] = {}
            c["days"][today_str()] = {"done": data["done"], "note": data.get("note","")}
            done_count = sum(1 for d in c["days"].values() if d.get("done"))
            start = date.fromisoformat(c["start_date"])
            day_num = (date.today() - start).days + 1
            if done_count >= 21 or day_num >= 21:
                c["completed"] = True
            break
    save_json("challenges.json", chs)
    return jsonify({"ok": True, "completed": c.get("completed", False)})

@app.route("/api/challenges/delete", methods=["POST"])
def api_challenges_delete():
    chs = load_json("challenges.json", [])
    cid = request.json["id"]
    chs = [c for c in chs if c["id"] != cid]
    save_json("challenges.json", chs)
    return jsonify({"ok": True})

@app.route("/api/reminders")
def api_reminders():
    return jsonify(load_json("reminders.json", []))

@app.route("/api/reminders/save", methods=["POST"])
def api_reminders_save():
    save_json("reminders.json", request.json)
    return jsonify({"ok": True})

@app.route("/api/reminders/add", methods=["POST"])
def api_reminders_add():
    rems = load_json("reminders.json", [])
    data = request.json
    rems.append({"id": len(rems)+1, "name": data["name"], "time": data["time"],
                 "message": data.get("message",""), "days": data.get("days", list(range(7)))})
    save_json("reminders.json", rems)
    return jsonify({"ok": True})

@app.route("/api/reminders/delete", methods=["POST"])
def api_reminders_delete():
    rems = load_json("reminders.json", [])
    rems = [r for r in rems if r["id"] != request.json["id"]]
    save_json("reminders.json", rems)
    return jsonify({"ok": True})

@app.route("/api/analytics")
def api_analytics():
    p = get_profile()
    logs = load_json("daily_logs.json", {})
    habits = p.get("custom_habits", [])

    df_rows = []
    for d_str, log in sorted(logs.items()):
        row = {"date": d_str, "mood": log.get("mood"), "energy": log.get("energy"),
               "sleep": log.get("sleep_hours"), "study": log.get("study_hours"),
               "xp": log.get("xp_earned", 0), "day_rating": log.get("day_rating")}
        for h in habits:
            row[h["name"]] = 1 if log.get("habits",{}).get(h["name"],{}).get("done") else 0
        df_rows.append(row)

    # Streak leaderboard
    def streak(col):
        vals = [r.get(col,0) for r in df_rows][::-1]
        s = 0
        for v in vals:
            if v: s += 1
            else: break
        return s

    def longest_streak(col):
        vals = [r.get(col,0) for r in df_rows]
        best = cur = 0
        for v in vals:
            if v: cur+=1; best=max(best,cur)
            else: cur=0
        return best

    habit_streaks = [{"name": h["name"], "emoji": h.get("emoji","•"),
                      "current": streak(h["name"]), "longest": longest_streak(h["name"])}
                     for h in habits]
    habit_streaks.sort(key=lambda x: x["current"], reverse=True)

    # Word freq
    from collections import Counter
    words = []
    for log in logs.values():
        for w in str(log.get("gratitude","")).lower().split():
            w = w.strip(".,!?;:'\"")
            if len(w)>3 and w not in {"that","this","with","have","been","from","they","were","also","what","when"}:
                words.append(w)
    word_freq = dict(Counter(words).most_common(15))

    # Personal records
    moods = [(d,l.get("mood",0)) for d,l in logs.items() if l.get("mood")]
    best_mood = max(moods, key=lambda x:x[1]) if moods else None
    studies = [(d,l.get("study_hours",0)) for d,l in logs.items() if l.get("study_hours")]
    best_study = max(studies, key=lambda x:x[1]) if studies else None

    # This week vs last week
    today = date.today()
    mon = today - timedelta(days=today.weekday())
    last_mon = mon - timedelta(weeks=1)

    def week_avg(metric, start):
        vals = []
        for i in range(7):
            d = (start + timedelta(days=i)).isoformat()
            v = logs.get(d, {}).get(metric)
            if v is not None: vals.append(v)
        return round(sum(vals)/len(vals),1) if vals else None

    trends = {}
    for m in ["mood","energy","sleep","study"]:
        this = week_avg(m, mon)
        last = week_avg(m, last_mon)
        trends[m] = {"this": this, "last": last,
                     "delta": round(this-last,1) if this and last else None}

    return jsonify({
        "rows": df_rows, "habit_streaks": habit_streaks,
        "word_freq": word_freq, "trends": trends,
        "best_mood": best_mood, "best_study": best_study,
        "total_xp": p.get("xp",0),
    })

@app.route("/api/finance")
def api_finance():
    return jsonify(load_json("finance.json", {"transactions":[],"monthly_savings_goal":10000,"long_term_goals":[]}))

@app.route("/api/finance/transaction", methods=["POST"])
def api_finance_transaction():
    f = load_json("finance.json", {"transactions":[],"monthly_savings_goal":10000,"long_term_goals":[]})
    data = request.json
    f["transactions"].append({
        "date": today_str(), "type": data["type"],
        "amount": data["amount"], "category": data["category"], "note": data.get("note","")
    })
    save_json("finance.json", f)
    return jsonify({"ok":True})

@app.route("/api/finance/save", methods=["POST"])
def api_finance_save():
    save_json("finance.json", request.json)
    return jsonify({"ok":True})

@app.route("/api/profile")
def api_profile():
    return jsonify(get_profile())

@app.route("/api/profile/save", methods=["POST"])
def api_profile_save():
    p = get_profile()
    p.update(request.json)
    save_json("user_profile.json", p)
    return jsonify({"ok":True})

@app.route("/api/backup")
def api_backup():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        DATA_DIR.mkdir(exist_ok=True)
        for f in DATA_DIR.glob("*.json"):
            zf.write(f, f.name)
    buf.seek(0)
    return send_file(buf, mimetype="application/zip", as_attachment=True,
                     download_name=f"life_dashboard_backup_{today_str()}.zip")

@app.route("/api/reset/today", methods=["POST"])
def api_reset_today():
    logs = load_json("daily_logs.json", {})
    logs[today_str()] = default_daily_log()
    save_json("daily_logs.json", logs)
    return jsonify({"ok":True})

@app.route("/api/reset/all", methods=["POST"])
def api_reset_all():
    for f in DATA_DIR.glob("*.json"):
        f.unlink()
    return jsonify({"ok":True})

if __name__ == "__main__":
    ensure_data()
    print("🚀 Life Dashboard running at http://localhost:5000")
    app.run(debug=True, port=5000)
