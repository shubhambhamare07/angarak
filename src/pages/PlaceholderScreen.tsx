import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';

interface PlaceholderScreenProps {
  screenNumber: string;
  title: string;
  route: string;
  description: string;
}

export const PlaceholderScreen: React.FC<PlaceholderScreenProps> = ({
  screenNumber,
  title,
  route,
  description
}) => {
  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col justify-between">
      <Navbar />

      <main className="max-w-[1200px] w-full mx-auto px-6 py-20 text-left flex-1 flex flex-col justify-center">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-[#C94726] font-display font-semibold text-[13px] tracking-wider uppercase mb-3">
            <Clock className="w-4 h-4" />
            <span>Screen {screenNumber} • Scheduled for Screen-by-Screen Implementation</span>
          </div>

          <h1 className="font-display font-extrabold text-[42px] sm:text-[54px] text-[#111111] leading-tight mb-4">
            {title}
          </h1>

          <p className="font-mono text-[14px] text-[#858585] mb-6">
            Route: {route}
          </p>

          <p className="font-sans text-[17px] text-[#666666] leading-relaxed mb-8">
            {description}
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-[#FAFAFA] hover:bg-white border border-[#EAEAEA] text-[#111111] font-bold text-[15px] px-6 py-3 rounded-full shadow-sm hover:shadow transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Home Screen</span>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
};

