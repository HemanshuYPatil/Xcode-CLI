import React from 'react';

export default function Zen() {
  return (
    <div className="py-24 bg-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">Zen</h2>
            <p className="text-xl text-gray-400 mb-8">
              Zen gives you access to a handpicked set of AI models that OpenCode has tested and benchmarked specifically for coding agents. No need to worry about inconsistent performance and quality across providers, use validated models that work.
            </p>
            <a href="/zen" className="inline-block px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:bg-gray-200 transition-colors">
              Learn about Zen
            </a>
          </div>
          <div className="flex-1 w-full">
            <div className="aspect-video bg-black rounded-2xl border border-white/10 flex items-center justify-center">
              <span className="text-gray-600">Zen Mode Visualization</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
