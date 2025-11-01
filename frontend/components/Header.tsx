'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUsername(localStorage.getItem('username'));
  }, []);

  // Close dropdown when clicking outside - FIXED
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Only close dropdown if clicked outside
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.location.href = '/login';
  };

  const isActiveRoute = (route: string) => {
    return pathname === route ? 'text-white bg-white/10' : 'text-gray-300 hover:text-white hover:bg-white/5';
  };

  return (
    <header className="bg-gray-900/80 backdrop-blur-md border-b border-gray-700/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 sm:space-x-3 group flex-shrink-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg sm:rounded-xl flex items-center justify-center text-white font-bold shadow-lg group-hover:scale-105 transition-transform duration-300">
              <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-white font-bold text-lg sm:text-xl leading-5">CollabSpace</span>
              <span className="text-gray-400 text-xs hidden xs:block">Premium Collaboration</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            <Link 
              href="/create-meeting" 
              className={`px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all duration-300 ${isActiveRoute('/create-meeting')}`}
            >
              Create Meeting
            </Link>
            <Link 
              href="/join-meeting" 
              className={`px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all duration-300 ${isActiveRoute('/join-meeting')}`}
            >
              Join Meeting
            </Link>
            <Link 
              href="/meeting-history" 
              className={`px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all duration-300 ${isActiveRoute('/meeting-history')}`}
            >
              History
            </Link>
            <Link 
              href="/features" 
              className={`px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all duration-300 ${isActiveRoute('/features')}`}
            >
              Features
            </Link>
          </nav>

          {/* User Menu / Auth Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {username ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 sm:space-x-3 p-1 sm:p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-300"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-md">
                    {username.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden sm:flex flex-col items-start">
                    <span className="text-white text-sm font-medium">{username}</span>
                    <span className="text-gray-400 text-xs">Online</span>
                  </div>
                  <svg 
                    className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 sm:w-64 bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-700/50 py-2 z-50">
                    <div className="px-3 sm:px-4 py-3 border-b border-gray-700/50">
                      <p className="text-sm font-medium text-white">Signed in as</p>
                      <p className="text-sm text-gray-300 truncate">{username}</p>
                    </div>
                    
                    <Link
                      href="/profile"
                      className="flex items-center space-x-3 px-3 sm:px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>Profile Settings</span>
                    </Link>
                    
                    <Link
                      href="/meeting-history"
                      className="flex items-center space-x-3 px-3 sm:px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Meeting History</span>
                    </Link>

                    <div className="px-3 sm:px-4 py-3 border-t border-gray-700/50">
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 w-full text-sm text-red-400 hover:text-red-300 transition-colors group"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Link
                  href="/login"
                  className="px-3 py-1.5 sm:px-6 sm:py-2 text-gray-300 hover:text-white font-medium rounded-lg transition-all duration-300 hover:bg-white/5 border border-transparent hover:border-white/10 text-sm sm:text-base"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-3 py-1.5 sm:px-6 sm:py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-300 hover:shadow-2xl border border-purple-500/30 text-sm sm:text-base"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation - COMPLETELY FIXED */}
        {isMobileMenuOpen && (
          <div 
            ref={mobileMenuRef}
            className="lg:hidden py-3 border-t border-gray-700/50 bg-gray-900/95 backdrop-blur-md"
            style={{ position: 'relative', zIndex: 60 }} // Force higher z-index
          >
            <nav className="flex flex-col space-y-1">
              <Link 
                href="/create-meeting" 
                className={`px-4 py-3 rounded-lg font-medium transition-all duration-300 ${isActiveRoute('/create-meeting')}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Create Meeting
              </Link>
              <Link 
                href="/join-meeting" 
                className={`px-4 py-3 rounded-lg font-medium transition-all duration-300 ${isActiveRoute('/join-meeting')}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Join Meeting
              </Link>
              <Link 
                href="/meeting-history" 
                className={`px-4 py-3 rounded-lg font-medium transition-all duration-300 ${isActiveRoute('/meeting-history')}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                History
              </Link>
              <Link 
                href="/features" 
                className={`px-4 py-3 rounded-lg font-medium transition-all duration-300 ${isActiveRoute('/features')}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Features
              </Link>
              
              {!username && (
                <div className="flex flex-col space-y-2 pt-3 border-t border-gray-700/50 mt-2">
                  <Link
                    href="/login"
                    className="px-4 py-3 text-gray-300 hover:text-white font-medium rounded-lg transition-all duration-300 hover:bg-white/5 border border-white/10 text-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-300 text-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>

      {/* REMOVED THE PROBLEMATIC OVERLAY COMPLETELY */}
    </header>
  );
}