import React from 'react';

export const PlanetaryProfile: React.FC = () => {
  return (
    <aside className="select-none text-left" aria-label="Mars Planetary Profile">
      <header className="mb-3">
        <h2 className="font-display font-extrabold text-[16px] tracking-[0.12em] text-[#111111] uppercase leading-none">
          MARS
        </h2>
        <p className="font-sans text-[12px] text-[#737373] mt-1 font-normal">
          Planetary Profile
        </p>
      </header>

      <dl className="divide-y divide-[#EFEFEF] border-t border-[#EFEFEF]">
        <div className="flex items-center justify-between gap-3 py-2">
          <dt className="text-[11px] text-[#737373]">Diameter</dt>
          <dd className="text-right font-sans text-[13px] font-semibold text-[#111111]">6,779 km</dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2">
          <dt className="text-[11px] text-[#737373]">Gravity</dt>
          <dd className="text-right font-sans text-[13px] font-semibold text-[#111111]">3.71 m/s²</dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2">
          <dt className="text-[11px] text-[#737373]">Sol (Day)</dt>
          <dd className="text-right font-sans text-[13px] font-semibold text-[#111111]">24 h 39 min</dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2">
          <dt className="text-[11px] text-[#737373]">Study Region</dt>
          <dd className="text-right font-sans text-[13px] font-semibold text-[#C94726]">Gale Crater</dd>
        </div>
      </dl>
    </aside>
  );
};
