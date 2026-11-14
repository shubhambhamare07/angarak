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
      className="group relative flex w-full max-w-[648px] cursor-pointer items-center justify-between gap-4 rounded-[20px] border border-[#E7E7E7] bg-white p-3.5 shadow-[0_8px_24px_rgba(17,17,17,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D9D9D9] hover:shadow-[0_12px_30px_rgba(17,17,17,0.11)]"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate('/explore'); }}
      aria-label="View Featured Destination: Gale Crater"
    >
      {/* Left: Thumbnail & Text Block */}
      <div className="flex items-center gap-4 sm:gap-5 flex-1 min-w-0">
        {/* Gale Crater Aerial Thumbnail */}
        <div className="relative h-[88px] w-[132px] shrink-0 overflow-hidden rounded-[14px] border border-[#E8E8E8] bg-[#F6F1EE] sm:h-[104px] sm:w-[160px]">
          <img
            src={imageSrc}
            alt="Orbital view of Gale Crater and Mount Sharp"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              // Fallback SVG representation if image file is loading
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        </div>

        {/* Text Details */}
        <div className="flex min-w-0 flex-col pr-1 text-left">
          <span className="font-sans text-[12px] font-medium leading-tight tracking-[0.01em] text-[#737373]">
            Featured Destination
          </span>
          <h3 className="mt-1 font-display text-[22px] font-bold leading-tight text-[#111111] transition-colors duration-200 group-hover:text-[#C94726] sm:text-[24px]">
            Gale Crater
          </h3>
          <p className="mt-1 font-sans text-[12px] leading-[1.35] text-[#666666] line-clamp-2 sm:text-[13px]">
            A world-class natural laboratory with a rich record of past water and habitability.
          </p>
        </div>
      </div>

      {/* Right: Circular Arrow Action Button */}
      <div 
        className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#111111] shadow-[0_2px_6px_rgba(17,17,17,0.06)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:border-[#C94726] group-hover:text-[#C94726] group-hover:shadow-[0_4px_10px_rgba(17,17,17,0.1)] sm:h-[46px] sm:w-[46px]"
        aria-hidden="true"
      >
        <ArrowRight className="h-5 w-5 transition-colors duration-200" strokeWidth={1.8} />
      </div>
    </div>
  );
};
