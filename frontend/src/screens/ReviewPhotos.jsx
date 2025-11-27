/**
 * RapidPhotoFlow - Review Photos Screen
 * AI-Generated - Zero Handwritten Code
 */

import { useState, useEffect } from 'react'
import photoService from '../api/photoService'

function ReviewPhotos() {
  const [photos, setPhotos] = useState([])
  const [filteredPhotos, setFilteredPhotos] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchPhotos = async () => {
    try {
      const response = await photoService.getPhotos()
      if (response.success) {
        setPhotos(response.photos)
      }
    } catch (error) {
      console.error('Failed to fetch photos:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPhotos()
    const interval = setInterval(fetchPhotos, 3000) // Poll every 3 seconds
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredPhotos(photos)
    } else {
      setFilteredPhotos(photos.filter(p => p.status === statusFilter))
    }
  }, [photos, statusFilter])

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
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-white">Review Photos</h2>
          
          {/* Status Filter */}
          <div className="flex items-center space-x-3">
            <label className="text-white font-semibold">Filter:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white/20 text-white border border-white/30 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Status</option>
              <option value="uploaded">Uploaded</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {filteredPhotos.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-white/70 text-lg">No photos found</p>
            <p className="text-white/50 text-sm mt-2">
              {statusFilter !== 'all' 
                ? `No photos with status "${statusFilter}"`
                : 'Upload some photos to get started'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setSelectedPhoto(photo)}
                className="bg-white/10 rounded-lg p-4 border border-white/20 cursor-pointer hover:bg-white/20 transition-all duration-200 hover:scale-105"
              >
                {photo.url ? (
                  <img
                    src={`http://localhost:3001${photo.url}`}
                    alt={photo.originalName}
                    className="w-full h-48 object-cover rounded-lg mb-3"
                  />
                ) : (
                  <div className="w-full h-48 bg-white/10 rounded-lg mb-3 flex items-center justify-center">
                    <span className="text-4xl">🖼️</span>
                  </div>
                )}
                
                <div className="space-y-2">
                  <p className="text-white font-medium truncate text-sm">
                    {photo.originalName}
                  </p>
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2 py-1 rounded-full text-white text-xs font-semibold ${getStatusColor(photo.status)}`}
                    >
                      {getStatusLabel(photo.status)}
                    </span>
                    {photo.status === 'processing' && (
                      <span className="text-white/70 text-xs">
                        {photo.progress}%
                      </span>
                    )}
                  </div>
                  <p className="text-white/50 text-xs">
                    {new Date(photo.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl p-8 border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-2xl font-bold text-white">
                {selectedPhoto.originalName}
              </h3>
              <button
                onClick={() => setSelectedPhoto(null)}
                className="text-white/70 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>
            
            {selectedPhoto.url && (
              <img
                src={`http://localhost:3001${selectedPhoto.url}`}
                alt={selectedPhoto.originalName}
                className="w-full rounded-lg mb-4"
              />
            )}
            
            <div className="space-y-3 text-white">
              <div>
                <span className="font-semibold">Status: </span>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedPhoto.status)}`}
                >
                  {getStatusLabel(selectedPhoto.status)}
                </span>
              </div>
              
              {selectedPhoto.status === 'processing' && (
                <div>
                  <span className="font-semibold">Progress: </span>
                  <span>{selectedPhoto.progress}%</span>
                  <div className="w-full bg-white/20 rounded-full h-2 mt-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${selectedPhoto.progress}%` }}
                    />
                  </div>
                </div>
              )}
              
              <div>
                <span className="font-semibold">Uploaded: </span>
                <span>{new Date(selectedPhoto.uploadedAt).toLocaleString()}</span>
              </div>
              
              {selectedPhoto.processedAt && (
                <div>
                  <span className="font-semibold">Processed: </span>
                  <span>{new Date(selectedPhoto.processedAt).toLocaleString()}</span>
                </div>
              )}
              
              <div>
                <span className="font-semibold">Photo ID: </span>
                <span className="font-mono text-sm">{selectedPhoto.id}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReviewPhotos

