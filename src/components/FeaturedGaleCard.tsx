import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface FeaturedGaleCardProps {
  imageSrc?: string;
}

export const FeaturedGaleCard: React.FC<FeaturedGaleCardProps> = ({ 
  imageSrc = '/images/gale-crater-aerial.png' 
}) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate('/explore');
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative cursor-pointer max-w-[648px] w-full bg-white/90 hover:bg-white backdrop-blur-md border border-white/60 hover:border-[#EAEAEA] rounded-[24px] p-3.5 sm:p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)] transition-all duration-300 flex items-center justify-between gap-4"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate('/explore'); }}
      aria-label="View Featured Destination: Gale Crater"
    >
      {/* Left: Thumbnail & Text Block */}
      <div className="flex items-center gap-4 sm:gap-5 flex-1 min-w-0">
        {/* Gale Crater Aerial Thumbnail */}
        <div className="relative w-[130px] sm:w-[175px] h-[95px] sm:h-[110px] rounded-[14px] overflow-hidden flex-shrink-0 bg-[#E07954]/20 border border-black/5 shadow-inner">
          <img
            src={imageSrc}
            alt="Orbital view of Gale Crater and Mount Sharp"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              // Fallback SVG representation if image file is loading
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          {/* Subtle overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Text Details */}
        <div className="flex flex-col text-left min-w-0 pr-1">
          <span className="font-sans font-medium text-[13px] sm:text-[14px] text-[#737373] tracking-normal leading-tight">
            Featured Destination
          </span>
          <h3 className="font-display font-extrabold text-[22px] sm:text-[26px] text-[#111111] leading-tight mt-0.5 group-hover:text-[#C94726] transition-colors duration-200">
            Gale Crater
          </h3>
          <p className="font-sans text-[12px] sm:text-[13.5px] text-[#666666] leading-snug mt-1 line-clamp-2">
            A world-class natural laboratory with a rich record of past water and habitability.
          </p>
        </div>
      </div>

      {/* Right: Circular Arrow Action Button */}
      <div 
        className="w-[44px] h-[44px] sm:w-[48px] sm:h-[48px] rounded-full bg-white border border-[#EAEAEA] shadow-sm flex items-center justify-center flex-shrink-0 transition-all duration-200 group-hover:translate-x-1 group-hover:border-mars-orange group-hover:shadow-md"
        aria-hidden="true"
      >
        <ArrowRight className="w-5 h-5 text-[#111111] group-hover:text-[#C94726] transition-colors duration-200" />
      </div>
    </div>
  );
};

