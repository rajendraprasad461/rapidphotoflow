/**
 * RapidPhotoFlow - Processing Queue Screen
 * AI-Generated - Zero Handwritten Code
 */

import { useState, useEffect } from 'react'
import photoService from '../api/photoService'

function ProcessingQueue() {
  const [photos, setPhotos] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const [photosRes, eventsRes] = await Promise.all([
        photoService.getPhotos(),
        photoService.getEvents()
      ])
      
      if (photosRes.success) {
        setPhotos(photosRes.photos)
      }
      
      if (eventsRes.success) {
        setEvents(eventsRes.events.slice(0, 50)) // Last 50 events
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 2000) // Poll every 2 seconds
    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case 'uploaded':
        return 'bg-blue-500'
      case 'processing':
        return 'bg-warning'
      case 'completed':
        return 'bg-success'
      case 'failed':
        return 'bg-error'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusLabel = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  if (loading) {
    return (
      <div className="text-center text-white text-xl">Loading...</div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl p-8 border border-white/20">
        <h2 className="text-3xl font-bold text-white mb-6">Processing Queue</h2>
        
        {photos.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-white/70 text-lg">No photos in queue</p>
            <p className="text-white/50 text-sm mt-2">Upload some photos to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="bg-white/10 rounded-lg p-4 border border-white/20"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <span className="text-2xl">🖼️</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">
                        {photo.originalName}
                      </p>
                      <p className="text-white/60 text-sm">
                        Uploaded: {new Date(photo.uploadedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span
                      className={`px-3 py-1 rounded-full text-white text-sm font-semibold ${getStatusColor(photo.status)}`}
                    >
                      {getStatusLabel(photo.status)}
                    </span>
                  </div>
                </div>
                
                {/* Progress Bar */}
                {(photo.status === 'processing' || photo.status === 'uploaded') && (
                  <div className="mt-3">
                    <div className="flex justify-between text-white/70 text-sm mb-1">
                      <span>Progress</span>
                      <span>{photo.progress}%</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${photo.progress}%` }}
                      />
                    </div>
                  </div>
                )}
                
                {photo.status === 'completed' && photo.url && (
                  <div className="mt-3">
                    <img
                      src={`http://localhost:3001${photo.url}`}
                      alt={photo.originalName}
                      className="max-w-xs max-h-32 object-contain rounded"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Event Log */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl p-8 border border-white/20">
        <h2 className="text-3xl font-bold text-white mb-6">Event Log</h2>
        
        {events.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-white/70">No events yet</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-white/5 rounded-lg p-3 border border-white/10"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs text-white/60">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          event.type === 'error'
                            ? 'bg-error text-white'
                            : event.type === 'process_complete'
                            ? 'bg-success text-white'
                            : 'bg-primary text-white'
                        }`}
                      >
                        {event.type}
                      </span>
                    </div>
                    <p className="text-white/90 text-sm">{event.message}</p>
                    {event.photoId && (
                      <p className="text-white/50 text-xs mt-1">
                        Photo ID: {event.photoId.substring(0, 8)}...
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ProcessingQueue

