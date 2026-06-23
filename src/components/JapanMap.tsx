import React, { useState } from 'react';
import { City, Route } from '../types';
import { CITIES } from '../data/cities';
import { MapPin, Compass, Train } from 'lucide-react';

interface JapanMapProps {
  routes: Route[];
  activeRouteIndex: number | null;
  onSelectCity: (cityId: string) => void;
  lang: 'en' | 'ja';
}

export const JapanMap: React.FC<JapanMapProps> = ({
  routes,
  activeRouteIndex,
  onSelectCity,
  lang
}) => {
  const [hoveredCity, setHoveredCity] = useState<City | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Get all unique cities visited in the current itinerary
  const visitedCityIds = new Set<string>();
  routes.forEach(r => {
    visitedCityIds.add(r.from);
    visitedCityIds.add(r.to);
  });

  // Determine active segments
  const activeSegments = routes.map(r => ({
    from: CITIES.find(c => c.id === r.from),
    to: CITIES.find(c => c.id === r.to),
    trainType: r.trainType
  })).filter(seg => seg.from && seg.to);

  const handleMouseMove = (e: React.MouseEvent, city: City) => {
    const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
    if (parentRect) {
      setTooltipPos({
        x: e.clientX - parentRect.left + 15,
        y: e.clientY - parentRect.top - 10
      });
    }
  };

  return (
    <div className="relative w-full bg-slate-950/95 dark:bg-slate-950 border border-slate-800 rounded-3xl p-5 overflow-hidden shadow-2xl h-[520px] select-none">
      
      {/* Decorative Grid and Background details */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:40px_40px] opacity-25"></div>
      
      {/* Map Header details */}
      <div className="absolute top-4 left-5 z-10 pointer-events-none">
        <h3 className="text-xs uppercase tracking-wider font-mono text-emerald-400 flex items-center gap-1.5 font-bold">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          {lang === 'en' ? 'Live Route Visualization' : '路線リアルタイム表示'}
        </h3>
        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
          SCALE: 1:3,500,000 | JR NETWORK
        </p>
      </div>

      {/* Decorative Compass Rose */}
      <div className="absolute bottom-4 right-5 text-slate-700 pointer-events-none flex flex-col items-center">
        <Compass size={40} className="stroke-slate-800 animate-[spin_20s_linear_infinite]" />
        <span className="text-[9px] font-mono text-slate-600 mt-1">N</span>
      </div>

      {/* Main Map Canvas */}
      <div className="w-full h-full relative" id="japan-svg-container">
        <svg 
          viewBox="0 0 850 630" 
          className="w-full h-full"
          style={{ maxHeight: '100%' }}
        >
          {/* Abstract landmass guides for Japanese archipelago */}
          {/* Hokkaido */}
          <path d="M 640,80 Q 690,40 760,60 T 800,120 Q 750,150 710,180 Q 650,220 630,170 Q 620,130 640,80 Z" fill="#1e293b" opacity="0.30" />
          {/* Honshu Main */}
          <path d="M 640,240 Q 720,300 700,370 Q 680,420 590,460 Q 510,480 430,510 T 260,540 Q 240,510 290,480 Q 360,460 420,440 Q 480,410 490,360 Q 510,290 640,240 Z" fill="#1e293b" opacity="0.25" />
          {/* Shikoku */}
          <path d="M 320,535 Q 365,525 390,545 Q 355,565 315,555 Z" fill="#1e293b" opacity="0.25" />
          {/* Kyushu */}
          <path d="M 120,560 Q 185,550 170,610 Q 140,640 110,610 Z" fill="#1e293b" opacity="0.25" />

          {/* Oceanic Depth Gradients / Sea Names */}
          <text x="560" y="580" fill="#334155" fontSize="11" fontFamily="Courier" letterSpacing="3" className="opacity-40">
            PACIFIC OCEAN
          </text>
          <text x="320" y="320" fill="#334155" fontSize="11" fontFamily="Courier" letterSpacing="3" className="opacity-40">
            SEA OF JAPAN
          </text>

          {/* BACKGROUND SYSTEM PATHS (The general Shinkansen spine tracks) */}
          <path
            d="M 160,545 L 290,512 L 410,490 L 430,495 M 430,495 L 450,485 L 520,490 L 620,440 L 695,320 L 690,195 M 690,195 L 740,110"
            fill="none"
            stroke="#1e293b"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 160,545 L 290,512 L 410,490 L 430,495 M 430,495 L 450,485 L 520,490 L 620,440 L 695,320 L 690,195 M 690,195 L 740,110"
            fill="none"
            stroke="#0f172a"
            strokeWidth="3"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />

          {/* ACTIVE ITINERARY PATHS (glowing overlays linking departure -> destination) */}
          {activeSegments.map((seg, idx) => {
            const isSegmentActiveInCalc = activeRouteIndex === idx;
            const strokeColor = seg.trainType === 'shinkansen' ? '#10b981' : '#38bdf8';
            const strokeWidth = isSegmentActiveInCalc ? '5' : '3.5';
            
            return (
              <g key={`seg-${idx}`} className="transition-all duration-300">
                {/* Outer Glow */}
                <path
                  d={`M ${seg.from?.x},${seg.from?.y} Q ${(seg.from!.x + seg.to!.x) / 2},${Math.min(seg.from!.y, seg.to!.y) - 20} ${seg.to?.x},${seg.to?.y}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isSegmentActiveInCalc ? '9' : '5'}
                  strokeLinecap="round"
                  opacity={isSegmentActiveInCalc ? '0.35' : '0.15'}
                  className="blur-sm"
                />
                {/* Solid Curve Line */}
                <path
                  id={`curve-${idx}`}
                  d={`M ${seg.from?.x},${seg.from?.y} Q ${(seg.from!.x + seg.to!.x) / 2},${Math.min(seg.from!.y, seg.to!.y) - 20} ${seg.to?.x},${seg.to?.y}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray="6 4"
                  className="animate-[dash_12s_linear_infinite]"
                  style={{
                    strokeDashoffset: isSegmentActiveInCalc ? -20 : 0
                  }}
                />
                {/* Moving Bullet Train Point */}
                <circle r="4" fill="#ffffff" className="animate-pulse">
                  <animateMotion 
                    dur="4s" 
                    repeatCount="indefinite" 
                    path={`M ${seg.from?.x},${seg.from?.y} Q ${(seg.from!.x + seg.to!.x) / 2},${Math.min(seg.from!.y, seg.to!.y) - 20} ${seg.to?.x},${seg.to?.y}`}
                  />
                </circle>
              </g>
            );
          })}

          {/* STATION NODES & LABELS */}
          {CITIES.map((city) => {
            const isVisited = visitedCityIds.has(city.id);
            const isHovered = hoveredCity?.id === city.id;
            
            return (
              <g
                key={city.id}
                transform={`translate(${city.x}, ${city.y})`}
                className="cursor-pointer group select-none"
                onClick={() => onSelectCity(city.id)}
                onMouseEnter={() => setHoveredCity(city)}
                onMouseLeave={() => setHoveredCity(null)}
                onMouseMove={(e) => handleMouseMove(e, city)}
              >
                {/* Ripple glow animation for visited stations */}
                {isVisited && (
                  <circle
                    r="12"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="1.5"
                    className="animate-ping"
                    style={{ animationDuration: '2s' }}
                  />
                )}

                {/* Outer concentric selection standard ring */}
                <circle
                  r={isHovered ? '9' : '6'}
                  fill={isVisited ? '#10b981' : '#020617'}
                  stroke={isVisited ? '#ffffff' : '#475569'}
                  strokeWidth={isHovered ? '2.5' : '1.5'}
                  className="transition-all duration-200 shadow-lg drop-shadow"
                />

                {/* Center dot */}
                <circle
                  r="2.5"
                  fill={isVisited ? '#020617' : '#94a3b8'}
                  className="group-hover:scale-125 transition-transform duration-200"
                />

                {/* Station Label */}
                <text
                  y={city.id === 'yokohama' || city.id === 'nara' || city.id === 'kobe' ? '18' : '-12'}
                  x="0"
                  textAnchor="middle"
                  className={`font-sans font-semibold tracking-tight transition-all duration-200 select-none ${
                    isVisited
                      ? 'fill-emerald-400 text-xs font-bold font-mono'
                      : 'fill-slate-400 text-[10px] group-hover:fill-slate-200'
                  }`}
                >
                  {lang === 'en' ? city.name : city.japanese}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Information Tooltip Card */}
        {hoveredCity && (
          <div
            className="absolute z-30 pointer-events-none bg-slate-900 border border-slate-700/80 rounded-2xl p-3.5 shadow-2xl backdrop-blur-xl w-60 max-w-sm transition-opacity duration-150 animate-fade-in"
            style={{
              left: `${tooltipPos.x}px`,
              top: `${tooltipPos.y}px`,
              transform: 'translate(0, -100%)',
            }}
          >
            <div className="flex items-start justify-between border-b border-slate-700 pb-2 mb-2">
              <div>
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 font-sans">
                  <MapPin size={14} className="text-emerald-500 fill-emerald-500/20" />
                  {hoveredCity.name}
                </h4>
                <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                  {hoveredCity.japanese} • {hoveredCity.romaji}
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 uppercase">
                {hoveredCity.region}
              </span>
            </div>
            
            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              {hoveredCity.description}
            </p>

            <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-slate-800 text-[9px] font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${visitedCityIds.has(hoveredCity.id) ? 'bg-emerald-500' : 'bg-slate-600'}`}></span>
                {visitedCityIds.has(hoveredCity.id) 
                  ? (lang === 'en' ? 'In Itinerary' : '計画中')
                  : (lang === 'en' ? 'Click to select' : 'クリックで選択')
                }
              </span>
              <span>JR STATION</span>
            </div>
          </div>
        )}
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-5 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1.5 flex items-center gap-4 text-[9px] font-mono text-slate-400 backdrop-blur-sm shadow">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 flex items-center justify-center">
            <span className="w-1 h-1 rounded-full bg-white"></span>
          </span>
          <span>{lang === 'en' ? 'Visited City' : '目的地'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t border-dashed border-emerald-500"></span>
          <span>Shinkansen</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t border-dashed border-sky-400"></span>
          <span>Local / Express</span>
        </div>
      </div>
    </div>
  );
};
