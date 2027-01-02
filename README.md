# 🎮 Idle Clans Hub

A powerful web application for searching and viewing detailed player statistics, skills, and local market upgrades for Idle Clans players. This tool helps you optimize your gameplay with advanced calculators, market analysis, and comprehensive player/clan data.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Core**: [React 19](https://react.dev/) with [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **State**: [Zustand](https://github.com/pmndrs/zustand) (UI/search state) · [TanStack Query](https://tanstack.com/query/latest) (server state, caching, infinite queries)
- **Icons & UI**: [React Icons](https://react-icons.github.io/react-icons/)
- **Security**: [DOMPurify](https://github.com/cure53/DOMPurify) (content sanitization)
- **Testing**: [Jest](https://jestjs.io/) · [React Testing Library](https://testing-library.com/react)

## ✨ Features

### 📊 Home

Your character at a glance: the next goal, the best gold right now, next ranks and boss milestones. New visitors see what the Hub can do.

![Dashboard](public/docs/dashboard_page.png)

### 💰 Market Analysis

Find the best deals and opportunities in the game.

- **Profit Finder**: Identifies items you can buy from players and sell to the game for immediate profit.
- **Market History**: Highlights underpriced items based on historical data.
- **Ritual Power**: Compares the gold cost of ritual power for items you can buy or already own.
- **Item Pages**: Price history, current offers, recipes and drop sources of every tradeable item.

![Market](public/docs/market_page.png)

### 🧮 XP Calculator

Plan your progression effectively.

- Calculate XP requirements for all skills.
- Accounts for boosts, upgrades, and clan bonuses.
- Accurate time estimates based on your current setup.
- **Pet Calculator**: Plans pet levels and compares pet tasks by XP and gold.
- **Money Makers**: Ranks skilling tasks by gold per hour at live market prices.
- **Upgrade Planner**: Shows which upgrades a character is missing, what they cost and how long it takes to earn the gold.
- **Combat Calculator**: Finds the enemy that gives your gear the most XP or gold per hour, compares your saved loadouts, and counts the time to your next level.

![Calculator](public/docs/calculator_page.png)

### 🔍 Player Search

Deep dive into player statistics.

- View detailed skill levels, experience, and tiers.
- Colours and effects show what is rare: white, green, blue, purple, orange and red.
- See the XP gained in each skill in the last 24 hours or 7 days (players in a clan).
- Inspect equipment and enchantment boosts.
- Check PvM statistics (Bosses, Raids).
- View recent activity logs.

![Player Search](public/docs/player_search_page.png)

### 🛡️ Clan Search

Analyze clan performance.

- Detailed member lists and hierarchies.
- **Clan Activity**: XP each member gained in the last 24 hours, 3 days or 7 days.
- **Clan Cup**: The clan's place in every objective of the current and previous cup.
- Clan upgrade progression.
- Aggregated skill statistics.

![Clan Search](public/docs/clan_search_page.png)

### 🚀 Additional Features

- **Smart Caching**: TanStack Query caches API data with configurable stale times for fast navigation and reduced API load.
- **Logs Viewer**: Searchable history of player and clan activities.
- **8 Themes**: Pick the colours of your favourite gemstone; seven are dark and one is light. Animated effects can be turned off.
- **Your Characters**: Save your players in the browser and the home page becomes yours: goals, best gold, XP gained and clan. No account needed.
- **Drop Luck**: Chances of rare boss drops for every player, and how lucky you are once you type in what you got.
- **Share Cards**: A link to a player or a clan pasted on Discord shows a card with the rank, total level, best skills and top bosses. The Share button on a profile picks its theme.
- **Game News**: Updates and events from the developers in one place.
- **Installable App**: Install the Hub from Chrome, Edge or Safari to open it in its own window, and set it to start with your computer.
- **Direct Integration**: Real-time data fetching from Idle Clans API.

## 🚀 Getting Started

1. Clone the repository:

```bash
git clone https://github.com/karolhas/idleclanshub.git
```

2. Install dependencies:

```bash
npm install
# or
yarn install
```

3. Run the development server:

```bash
npm run dev
# or
yarn dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Updating game data

After a game update, refresh item names, values, bonuses, recipes and icons:

```bash
npm run update-game-data
```

The script reads the Idle Clans API, saves the JSON files in `utils/gamedata` and lists what changed.

Icons are sent to the browser as they are. After adding some by hand, shrink them to the size the site needs:

```bash
npm run shrink-icons
```

### Changing the pictures on the home page

The mountains, the camp and the crystals are drawn by `scripts/draw-scene.mjs`, in the colours of the theme. After changing the script, draw them again:

```bash
npm run draw-scene
```

## 💎 Future Enhancements

- 📈 **Ranking with filters** - Top 200 players leaderboard.
- 🪧 **Your Next Skill** - Recommendations for your next skill cape.

## 🤝 Contributions

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m 'Add some amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

## 📝 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🤝 Connect with Me

- **Email**: [karolhas.kontakt@gmail.com](mailto:karolhas.kontakt@gmail.com)
- **LinkedIn**: [Karol Has](https://www.linkedin.com/in/karolhas/)
- **Twitter**: [@hskdaking](https://x.com/hskdaking)

---

Built with ❤️ for the Idle Clans community
