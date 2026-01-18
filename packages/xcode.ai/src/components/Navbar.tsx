import React from 'react';

export default function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-50 bg-black/50 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <a href="/" className="text-white font-bold text-xl flex items-center gap-2">
              <div className="w-8 h-8 bg-white rounded-full"></div> {/* Placeholder Logo */}
              OpenCode
            </a>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <a href="https://github.com/anomalyco/opencode" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">GitHub [60K]</a>
              <a href="/docs" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">Docs</a>
              <a href="/enterprise" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">Enterprise</a>
              <a href="/zen" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">Zen</a>
              <a href="/download" className="bg-white text-black hover:bg-gray-200 px-4 py-2 rounded-full text-sm font-medium transition-colors">Free</a>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
