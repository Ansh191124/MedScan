# 💊 MedScan — AI-Powered Medicine Scanner

MedScan is a modern React frontend for an AI medicine scanner app. Point your camera at any medicine label and get instant drug information: dosage, uses, side effects, warnings, and drug interactions.

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
# For demo / development (no backend needed)
VITE_USE_MOCK=true

# For production (point to your backend)
VITE_API_BASE_URL=http://localhost:5000
VITE_USE_MOCK=false
```

### 3. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for production
```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── Navbar.jsx          — Top navigation bar
│   ├── RootLayout.jsx      — Page wrapper with background
│   ├── CameraPreview.jsx   — Live camera feed + capture
│   ├── ResultCard.jsx      — Medicine info card
│   └── Loader.jsx          — Animated loading spinner
├── pages/
│   ├── HomePage.jsx        — Landing page (/)
│   ├── ScanPage.jsx        — Camera + upload (/scan)
│   ├── ResultPage.jsx      — Results display (/result)
│   └── NotFoundPage.jsx    — 404 page
├── services/
│   └── api.js              — Axios instance + scanMedicine()
├── hooks/
│   ├── useCamera.js        — Camera stream management
│   └── useDragDrop.js      — Drag-and-drop file handling
├── context/
│   └── ScanContext.jsx     — Global state (image + result)
├── App.jsx
├── main.jsx
├── router.jsx
└── index.css               — Tailwind + global styles
```

---

## 🔗 Backend API

### Endpoint
```
POST /scan-medicine
Content-Type: multipart/form-data

Body:
  image: <File>
```

### Response
```json
{
  "name": "Paracetamol 500mg",
  "uses": ["Pain relief", "Fever reduction"],
  "dosage": "500mg - 1000mg per dose",
  "timing": "Every 4-6 hours as needed",
  "side_effects": ["Nausea", "Allergic reactions"],
  "warnings": ["Do not exceed 4g/day"],
  "interactions": ["Warfarin", "Alcohol"]
}
```

---

## 🧪 Mock Mode

Set `VITE_USE_MOCK=true` in `.env` to bypass the backend and use built-in demo data. Useful for UI development and testing.

---

## 🎨 Tech Stack

| Tool              | Purpose                    |
|-------------------|----------------------------|
| React 18 + Vite   | UI framework & bundler     |
| Tailwind CSS v3   | Utility-first styling      |
| React Router v6   | Client-side routing        |
| Axios             | HTTP client                |
| react-hot-toast   | Toast notifications        |
| Google Fonts      | Syne + DM Sans typography  |

---

## ⚠️ Disclaimer

MedScan is for informational purposes only. Always consult a licensed healthcare professional before taking any medication.
