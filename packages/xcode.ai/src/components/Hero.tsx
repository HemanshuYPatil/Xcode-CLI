import React from 'react';

export default function Hero() {
  return (
    <div className="relative pt-32 pb-20 sm:pt-40 sm:pb-24 overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-white mb-8">
          The open source<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">AI coding agent</span>
        </h1>
        <p className="mt-4 text-xl text-gray-400 max-w-2xl mx-auto mb-10">
          Free models included or connect any model from any provider, including Claude, GPT, Gemini and more.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
          <a href="/download" className="px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:bg-gray-200 transition-colors">
            Download now
          </a>
          <a href="/download" className="px-8 py-4 bg-white/10 text-white border border-white/20 rounded-full font-bold text-lg hover:bg-white/20 transition-colors">
            Download the desktop beta now
          </a>
        </div>

        <div className="max-w-3xl mx-auto bg-black/80 border border-white/10 rounded-xl p-4 backdrop-blur-sm text-left font-mono text-sm text-gray-300 shadow-2xl">
          <div className="flex items-center gap-2 mb-2 border-b border-white/10 pb-2">
             <div className="w-3 h-3 rounded-full bg-red-500"></div>
             <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
             <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <div className="flex items-center gap-2">
             <span className="text-green-400">$</span>
             <span>curl -fsSL https://opencode.ai/install | bash</span>
          </div>
        </div>
      </div>
      
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
          <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-20 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
}
