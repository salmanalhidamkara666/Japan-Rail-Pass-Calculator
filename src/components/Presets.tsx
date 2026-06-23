import React from 'react';
import { PRESETS } from '../data/fares';
import { getCityById } from '../data/cities';
import { ItineraryPreset } from '../types';
import { Sparkles, Map, Calendar, ChevronRight } from 'lucide-react';

interface PresetsProps {
  onSelectPreset: (preset: ItineraryPreset) => void;
  selectedPresetId: string | null;
  lang: 'en' | 'ja';
}

export const Presets: React.FC<PresetsProps> = ({
  onSelectPreset,
  selectedPresetId,
  lang
}) => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 font-sans flex items-center gap-2">
          <Map className="text-jr-green" size={18} />
          {lang === 'en' ? 'Popular Presets' : '人気の定番モデルコース'}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {lang === 'en' ? 'Click any card to instantly load the planned itinerary' : 'クリックすると、おすすめルートが自動的に計算機に反映されます'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PRESETS.map((preset) => {
          // Find ordered unique city list for display
          const citiesOrdered: string[] = [];
          preset.routes.forEach((r, idx) => {
            if (idx === 0) {
              const c1 = getCityById(r.from)?.name;
              if (c1) citiesOrdered.push(c1);
            }
            const c2 = getCityById(r.to)?.name;
            if (c2 && !citiesOrdered.includes(c2)) {
              citiesOrdered.push(c2);
            }
          });

          const isSelected = selectedPresetId === preset.id;

          return (
            <button
              key={preset.id}
              onClick={() => onSelectPreset(preset)}
              className={`text-left rounded-3xl p-5 border transition-all duration-300 w-full relative overflow-hidden group cursor-pointer ${
                isSelected
                  ? 'bg-green-500/10 border-jr-green shadow-xs scale-[1.02] dark:bg-jr-green/10'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-850'
              }`}
            >
              {/* Highlight badge for active selection */}
              {isSelected && (
                <span className="absolute top-3 right-3 text-[8px] font-mono font-bold bg-jr-green text-white px-2 py-0.5 rounded-full uppercase">
                  ACTIVE
                </span>
              )}

              {/* Icon badge */}
              <div className="mb-3.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-jr-green bg-green-500/10 dark:bg-jr-green/10 border border-jr-green/20 px-2.5 py-1 rounded-full">
                  <Calendar size={11} />
                  {preset.durationDays} {lang === 'en' ? 'Days' : '日間'}
                </span>
              </div>

              {/* Preset Title */}
              <h4 className="text-sm font-extrabold text-slate-805 dark:text-slate-100 group-hover:text-jr-green dark:group-hover:text-jr-green transition-colors duration-150 font-sans">
                {preset.name}
              </h4>

              {/* Core summary */}
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-sans line-clamp-2">
                {preset.description}
              </p>

              {/* Sequence Path Bullet points */}
              <div className="mt-4 pt-3.5 border-t border-slate-150 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
                {citiesOrdered.map((city, idx) => (
                  <React.Fragment key={city}>
                    {idx > 0 && <ChevronRight size={10} className="text-slate-450 dark:text-slate-650" />}
                    <span className="text-[10px] font-mono font-bold text-slate-655 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                      {city}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
