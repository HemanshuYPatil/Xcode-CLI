import React from 'react';

export default function Privacy() {
  return (
    <div className="py-24 bg-black relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">Built for privacy first</h2>
          <p className="text-xl text-gray-400 mb-8">
            OpenCode does not store any of your code or context data, so that it can operate in <a href="/docs/enterprise" className="text-blue-400 hover:underline">privacy sensitive environments</a>.
          </p>
          <a href="/privacy" className="text-white font-medium hover:text-blue-400 transition-colors flex items-center gap-2">
            Learn more about privacy <span>→</span>
          </a>
        </div>
      </div>
      
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-1/2 h-full bg-gradient-to-l from-blue-900/20 to-transparent pointer-events-none"></div>
    </div>
  );
}
