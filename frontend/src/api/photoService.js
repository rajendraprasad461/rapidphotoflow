/**
 * RapidPhotoFlow - Photo API Service
 * AI-Generated - Zero Handwritten Code
 */

import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

export const photoService = {
  // Upload photos
  uploadPhotos: async (files) => {
    const formData = new FormData()
    files.forEach(file => {
      formData.append('photos', file)
    })
    
    const response = await axios.post(`${API_BASE_URL}/photos/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  // Get all photos
  getPhotos: async (status = null) => {
    const params = status ? { status } : {}
    const response = await api.get('/photos', { params })
    return response.data
  },

  // Get photo by ID
  getPhoto: async (id) => {
    const response = await api.get(`/photos/${id}`)
    return response.data
  },

  // Update photo status
  updatePhotoStatus: async (id, status, progress = null) => {
    const response = await api.put(`/photos/${id}/status`, { status, progress })
    return response.data
  },

  // Get events
  getEvents: async (photoId = null) => {
    const params = photoId ? { photoId } : {}
    const response = await api.get('/photos/events', { params })
    return response.data
  },

  // Trigger processing
  triggerProcessing: async (id) => {
    const response = await api.post(`/photos/${id}/process`)
    return response.data
  }
}

export default photoService

