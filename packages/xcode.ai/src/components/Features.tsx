import React from 'react';

const features = [
  {
    title: "LSP enabled",
    description: "Automatically loads the right LSPs for the LLM",
    icon: "⚡"
  },
  {
    title: "Multi-session",
    description: "Start multiple agents in parallel on the same project",
    icon: "🔄"
  },
  {
    title: "Share links",
    description: "Share a link to any session for reference or to debug",
    icon: "🔗"
  },
  {
    title: "Claude Pro",
    description: "Log in with Anthropic to use your Claude Pro or Max account",
    icon: "🧠"
  },
  {
    title: "ChatGPT Plus/Pro",
    description: "Log in with OpenAI to use your ChatGPT Plus or Pro account",
    icon: "🤖"
  },
  {
    title: "Any model",
    description: "75+ LLM providers through Models.dev, including local models",
    icon: "🌐"
  },
  {
    title: "Any editor",
    description: "Available as a terminal interface, desktop app, and IDE extension",
    icon: "💻"
  }
];

export default function Features() {
  return (
    <div className="py-24 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">What is OpenCode?</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            OpenCode is an open source agent that helps you write code in your terminal, IDE, or desktop.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
