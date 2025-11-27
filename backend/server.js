/**
 * RapidPhotoFlow Backend Server
 * AI-Generated - Zero Handwritten Code
 */

import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000; // Serve both frontend and API

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// In-memory storage (for MVP)
const photos = new Map();
const events = [];

// Photo statuses
const STATUS = {
  UPLOADED: 'uploaded',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed'
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Helper: Create event
function createEvent(photoId, type, message) {
  const event = {
    id: uuidv4(),
    photoId,
    type,
    message,
    timestamp: new Date().toISOString()
  };
  events.push(event);
  return event;
}

// Helper: Simulate photo processing
async function processPhoto(photoId) {
  const photo = photos.get(photoId);
  if (!photo) return;

  // Update to processing
  photo.status = STATUS.PROCESSING;
  photo.progress = 0;
  createEvent(photoId, 'process_start', 'Processing started');

  // Simulate processing (3-5 seconds)
  const processingTime = 3000 + Math.random() * 2000;
  const steps = 10;
  const stepTime = processingTime / steps;

  for (let i = 1; i <= steps; i++) {
    await new Promise(resolve => setTimeout(resolve, stepTime));
    photo.progress = Math.round((i / steps) * 100);
    photos.set(photoId, photo);
  }

  // Complete processing
  photo.status = STATUS.COMPLETED;
  photo.progress = 100;
  photo.processedAt = new Date().toISOString();
  photo.url = `/uploads/${photo.filename}`;
  photo.thumbnailUrl = `/uploads/${photo.filename}`;
  photos.set(photoId, photo);
  
  createEvent(photoId, 'process_complete', 'Processing completed successfully');
}

// API Routes

// Upload photos
app.post('/api/photos/upload', upload.array('photos', 10), (req, res) => {
  try {
    const uploadedPhotos = req.files.map(file => {
      const photo = {
        id: uuidv4(),
        filename: file.filename,
        originalName: file.originalname,
        status: STATUS.UPLOADED,
        progress: 0,
        uploadedAt: new Date().toISOString(),
        processedAt: null,
        url: null,
        thumbnailUrl: null
      };
      
      photos.set(photo.id, photo);
      createEvent(photo.id, 'upload', `Photo "${file.originalname}" uploaded`);
      
      // Start processing asynchronously
      processPhoto(photo.id).catch(err => {
        console.error(`Processing failed for ${photo.id}:`, err);
        photo.status = STATUS.FAILED;
        createEvent(photo.id, 'error', `Processing failed: ${err.message}`);
      });
      
      return photo;
    });

    res.json({ success: true, photos: uploadedPhotos });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List all photos
app.get('/api/photos', (req, res) => {
  const statusFilter = req.query.status;
  let photoList = Array.from(photos.values());
  
  if (statusFilter) {
    photoList = photoList.filter(p => p.status === statusFilter);
  }
  
  // Sort by uploadedAt descending
  photoList.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  
  res.json({ success: true, photos: photoList });
});

// Get events (must be before /api/photos/:id to avoid route conflict)
app.get('/api/photos/events', (req, res) => {
  const photoId = req.query.photoId;
  let eventList = [...events];
  
  if (photoId) {
    eventList = eventList.filter(e => e.photoId === photoId);
  }
  
  // Sort by timestamp descending
  eventList.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  console.log(`[Events API] Returning ${eventList.length} events`);
  res.json({ success: true, events: eventList });
});

// Get photo by ID
app.get('/api/photos/:id', (req, res) => {
  const photo = photos.get(req.params.id);
  if (!photo) {
    return res.status(404).json({ success: false, error: 'Photo not found' });
  }
  res.json({ success: true, photo });
});

// Update photo status
app.put('/api/photos/:id/status', (req, res) => {
  const photo = photos.get(req.params.id);
  if (!photo) {
    return res.status(404).json({ success: false, error: 'Photo not found' });
  }
  
  photo.status = req.body.status;
  if (req.body.progress !== undefined) {
    photo.progress = req.body.progress;
  }
  
  photos.set(req.params.id, photo);
  createEvent(req.params.id, 'status_update', `Status updated to ${req.body.status}`);
  
  res.json({ success: true, photo });
});

// Trigger processing manually
app.post('/api/photos/:id/process', (req, res) => {
  const photo = photos.get(req.params.id);
  if (!photo) {
    return res.status(404).json({ success: false, error: 'Photo not found' });
  }
  
  if (photo.status === STATUS.PROCESSING) {
    return res.status(400).json({ success: false, error: 'Photo is already processing' });
  }
  
  processPhoto(req.params.id).catch(err => {
    console.error(`Processing failed for ${req.params.id}:`, err);
    const photo = photos.get(req.params.id);
    if (photo) {
      photo.status = STATUS.FAILED;
      createEvent(req.params.id, 'error', `Processing failed: ${err.message}`);
    }
  });
  
  res.json({ success: true, message: 'Processing started' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

// Serve simple HTML frontend (must be last to not interfere with API routes)
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, '../frontend/simple.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 RapidPhotoFlow Backend running on http://localhost:${PORT}`);
  console.log(`📸 Ready to process photos!`);
});

