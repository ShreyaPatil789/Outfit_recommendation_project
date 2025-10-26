import React from "react";
import { Link } from "react-router-dom";

const LandingPage = () => {
  return (
    <div className="w-full h-full bg-gradient-to-r from-purple-100 to-pink-100 font-sans">
      {/* Navbar */}
      <nav className="flex justify-between items-center p-6">
        <div className="text-xl font-bold text-purple-700">StyleAI</div>
        <ul className="hidden md:flex space-x-6 font-medium text-gray-700">
          <li><a href="#features">Features</a></li>
          <li><a href="#how">How It Works</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a href="#about">About</a></li>
        </ul>
        <div className="space-x-4">
          <Link to="/users/login" className="text-sm font-medium text-gray-700">Sign In</Link>
          <Link to="/users/signup" className="px-4 py-2 text-white bg-purple-600 rounded hover:bg-purple-700 text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-col-reverse lg:flex-row items-center justify-between px-8 md:px-20 py-10">
        {/* Text */}
        <div className="max-w-xl text-center lg:text-left">
          <p className="text-purple-700 font-semibold mb-2">✨ AI-Powered Fashion Intelligence</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Discover Your <span className="text-purple-600">Perfect Style</span>
          </h1>
          <p className="text-gray-700 mb-6">
            Get personalized clothing recommendations powered by AI. Analyze your skin tone, body type, weather, and personal preferences for the perfect outfit.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/users/signup" className="bg-purple-600 text-white px-6 py-3 rounded shadow hover:bg-purple-700">
              Start Your Style Journey →
            </Link>
            <Link to="/preferences" className="bg-white border border-gray-300 px-6 py-3 rounded shadow hover:bg-gray-100">
              ⚙️ Set Preferences
            </Link>
            <Link to="/recommendations" className="bg-white border border-gray-300 px-6 py-3 rounded shadow hover:bg-gray-100">
              🛍️ View Recommendations
            </Link>
          </div>

          {/* Features */}
          <div className="flex gap-6 mt-6 text-sm text-gray-600">
            <span className="flex items-center gap-2">🔵 Skin Tone Analysis</span>
            <span className="flex items-center gap-2">🔴 Weather-Aware</span>
            <span className="flex items-center gap-2">🟣 Personal Style</span>
          </div>
        </div>

        {/* Image */}
        <div className="relative w-full max-w-xl mb-12 lg:mb-0">
          <img
            src="https://www.cato.org/sites/cato.org/files/styles/mega_menu_aside/public/2023-11/fast-fashion2.jpeg?itok=kgclHtW7"
            alt="Outfit Options"
            className="rounded-2xl shadow-xl"
            width="600"
            height="400"
          />

          {/* Floating Tags (hidden as per user request)
          <div className="absolute top-4 left-4 bg-white text-purple-600 px-3 py-1 rounded-full text-sm font-medium shadow">
            🔮 AI Match — 98% Accuracy
          </div>
          <div className="absolute bottom-4 right-4 bg-white text-pink-600 px-3 py-1 rounded-full text-sm font-medium shadow">
            💃 Style Score — Excellent
          </div>
          */}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;

