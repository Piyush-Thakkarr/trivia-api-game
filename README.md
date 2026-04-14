# ⚡ TriviaBlitz

> A fast-paced, beautifully designed trivia quiz game built for **MLH Global Hack Week API 2026**.

![TriviaBlitz Screenshot](screenshot.png)

## 🎮 Live Demo

**[Play TriviaBlitz → https://piyush-thakkarr.github.io/trivia-api-game/](https://piyush-thakkarr.github.io/trivia-api-game/)**

---

## 🚀 What Is It?

TriviaBlitz is a single-page trivia quiz game that challenges you to answer 10 questions against a 15-second countdown timer. Choose your category, pick your difficulty, and race the clock!

**Built with pure HTML, CSS & JavaScript — no frameworks, no build tools, just vibes.**

---

## ✨ Features

- **10 random trivia questions** fetched live from the Open Trivia Database API
- **Category selector** — 20+ categories (Science, History, Sports, Pop Culture, and more)
- **Difficulty levels** — Easy, Medium, Hard
- **15-second countdown timer** per question with a color-changing progress bar (green → yellow → red)
- **Score tracking** with animated counter
- **Streak tracker** — how many correct answers in a row?
- **Correct answer revealed** in green when you pick the wrong one
- **Final score screen** with animated ring chart and confetti for good scores
- **Play Again** with one click

### Design Highlights

- Dark theme with gradient background
- Glassmorphism cards with blur & transparency
- Smooth hover effects & answer animations
- Animated floating particle background
- Responsive — works great on mobile
- Google Fonts (Inter + Space Grotesk)
- Confetti celebration animation on the result screen

---

## 🌐 API Used

**[Open Trivia Database](https://opentdb.com/)** — A free, community-contributed trivia question database.

- **No API key required**
- Endpoint: `https://opentdb.com/api.php`
- Categories endpoint: `https://opentdb.com/api_category.php`
- Returns questions in JSON format with multiple-choice answers

---

## 🏃 How to Run Locally

No build step needed — just open the file:

```bash
git clone https://github.com/Piyush-Thakkarr/trivia-api-game.git
cd trivia-api-game
open index.html   # or just drag index.html into your browser
```

Or use a local server (avoids any CORS issues):

```bash
npx serve .
# → http://localhost:3000
```

---

## 🏆 MLH Global Hack Week API 2026

This project was submitted to the **"Use an API in a game"** challenge at [MLH Global Hack Week 2026](https://ghw.mlh.io/).

- Uses a **public REST API** (Open Trivia DB) as the core data source
- Zero backend — 100% client-side
- Deployed via GitHub Pages

---

## 🛠 Tech Stack

| Layer      | Tech                              |
|------------|-----------------------------------|
| Markup     | HTML5                             |
| Styling    | CSS3 (custom properties, grid, flexbox, backdrop-filter) |
| Logic      | Vanilla JavaScript (ES2020+)      |
| Fonts      | Google Fonts — Inter, Space Grotesk |
| API        | Open Trivia Database (opentdb.com)|
| Hosting    | GitHub Pages                      |

---

## 📁 Project Structure

```
trivia-api-game/
├── index.html   # Single-page app markup
├── style.css    # All styles (glassmorphism, animations, responsive)
├── app.js       # Game logic, API calls, timer, confetti
└── README.md
```

---

## 📄 License

MIT — free to use, fork, and build upon.

---

*Built with ❤️ for MLH Global Hack Week API 2026*
