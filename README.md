# BorrowBuddy

BorrowBuddy is a web app built with **React (Vite, JavaScript)** and **Firebase (Auth + Firestore)**

## Tech Stack

- **Frontend:** React (Vite, JavaScript)
- **Backend-as-a-Service:** Firebase (Authentication, Firestore)
- **Local Dev:** Firebase Emulators (Auth + Firestore)
- **State:** Direct Firestore SDK calls (no Redux in Sprint 1)

---

## Prerequisites

- **Node.js** ≥ 18.x (LTS)
- **Git**
- **Firebase CLI:** `npm i -g firebase-tools` then `firebase login`
- **Access to the Firebase Project** (owner has added your Google account in _Project settings → Users and permissions_)

---

## Project Setup

### 1) Clone Project

```bash
git clone https://github.com/ArKh2000/DAT257-DIT257-Agile-software-project-management.git
cd DAT257-DIT257-Agile-software-project-management
```

### 2) Install dependencies

```bash
npm install
```

### 3) Log in to Firebase

```bash
npm install -g firebase-tools
firebase login
```

### 4) Set up .env.local

Find the .env.local shared with the devs, place it in the root locally.

### 5) Deploy FireStore Rules and Indexes

NOTE: Do NOT run these commands unless you've changed firestore.rules or firestore.indexes.json. Both are already deployed (original deployment)

```bash
npm run deploy:rules
npm run deploy:indexes
```

### 6) Start local development

Firebase provides a built in mock database for you. Run

```bash
npm run emulators
```

and a local test database is created which you can freely manipulate. It is linked to the localhost session.

In a separate terminal, localhost the app with:

```bash
npm run dev
```
