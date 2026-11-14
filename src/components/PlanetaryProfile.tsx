import React from 'react';

export const PlanetaryProfile: React.FC = () => {
  return (
    <aside className="select-none flex flex-col space-y-6 text-left" aria-label="Mars Planetary Profile">
      {/* Header */}
      <div>
        <h2 className="font-display font-extrabold text-[17px] tracking-wider text-[#111111] uppercase leading-none">
          MARS
        </h2>
        <p className="font-sans text-[13px] text-[#858585] mt-1 font-normal">
          Planetary Profile
        </p>
      </div>

      {/* Metric: Diameter */}
      <div className="space-y-1">
        <span className="block text-[13px] text-[#858585] font-normal leading-none">
          Diameter
        </span>
        <span className="block font-sans font-medium text-[17px] text-[#111111] leading-none">
          6,779 km
        </span>
      </div>

      {/* Metric: Gravity */}
      <div className="space-y-1">
        <span className="block text-[13px] text-[#858585] font-normal leading-none">
          Gravity
        </span>
        <span className="block font-sans font-medium text-[17px] text-[#111111] leading-none">
          3.71 m/s²
        </span>
      </div>

      {/* Metric: Sol */}
      <div className="space-y-1">
        <span className="block text-[13px] text-[#858585] font-normal leading-none">
          Sol (Day)
        </span>
        <span className="block font-sans font-medium text-[17px] text-[#111111] leading-none">
          24 h 39 min
        </span>
      </div>

      {/* Metric: Study Region */}
      <div className="space-y-1">
        <span className="block text-[13px] text-[#858585] font-normal leading-none">
          Study Region
        </span>
        <span className="block font-sans font-semibold text-[17px] text-[#C94726] leading-none">
          Gale Crater
        </span>
      </div>
    </aside>
  );
};

