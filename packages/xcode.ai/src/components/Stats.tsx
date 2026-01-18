import React from 'react';

const stats = [
  { label: "GitHub stars", value: "60,000+" },
  { label: "Contributors", value: "500+" },
  { label: "Commits", value: "6,500+" },
  { label: "Developers/mo", value: "650,000+" },
];

export default function Stats() {
  return (
    <div className="bg-black py-16 border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">The open source AI coding agent</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            With over 60,000 GitHub stars, 500 contributors, and over 6,500 commits, OpenCode is used and trusted by over 650,000 developers every month.
          </p>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {stats.map((stat, index) => (
            <div key={index}>
              <div className="text-4xl font-bold text-white mb-2">{stat.value}</div>
              <div className="text-gray-500 uppercase tracking-wider text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
