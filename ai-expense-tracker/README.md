# AI-Assisted Expense Tracker

A React + Vite expense tracker based on the supplied Program 05 lab session.

## Features
- Add expenses with amount, category, date and note.
- Validate amount, category and note length.
- Sort expenses newest first; search and delete with confirmation.
- Add custom categories; prevent deleting categories that are in use.
- Save expenses and categories in browser `localStorage`.
- Monthly total, transaction count and comparison with the previous month.
- Category pie chart, six-month spending trend and CSV export.
- Rule-based smart category suggestion based on the note.

## Run in VS Code
1. Install Node.js (LTS) from https://nodejs.org/
2. Extract this ZIP.
3. Open the `ai-expense-tracker` folder in VS Code.
4. Open Terminal > New Terminal.
5. Run `npm install`
6. Run `npm run dev`
7. Open the local URL printed by Vite (usually http://localhost:5173).

## Build for deployment
Run `npm run build`. Vite creates the production website in the `dist` folder.
You can deploy the `dist` folder to Netlify, Vercel or another static hosting service.

## AI note
The category helper is a lightweight, local keyword-based suggestion feature. It does not call an external AI model or send expense data to a server. To use a real AI model, connect a secure backend API; never put a private API key in frontend code.

## Data
Data is stored in the browser's localStorage on the device/browser where the app is used. Clearing browser data removes locally stored expenses.
