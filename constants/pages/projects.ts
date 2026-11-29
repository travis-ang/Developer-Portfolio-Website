import { PageData } from "./types";

export const PROJECTS: PageData[] = [
  {
    slug: "git-dummy",
    title: "Git Dummy",
    cardTitle: "Git Dummy",
    date: "2026",
    collaborators: [],
    techs: [
      "Python",
      "PyQt5",
      "GitPython",
      "GitHub REST API",
      "PyInstaller",
      "NSIS",
      "pytest",
      "GitHub Actions",
    ],
    cardTechs: ["Python", "PyQt5", "GitPython"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/travis-ang/Git-Dummy",
        icon: "github",
      },
      {
        label: "Website",
        href: "https://git-dummy-website.vercel.app/",
        icon: "globe",
      },
      {
        label: "Download",
        href: "https://github.com/travis-ang/Git-Dummy/releases/latest",
        icon: "download",
      },
    ],
    overview:
      "A desktop git client for people who don't know git. It draws the repo as a map instead of a log: every commit is a node, every branch is a lane, and the commands you'd have to memorise are buttons in plain English.",
    images: [
      { src: "/projects/git-dummy/commit-graph.png", alt: "commit-graph" },
      { src: "/projects/git-dummy/track-a-project.png", alt: "track-a-project" },
      { src: "/projects/git-dummy/sign-in.png", alt: "sign-in" },
    ],
    // The app mark fronts the card, so it isn't repeated in the gallery below.
    // Card covers are cropped to 16:10 and `logo.png` is square, which shaved
    // the head and the base, so `logo-card.png` is that mark padded to 16:10.
    // Transparent on purpose, so it picks up the card surface in either theme.
    cardImage: "/projects/git-dummy/logo-card.png",
    impacts: [
      "Shipped twelve releases as a Windows installer, with in-app updates checked against the release checksums.",
      "Guards every destructive action. Reverting, force pushing and dropping uncommitted work all say what they'd destroy first.",
      "Tested against real throwaway repos instead of mocks, which caught line ending, push rejection and ref resolution bugs.",
    ],
    whatIDid: [
      "Wrote the lane algorithm that lays out the commit graph, diverged local and remote branches included.",
      "Built the PyQt5 UI: pannable canvas with a minimap, diff viewer, and a pull request inbox you can review and merge from.",
      "Wrote a guided tour that runs on a sandbox repo, so first timers can practise without touching their own files.",
      "Put conflict resolution in the app, keep mine or keep theirs per hunk, so nobody hand edits conflict markers.",
      "Kept all git work off the GUI thread, with a test that asserts zero main thread subprocess calls.",
      "Set up the release pipeline with PyInstaller, NSIS and GitHub Actions.",
    ],
    reflection:
      "The hard part wasn't the interface, it was making the app admit what a button is about to destroy. I also stopped trusting my own mocks. I'd written both the fake GitHub responses and the assertions about them, so they stayed green while being wrong together. Real repos and real payloads found bugs the same afternoon.",
  },
  {
    slug: "millitary-stores-telegram-bot",
    title: "Military Stores Telegram Bot",
    cardTitle: "Military Stores Telegram Bot",
    date: "June 2024",
    collaborators: ["Justin Ang"],
    techs: ["Python", "Google Sheets API", "Telegram Bot API", "Digital Ocean"],
    cardTechs: ["Python", "Google Sheets API"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/travis-ang/ISR-Stores-Bot",
        icon: "github",
      },
    ],
    overview:
      "A Telegram bot for tracking military stores inventory, backed by Google Sheets. Instead of logging equipment on paper, the unit checked items in and out through a chat, and the sheet stayed current on its own.",
    images: [
      {
        src: "/projects/millitary-stores-telegram-bot/overview.png",
        alt: "overview",
      },
      { src: "/projects/millitary-stores-telegram-bot/bot.png", alt: "bot" },
      {
        src: "/projects/millitary-stores-telegram-bot/reporting.png",
        alt: "reporting",
      },
    ],
    // The two chat screenshots are phone-sized, so the wide sheet view covers.
    cardImage: "/projects/millitary-stores-telegram-bot/overview.png",
    impacts: [
      "Adopted by the unit and used for about six months to track stores.",
      "Still the reference codebase for new bots being built in the unit.",
      "Gave the higher-ups a live view of equipment straight from Google Sheets.",
    ],
    whatIDid: [
      "Built the bot in Python with the python-telegram-bot library.",
      "Wired it to the Google Sheets API so inventory reads and writes went straight to the sheet.",
      "Added role-based access so only authorised personnel could reach the sensitive commands.",
      "Deployed it on Digital Ocean to keep it running around the clock.",
    ],
    reflection:
      "The bot ran for about six months and the code outlived it. New bots in the unit still get started from it. That taught me something small and boring beats something clever if people actually use it.",
  },
  {
    slug: "superstars-i-vs-we",
    title: "Are Superstars More Self-Focused?",
    cardTitle: "Superstars: I vs We",
    cardKicker: "NTU HG4054 final project",
    date: "November 2026",
    collaborators: [],
    techs: [
      "Python",
      "pandas",
      "statsmodels",
      "scikit-learn",
      "BERT",
      "PyTorch",
      "LDA",
      "nba_api",
      "Beautiful Soup",
      "Next.js",
      "Framer Motion",
    ],
    cardTechs: ["Python", "BERT", "statsmodels"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/travis-ang/HG4054-Project",
        icon: "github",
      },
    ],
    overview:
      "Do NBA superstars talk about themselves more than role players? I looked at two small words, \"I\" and \"we\", in 4,058 playoff press conferences from 2004 to 2026, and read every \"I\" in context with BERT instead of just counting it. Lab studies say higher status means less \"I\" and more \"we\". The podium was a real world test of that.",
    images: [
      { src: "/projects/superstars-i-vs-we/main-result.png", alt: "main-result" },
      {
        src: "/projects/superstars-i-vs-we/distinctive-words.png",
        alt: "distinctive-words",
      },
      { src: "/projects/superstars-i-vs-we/data.png", alt: "data" },
    ],
    // The main result is the one chart that tells the story on its own.
    cardImage: "/projects/superstars-i-vs-we/main-result.png",
    impacts: [
      "Found superstars and role players about equally team-focused: a gap of half a point, with gaps beyond about 4.5 points ruled out.",
      "Showed the situation matters far more than status. Winning shifts the team-focused share by 9.1 points.",
      "Held the result across 14 robustness checks, 13 of which include zero, and showed the one exception openly.",
    ],
    whatIDid: [
      "Scraped 6,321 ASAP Sports transcripts and matched 99.5% of 37,017 player answers to official NBA records with nba_api.",
      "Set a status tier for every player each season: superstar from All-Star selections, starter or role player from games started.",
      "Labelled every \"I\" as self, team or conversation with a BERT-based classifier, so \"it's not about me\" stops counting as self-focus.",
      "Fitted binomial regressions with errors clustered by player, controlling for the result, points, minutes, round and the reporters' questions as LDA topics.",
      "Used Fightin' Words and classifiers to find what does differ: superstars narrate the game, role players talk about being ready.",
      "Built the 15-minute talk as an interactive Next.js and Framer Motion slide deck.",
    ],
    reflection:
      "My prediction didn't hold, and reporting that carefully was the real work. A null result is easy to oversell either way, so I showed which gaps the data rules out instead of calling it no effect. Counting words also fooled me at first. \"It is not me at the forefront\" counts as an \"I\", which is why I moved to reading each pronoun in context.",
  },
];
