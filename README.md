# Pantry Hero: Smart Batch-Based Inventory

A sophisticated pantry management application designed for mobile-first usage. It tracks food items by batches to handle multiple expiry dates, partial usage, and storage location partitioning.

## PWA & Mobile Installation

Pantry Hero is built as a Progressive Web App (PWA), allowing you to install it directly on your phone without an app store.

### For iOS (Safari):
1. Open the app URL in Safari.
2. Tap the **Share** button (box with upward arrow).
3. Scroll down and tap **Add to Home Screen**.

### For Android (Chrome):
1. Open the app URL in Chrome.
2. Tap the **Three Dots** menu in the top right.
3. Tap **Install App** or **Add to Home Screen**.

## Features
- **Offline Support:** Access and browse your pantry even without an internet connection.
- **Batch Tracking:** Manage multiple expiry dates for the same product.
- **Partial Use:** Record usage in decimals (grams, ml, pieces) to track remaining stock.
- **Expiry Dashboard:** Instant overview of "Cook These First", Expiring Soon, and Expired items.
- **Storage Locations:** Partition inventory by Fridge, Freezer, Dry Pantry, etc.
- **Activity History:** Full log of every addition, use, and discard action.
- **Barcode Scanning:** Fast item entry using integrated camera scanning.
- **Mobile Optimized:** Large touch targets and fluid navigation stack.

## Tech Stack
- **Frontend:** React 18, Vite, TypeScript
- **Styling:** Tailwind CSS
- **Animations:** Motion (formerly Framer Motion)
- **Database:** IndexedDB (via `idb` library) for robust local storage
- **Icons:** Lucide React

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Persistence Note
This application currently uses **IndexedDB**, which stores data locally in your browser. Clearing your browser data/cache will remove your pantry records. For a production deployment with multi-device sync, we recommend integrating **Firebase Firestore**.

## Deployment Instructions

### Static Hosting (Vercel / Netlify / GitHub Pages)
This app is a Client-Side SPA. To deploy:
1. Build the project:
   ```bash
   npm run build
   ```
2. Upload the contents of the `dist/` folder to your provider of choice.

### Cloud Run / Docker
The project includes a `package.json` configured for standard Node environments.
1. Build the production assets.
2. Serve using a static file server (the platform handles this automatically via the `npm run build` output).

## Environment Variables
Create a `.env` file based on `.env.example` if you add external integrations (like Gemini AI for smart suggestions or Firebase).

```env
# Example variables for future integrations
# VITE_FIREBASE_API_KEY=your_key
# VITE_GEMINI_API_KEY=your_key
```
