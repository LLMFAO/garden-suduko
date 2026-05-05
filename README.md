# Garden Sudoku

Garden Sudoku is a calm, garden-themed Sudoku app built with React, TypeScript, Vite, Zustand, Framer Motion, and Capacitor. It features a growing garden backdrop: correct cell entries grow the garden, spawn collectible sunshine/water bubbles, and reveal new plants as the border matures.

## Features

- Three difficulty levels: Easy, Medium, Hard.
- Touch-friendly Sudoku board with notes, hints, undo, erase, and conflict checking.
- Timer, mistake counter, and local stats tracking.
- Zen Garden and Flower Garden visual themes.
- Mobile-first; desktop shows a phone-sized framed viewport.
- PWA output and Capacitor iOS wrapper included.

## Quick Start

Install dependencies:

```bash
npm install
```

Run the web app:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run logic tests:

```bash
npm test
```

Preview the production build:

```bash
npm run preview
```

## iOS / Capacitor

Build the web app and sync Capacitor:

```bash
npm run build
npx cap sync ios
npx cap open ios
```

Then build and run from Xcode.

## Project Structure

```text
src/
  components/
    SudokuBoard.tsx       9x9 grid layout
    SudokuCell.tsx        Individual cell rendering
    NumberPad.tsx         1-9 input controls
    SudokuControls.tsx    Undo, erase, notes, hint, check
    TopBar.tsx            Timer, progress, mistakes, menu, theme
    MenuOverlay.tsx       New puzzle, difficulty, settings, stats
    SplashScreen.tsx      Garden Sudoku loading screen
    WinOverlay.tsx        Completion overlay
    GardenBackground.tsx  Growing garden background
    ZenBackground.tsx     Zen garden background
    GameBoard.tsx         Main game layout
  engine/
    sudoku/
      types.ts
      generator.ts    Puzzle generation via sudoku-gen
      validation.ts     Sudoku rule validation
      index.ts
  store/
    gameStore.ts      Sudoku game state
    settingsStore.ts  Theme, haptics, stats
  hooks/
    useGameTimer.ts
    useHaptics.ts
    useCompactMode.ts
```

## Verification

Tests cover difficulty mapping, generation, validation, win detection, undo, and hint logic:

```bash
npm test
```

## Tech Stack

- React 18
- TypeScript
- Vite
- Zustand
- Framer Motion
- Capacitor 6
- Vite PWA plugin

## Third-Party Notices

This app uses the `sudoku-gen` library (MIT license) by Pete Williams for puzzle generation. See `THIRD_PARTY_NOTICES.md` for the full license.
