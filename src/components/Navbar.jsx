import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-bg-dark bg-opacity-80 backdrop-blur-md border-b border-white border-opacity-10 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-coral-500 to-azure-400 flex items-center justify-center transform group-hover:scale-110 transition-transform">
              <span className="text-white font-bold text-lg">A</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-coral-400 to-azure-400 bg-clip-text text-transparent">
              Alter Ego
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-2">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg transition-all ${
                isActive('/')
                  ? 'bg-white bg-opacity-20 text-white font-medium'
                  : 'text-white text-opacity-70 hover:text-white hover:bg-white hover:bg-opacity-10'
              }`}
            >
              首页
            </Link>
            <Link
              to="/scenes"
              className={`px-4 py-2 rounded-lg transition-all ${
                isActive('/scenes')
                  ? 'bg-white bg-opacity-20 text-white font-medium'
                  : 'text-white text-opacity-70 hover:text-white hover:bg-white hover:bg-opacity-10'
              }`}
            >
              场景
            </Link>
            <Link
              to="/progress"
              className={`px-4 py-2 rounded-lg transition-all ${
                isActive('/progress')
                  ? 'bg-white bg-opacity-20 text-white font-medium'
                  : 'text-white text-opacity-70 hover:text-white hover:bg-white hover:bg-opacity-10'
              }`}
            >
              进度
            </Link>
            <Link
              to="/avatar"
              className="ml-2 px-4 py-2 bg-gradient-to-r from-coral-500 to-azure-400 rounded-lg font-medium text-white hover:shadow-lg hover:scale-105 transition-all"
            >
              创建形象
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
