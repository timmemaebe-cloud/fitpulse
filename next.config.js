# 💪 FitPulse — Dagelijkse Fitness App

Een Next.js PWA met dagelijkse pushmeldingen, 6 oefeningen met variaties en een workout tracker.

---

## 🚀 Online zetten in 5 stappen (gratis)

### Stap 1 — Maak accounts aan (gratis)
- [GitHub](https://github.com) — voor de code
- [Vercel](https://vercel.com) — voor hosting

### Stap 2 — Upload naar GitHub
1. Ga naar [github.com](https://github.com) → "New repository"
2. Naam: `fitpulse`
3. Klik "Create repository"
4. Upload alle bestanden uit deze ZIP via "uploading an existing file"

### Stap 3 — Deploy op Vercel
1. Ga naar [vercel.com](https://vercel.com) → "Add New Project"
2. Koppel je GitHub account
3. Selecteer je `fitpulse` repository
4. Klik **Deploy** — klaar! (~2 min)

### Stap 4 — Open op je telefoon
1. Open de Vercel URL op je telefoon (bijv. `fitpulse.vercel.app`)
2. In Chrome (Android): menu → "Toevoegen aan beginscherm"
3. In Safari (iOS): deel-knop → "Zet op beginscherm"

### Stap 5 — Pushmeldingen instellen
1. Open de app op je telefoon
2. Tik op de 🔔 knop rechtsboven
3. Sta meldingen toe
4. Stel je gewenste tijd in (bijv. 08:00)
5. Klaar! Je ontvangt elke dag een herinnering

---

## 📁 Project structuur

```
fitpulse/
├── app/
│   ├── layout.js      # PWA meta tags & fonts
│   ├── page.js        # Volledige app
│   └── globals.css    # Animaties & styling
├── components/
│   └── NotificationModal.js  # Melding instellingen
├── hooks/
│   └── usePushNotifications.js  # Push notification logica
├── lib/
│   └── exercises.js   # Oefening data
├── public/
│   ├── sw.js          # Service Worker
│   └── manifest.json  # PWA manifest
├── next.config.js
└── package.json
```

---

## ✨ Features

- 📅 Dagelijks wisselend workoutprogramma (ma t/m zo)
- 💪 6 oefeningen, elk met 4 variaties (beginners → gevorderd)
- ⏱️ Live countdown timer per oefening
- 🔔 Dagelijkse pushmelding op ingesteld tijdstip
- 🔥 Streak teller (opgeslagen op je telefoon)
- 📊 Voortgangsbalk per dag
- 📱 Installeerbaar op telefoon (PWA)
- ✨ Smooth animaties doorheen de app

---

## 🛠️ Lokaal draaien (optioneel)

```bash
npm install
npm run dev
# Open http://localhost:3000
```
