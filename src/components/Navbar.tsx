import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Explore Mars', path: '/explore' },
    { label: 'Terrain Intelligence', path: '/terrain' },
    { label: 'Mission Planner', path: '/planner' },
    { label: 'Science Explorer', path: '/science' },
    { label: 'Rover Replay', path: '/rover-replay' },
    { label: 'Mission Mode', path: '/mission' },
    { label: 'Data & Sources', path: '/data' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-[#EAEAEA]">
      <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 h-[70px] flex items-center justify-between">
        
        {/* Left: Brand Identity */}
        <Link 
          to="/" 
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-mars-accent rounded-lg"
          aria-label="ANGARAK Home"
        >
          {/* Circular Mars Icon */}
          <div className="relative w-[38px] h-[38px] rounded-full overflow-hidden shadow-sm flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <defs>
                <radialGradient id="navMarsGrad" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#F49575" />
                  <stop offset="40%" stopColor="#C94726" />
                  <stop offset="80%" stopColor="#7E240D" />
                  <stop offset="100%" stopColor="#3B0E03" />
                </radialGradient>
              </defs>
              <circle cx="50" cy="50" r="49" fill="url(#navMarsGrad)" />
              <ellipse cx="60" cy="38" rx="8" ry="6" fill="#581708" opacity="0.65" />
              <ellipse cx="36" cy="64" rx="11" ry="8" fill="#4B1306" opacity="0.6" />
              <ellipse cx="45" cy="28" rx="5" ry="4" fill="#6C1E0A" opacity="0.5" />
            </svg>
          </div>

          {/* Wordmark */}
          <div className="flex items-baseline gap-1.5 select-none">
            <span className="font-display font-extrabold text-[24px] tracking-tight text-[#111111] leading-none">
              ANGARAK
            </span>
            <span className="font-sans font-medium text-[15px] text-[#666666] leading-none">
              (अंगारक)
            </span>
          </div>
        </Link>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-7 2xl:gap-8" aria-label="Main Navigation">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`text-[14px] 2xl:text-[15px] font-medium transition-colors duration-200 py-1.5 focus:outline-none focus-visible:text-mars-accent ${
                  isActive 
                    ? 'text-mars-accent font-semibold' 
                    : 'text-[#111111] hover:text-mars-accent'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Mission Control CTA */}
        <div className="hidden sm:flex items-center gap-4">
          <Link
            to="/mission"
            className="group relative inline-flex items-center justify-center gap-2 bg-[#C94726] hover:bg-[#B53C1D] text-white text-[14px] font-semibold px-6 py-2.5 rounded-[13px] shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-[#C94726] focus:ring-offset-2"
          >
            <span>Enter Mission Control</span>
            <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex xl:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#111111] hover:text-mars-accent focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-[#EAEAEA] px-6 py-4 shadow-lg animate-fadeIn">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-[15px] font-medium py-2 px-3 rounded-lg transition-colors ${
                  location.pathname === link.path
                    ? 'bg-mars-light text-mars-accent font-semibold'
                    : 'text-[#111111] hover:bg-surface-subtle'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2">
              <Link
                to="/mission"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#C94726] hover:bg-[#B53C1D] text-white text-[14px] font-semibold px-5 py-3 rounded-xl shadow-sm transition-all"
              >
                <span>Enter Mission Control</span>
                <span>→</span>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
