/**
 * RapidPhotoFlow - Main App Component
 * AI-Generated - Zero Handwritten Code
 */

import { Routes, Route, Link, useLocation } from 'react-router-dom'
import UploadPhotos from './screens/UploadPhotos'
import ProcessingQueue from './screens/ProcessingQueue'
import ReviewPhotos from './screens/ReviewPhotos'

function App() {
  const location = useLocation()

  const navItems = [
    { path: '/', label: 'Upload Photos', component: UploadPhotos },
    { path: '/processing', label: 'Processing Queue', component: ProcessingQueue },
    { path: '/review', label: 'Review Photos', component: ReviewPhotos }
  ]

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-white">📸 RapidPhotoFlow</h1>
            </div>
            <div className="flex space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                    location.pathname === item.path
                      ? 'bg-white/20 text-white font-semibold'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<UploadPhotos />} />
          <Route path="/processing" element={<ProcessingQueue />} />
          <Route path="/review" element={<ReviewPhotos />} />
        </Routes>
      </main>
    </div>
  )
}

export default App

