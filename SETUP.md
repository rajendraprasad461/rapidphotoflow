# RapidPhotoFlow - Setup Instructions

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

## Installation & Running

### 1. Backend Setup

```bash
cd backend
npm install
npm start
```

Backend will run on: `http://localhost:3001`

### 2. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on: `http://localhost:3000`

## Usage

1. Open `http://localhost:3000` in your browser
2. Navigate to "Upload Photos" screen
3. Drag & drop or select multiple image files
4. Click "Upload" to start processing
5. View "Processing Queue" for real-time status updates
6. Check "Review Photos" to see completed photos

## Features

✅ Multiple concurrent uploads
✅ Real-time processing status
✅ Event logging
✅ Photo gallery with filters
✅ Modern glassmorphism UI

## API Endpoints

- `POST /api/photos/upload` - Upload photos
- `GET /api/photos` - List all photos
- `GET /api/photos/:id` - Get photo details
- `PUT /api/photos/:id/status` - Update status
- `GET /api/photos/events` - Get event log
- `POST /api/photos/:id/process` - Trigger processing

---

**Built with AI - Zero Handwritten Code**

