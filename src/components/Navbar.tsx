import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, Bell, MapPin, ChevronRight, CheckCircle2 } from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';

interface NavbarProps {
  onSelectDestination?: (destId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSelectDestination }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const navLinks = [
    { label: 'Explore Mars', path: '/explore' },
    { label: 'Terrain Intelligence', path: '/terrain' },
    { label: 'Mission Planner', path: '/planner' },
    { label: 'Science Explorer', path: '/science' },
    { label: 'Rover Replay', path: '/rover-replay' },
    { label: 'Mission Mode', path: '/mission' },
    { label: 'Data & Sources', path: '/data' },
  ];

  // Filtered destinations for search
  const filteredDestinations = DESTINATIONS.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectSearchResult = (destId: string) => {
    setSearchOpen(false);
    setSearchQuery('');
    if (onSelectDestination) {
      onSelectDestination(destId);
    }
    navigate(`/explore?dest=${destId}`);
  };

  const notifications = [
    {
      id: '1',
      title: 'USGS Gale Crater DEM Mosaic v3 Active',
      time: 'Authentic 1.0 m/px raster',
      read: false,
    },
    {
      id: '2',
      title: 'Terrain Evidence Mask Synchronized',
      time: 'Grades 0 to 3 verified across Gale Corridor',
      read: false,
    },
    {
      id: '3',
      title: 'Curiosity Traverse Telemetry Loaded',
      time: 'Sols 0 to present confirmed via NASA PDS',
      read: true,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-[#EAEAEA]">
        <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 h-[70px] flex items-center justify-between">
          
          {/* Left: Brand Identity */}
          <Link 
            to="/" 
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C94726] rounded-lg"
            aria-label="ANGARAK Home"
          >
            {/* Circular Mars Icon */}
            <div className="relative w-[38px] h-[38px] rounded-full overflow-hidden shadow-xs flex-shrink-0 transition-transform duration-300 group-hover:scale-105 border border-[#C94726]/20">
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
          <nav className="hidden xl:flex items-center gap-2 2xl:gap-3" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-[13.5px] 2xl:text-[14.5px] font-medium transition-all duration-200 px-3.5 py-1.5 rounded-full focus:outline-none ${
                    isActive 
                      ? 'bg-[#FCE9E1] text-[#C94726] font-semibold' 
                      : 'text-[#111111] hover:text-[#C94726] hover:bg-[#FAFAFA]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Notifications, Mission Control CTA */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Search Trigger */}
            <button
              onClick={() => setSearchOpen(true)}
              className="w-9 h-9 rounded-full bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#444444] hover:text-[#111111] border border-[#EAEAEA] flex items-center justify-center transition-colors"
              title="Search Mars Destinations (Ctrl+K)"
              aria-label="Search Mars Destinations"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Notification Trigger */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative w-9 h-9 rounded-full bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#444444] hover:text-[#111111] border border-[#EAEAEA] flex items-center justify-center transition-colors"
                title="System Notifications"
                aria-label="System Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#C94726]" />
              </button>

              {/* Notification Popover */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#EAEAEA] shadow-xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F0F0F0] px-1">
                    <span className="text-[12px] font-bold text-[#111111]">Telemetry & Data Feeds</span>
                    <span className="text-[10px] text-[#25865A] font-semibold bg-[#EBF7F0] px-2 py-0.5 rounded-full">
                      All Operational
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-2 rounded-xl hover:bg-[#FAFAFA] transition-colors text-left">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#25865A] flex-shrink-0" />
                          <span className="text-[12px] font-semibold text-[#111111] leading-tight">
                            {n.title}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#737373] mt-0.5 pl-5">
                          {n.time}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Enter Mission Control */}
            <Link
              to="/mission"
              className="group relative inline-flex items-center justify-center gap-2 bg-[#C94726] hover:bg-[#B53C1D] text-white text-[13.5px] font-semibold px-5 py-2.5 rounded-[13px] shadow-xs transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-[#C94726] focus:ring-offset-2"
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
              className="p-2 text-[#111111] hover:text-[#C94726] focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-white border-b border-[#EAEAEA] px-6 py-4 shadow-lg animate-in slide-in-from-top-2 duration-200">
            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-[15px] font-medium py-2 px-3 rounded-xl transition-colors ${
                    location.pathname === link.path
                      ? 'bg-[#FCE9E1] text-[#C94726] font-semibold'
                      : 'text-[#111111] hover:bg-[#FAFAFA]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2">
                <Link
                  to="/mission"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#C94726] hover:bg-[#B53C1D] text-white text-[14px] font-semibold px-5 py-3 rounded-xl shadow-xs transition-all"
                >
                  <span>Enter Mission Control</span>
                  <span>→</span>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Global Destination Search Modal */}
      {searchOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-24 p-4"
          onClick={() => setSearchOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl border border-[#EAEAEA] shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Box */}
            <div className="p-4 border-b border-[#F0F0F0] flex items-center gap-3">
              <Search className="w-5 h-5 text-[#888888]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search destinations (e.g. Gale, Jezero, Olympus)..."
                className="w-full text-[15px] font-medium text-[#111111] placeholder-[#888888] focus:outline-none"
              />
              <button 
                onClick={() => setSearchOpen(false)}
                className="text-[#888888] hover:text-[#111111] text-[13px] font-semibold px-2"
              >
                ESC
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-80 overflow-y-auto p-2 divide-y divide-[#F5F5F5]">
              {filteredDestinations.length > 0 ? (
                filteredDestinations.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => handleSelectSearchResult(d.id)}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-[#FCE9E1]/40 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#C94726]">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-semibold text-[14px] text-[#111111] group-hover:text-[#C94726] transition-colors block">
                          {d.displayName}
                        </span>
                        <span className="text-[12px] text-[#737373] block">
                          {d.subtitle} • {d.latDisplay}, {d.lonDisplay}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#CCCCCC] group-hover:text-[#C94726] transition-colors" />
                  </button>
                ))
              ) : (
                <div className="py-8 text-center text-[13px] text-[#888888]">
                  No Martian destinations found matching "{searchQuery}"
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
