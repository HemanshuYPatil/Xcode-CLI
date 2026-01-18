import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Stats from './components/Stats';
import Privacy from './components/Privacy';
import Zen from './components/Zen';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-blue-500/30">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Stats />
        <Privacy />
        <Zen />
      </main>
      <Footer />
    </div>
  );
}

export default App;
