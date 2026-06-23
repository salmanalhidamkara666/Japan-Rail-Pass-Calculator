import React, { useState } from 'react';
import { Route, JRPassOption } from '../types';
import { getCityById } from '../data/cities';
import { calculateSegmentCost, isCityCoveredByPass } from '../data/fares';
import { ChevronDown, ChevronUp, FileText, Check, AlertCircle, Clock, MapPin, Gauge } from 'lucide-react';

interface CostBreakdownProps {
  routes: Route[];
  selectedPass: JRPassOption | null;
  lang: 'en' | 'ja';
  convertValue: (jpy: number) => string;
}

export const CostBreakdown: React.FC<CostBreakdownProps> = ({
  routes,
  selectedPass,
  lang,
  convertValue
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs dark:shadow-xl">
      {/* Header Button Toggle */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-5 flex items-center justify-between hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors cursor-pointer select-none"
      >
        <div className="flex items-center gap-2.5 text-left">
          <FileText className="text-jr-green shrink-0" size={20} />
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 font-sans">
              {lang === 'en' ? 'Detailed Cost Breakdown' : '詳細料金明細表'}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {lang === 'en' ? 'Itemized segment transit fares and coverage' : '各乗車区間の料金内訳とフリーパスの適用範囲'}
            </p>
          </div>
        </div>
        {isExpanded ? <ChevronUp className="text-slate-400" size={18} /> : <ChevronDown className="text-slate-400" size={18} />}
      </button>

      {/* Expandable Section */}
      {isExpanded && (
        <div className="border-t border-slate-150 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-950/20 divide-y divide-slate-150 dark:divide-slate-800/60">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-950/80 border-b border-slate-150 dark:border-slate-800 font-mono text-slate-550 dark:text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                  <th className="p-4 pl-5">Segment</th>
                  <th className="p-4">Travel Class</th>
                  <th className="p-4">Seat Class</th>
                  <th className="p-4">Est. Duration</th>
                  <th className="p-4 text-right">Fare JPY</th>
                  <th className="p-4 text-center pr-5">Pass Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800/50">
                {routes.map((route, idx) => {
                  const fromCity = getCityById(route.from);
                  const toCity = getCityById(route.to);
                  
                  // Compute segment data
                  const { fare, distance, duration, shinkansen } = calculateSegmentCost(
                    route.from,
                    route.to,
                    route.trainType,
                    route.seatType
                  );

                  // Multiply fare by 2 if roundTrip is toggled
                  const totalSegmentFare = route.roundTrip ? fare * 2 : fare;

                  // Evaluate if both departure and destination are covered under current pass
                  let isCovered = false;
                  if (selectedPass) {
                    const fromCovered = isCityCoveredByPass(route.from, selectedPass.id);
                    const toCovered = isCityCoveredByPass(route.to, selectedPass.id);
                    isCovered = fromCovered && toCovered;
                  }

                  return (
                    <tr key={route.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/45 transition-colors group">
                      {/* Segment Station line */}
                      <td className="p-4 pl-5">
                        <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 font-sans group-hover:text-jr-green dark:group-hover:text-jr-green transition-colors">
                          <span className="text-[10px] font-mono text-slate-450 dark:text-slate-400 font-bold bg-slate-50 dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800 shrink-0">
                            #{idx + 1}
                          </span>
                          {fromCity ? (lang === 'en' ? fromCity.name : fromCity.japanese) : 'Unknown'}
                          <span className="text-slate-400 dark:text-slate-500 text-[10px]">{route.roundTrip ? '⇄' : '→'}</span>
                          {toCity ? (lang === 'en' ? toCity.name : toCity.japanese) : 'Unknown'}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 flex items-center gap-1.5">
                          <Clock size={11} className="text-slate-400 dark:text-slate-500" />
                          <span>{route.date}</span>
                          <span>•</span>
                          <span>{distance} KM</span>
                        </div>
                      </td>

                      {/* Train Class Column */}
                      <td className="p-4">
                        <span className="text-slate-705 dark:text-slate-200 capitalize font-medium font-sans">
                          {route.trainType === 'shinkansen' && '🚄 Shinkansen'}
                          {route.trainType === 'express' && '🎒 Limited Express'}
                          {route.trainType === 'local' && '🚃 Local Train'}
                        </span>
                      </td>

                      {/* Seat Class Column */}
                      <td className="p-4">
                        <span className="text-slate-600 dark:text-slate-300 font-mono text-[11px] font-bold">
                          {route.seatType === 'unreserved' && (lang === 'en' ? 'Unreserved' : '自由席')}
                          {route.seatType === 'reserved' && (lang === 'en' ? 'Reserved' : '指定席')}
                          {route.seatType === 'green' && (lang === 'en' ? '🍀 Green Car' : '🍀 グリーン')}
                        </span>
                      </td>

                      {/* Time Column */}
                      <td className="p-4 font-mono text-slate-655 dark:text-slate-300 font-bold">
                        {Math.floor(duration / 60) > 0 && `${Math.floor(duration / 60)}h `}
                        {duration % 60}m
                        {route.roundTrip && <span className="text-[10px] text-slate-500 block">x2 (round)</span>}
                      </td>

                      {/* Cost Column */}
                      <td className="p-4 text-right font-mono text-slate-800 dark:text-slate-100 font-bold text-sm">
                        {convertValue(totalSegmentFare)}
                        {route.roundTrip && (
                          <div className="text-[10px] text-slate-450 dark:text-slate-500 font-normal">
                            ({convertValue(fare)} ea)
                          </div>
                        )}
                      </td>

                      {/* Coverage Stamp Column */}
                      <td className="p-4 text-center pr-5">
                        {selectedPass ? (
                          isCovered ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-jr-green bg-green-500/10 dark:bg-jr-green/10 border border-jr-green/20 px-2 py-0.5 rounded-full select-none">
                              <Check size={11} className="stroke-[3]" />
                              {lang === 'en' ? 'FREE' : '適用'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-slate-550 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded-full select-none">
                              <AlertCircle size={11} />
                              {lang === 'en' ? 'PAID EXTRA' : '対象外'}
                            </span>
                          )
                        ) : (
                          <span className="text-slate-400 dark:text-slate-600 text-[10px] font-mono select-none">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
