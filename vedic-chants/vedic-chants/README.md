# Vedic Chants — Folder Edition

A fast, lightweight, offline-ready multi-script devotional website.

## Folder Structure

```
vedic-chants/
├── index.html          # Open this file in any browser
├── css/
│   └── styles.css      # Consolidated theme & responsive styles (Blue, Gold, Black + Dark + Print)
├── js/
│   ├── data.js         # All chants, categories, site settings & footer pages (easy to edit!)
│   ├── transliterate.js # Accurate 18-script Telugu-to-Indic & Roman engine (incl. Grantha & Modi)
│   └── app.js          # Core app, cached search, reader tools, modals & hidden admin panel
├── assets/
│   └── logo.png        # Optimized site logo
└── README.md           # This guide
```

## How to Open

Double-click `index.html` in your file explorer. Everything works offline with no web server needed.

## How to Access the Hidden Admin Panel

The Admin button is completely hidden from regular visitors. You can open it in **three ways**:

1. **Keyboard Shortcut (Desktop)**: Press **`Ctrl + Shift + A`** (Windows/Linux) or **`Cmd + Shift + A`** (Mac).
2. **Secret Logo Tap (Phone / Tablet / Desktop)**: Click or tap the **site logo icon 5 times quickly** (within 2 seconds).
3. **Direct URL**: Add **`#admin`** to the address bar (e.g., `index.html#admin`).

- **Default Password**: `admin123` (you can change it anytime inside **Admin → Settings & Pages**).

## Two Easy Ways to Add New Chants

### Option 1: Using the Admin Panel (Recommended)
1. Open the hidden Admin Panel and unlock it.
2. Fill in **Title**, **Category**, **Full Lyrics** (in Telugu — live preview shows Devanagari, IAST, English, Tamil, Kannada as you type), optional **Meaning** (Telugu and/or English), and optional **YouTube link**.
3. Click **Save Chant**.
4. Click **Download Updated `data.js`** at the top of the Admin Panel and replace `js/data.js` inside your `vedic-chants/js/` folder to save permanently for everyone.

### Option 2: Editing `js/data.js` Directly
Open `js/data.js` in Notepad or VS Code and add a new object inside the `"posts": [ ... ]` array using the same structure (`id`, `title`, `category`, `lyrics`, `meaning`, `meaningEn`, `youtube`).
