import React from 'react';
import { Route } from '../types';
import { getCityById } from '../data/cities';
import { calculateSegmentCost, JR_PASS_OPTIONS } from '../data/fares';
import { Sparkles, Info, AlertTriangle, CheckCircle, Lightbulb } from 'lucide-react';

interface TravelOptimizerProps {
  routes: Route[];
  totalTicketCostJPY: number;
  selectedPassId: string;
  lang: 'en' | 'ja';
  convertValue: (jpy: number) => string;
}

export const TravelOptimizer: React.FC<TravelOptimizerProps> = ({
  routes,
  totalTicketCostJPY,
  selectedPassId,
  lang,
  convertValue
}) => {
  // Analyze routing characteristics
  const tips: { type: 'success' | 'warning' | 'tip'; title: string; desc: string; savings?: number }[] = [];

  const visitedCityIds = Array.from(new Set(routes.flatMap(r => [r.from, r.to]).filter(Boolean))) as string[];
  const pass = JR_PASS_OPTIONS.find(p => p.id === selectedPassId);

  // 1. Check if pass is worth it and present high-level advice
  if (pass) {
    const isWorth = totalTicketCostJPY > pass.priceJPY;
    const diff = Math.abs(totalTicketCostJPY - pass.priceJPY);
    
    if (isWorth) {
      tips.push({
        type: 'success',
        title: lang === 'en' ? 'Optimal Choice Match!' : '最適なパスの選択です！',
        desc: lang === 'en' 
          ? `Your planned rides cost more than the ${pass.name}. You are saving ${convertValue(diff)} with this pass!`
          : `計画中の乗車料金は ${pass.japanese} の価格を上回っています。このパスを利用することで ${convertValue(diff)} お得になります！`,
        savings: diff
      });
    } else {
      tips.push({
        type: 'warning',
        title: lang === 'en' ? 'Individual Tickets Recommended' : '通常きっぷの購入をおすすめします',
        desc: lang === 'en'
          ? `Your total ticket costs do not break even with the ${pass.name}. Consider buying individual tickets or rearranging your schedule to save ${convertValue(diff)}.`
          : `計画中の合計料金は ${pass.japanese} の価格に届きません。パスを購入せず通常きっぷにするか、旅程を調整することで、${convertValue(diff)} 節約できます。`,
        savings: diff
      });
    }
  }

  // 2. Check for regional clustering (Kansai-only or Eastern-only)
  const regions = Array.from(new Set(visitedCityIds.map(id => getCityById(id)?.region).filter(Boolean)));
  const isKansaiOnly = visitedCityIds.every(id => ['kyoto', 'osaka', 'nara', 'kobe'].includes(id));
  const isEasternTohokuOnly = visitedCityIds.every(id => ['tokyo', 'yokohama', 'sendai', 'hakodate'].includes(id));

  if (isKansaiOnly && selectedPassId.startsWith('nat-')) {
    tips.push({
      type: 'tip',
      title: lang === 'en' ? 'Kansai Region Pass Highly Recommended' : '関西地域限定パスが圧倒的にお得です',
      desc: lang === 'en'
        ? 'Since your travel is concentrated entirely in Kyoto, Osaka, Nara and Kobe, buying a National Pass is overkill. The JR Kansai Wide Area Pass (¥12,000) or individual tickets is far more cost-effective.'
        : '旅行先が関西（京都・大阪・奈良・神戸）のみです。全国版パスは過剰です。JR西日本の「関西ワイドエリアパス」をご利用頂くか、通常きっぷの購入が圧倒的にお得です。',
      savings: selectedPassId === 'nat-7' ? (50000 - 12000) : undefined
    });
  }

  if (isEasternTohokuOnly && selectedPassId.startsWith('nat-') && visitedCityIds.length > 1) {
    tips.push({
      type: 'tip',
      title: lang === 'en' ? 'Tohoku Regional Pass Alternative' : 'JR東日本パス（東北エリア）の検討',
      desc: lang === 'en'
        ? 'Your destinations are situated mostly in Eastern Honshu. Settle for the "JR East Pass (Tohoku Area)" at ¥30,000 (valid for 5 days) rather than the nationwide pass to save capital.'
        : '旅行先が東日本・東北エリアに集中しています。全国版パスではなく、5日間有効の「JR東日本エリアパス（30,000円）」を採用することで、旅費を大幅に節約できます。',
      savings: selectedPassId === 'nat-7' ? (50000 - 30000) : undefined
    });
  }

  // 3. Backtracking Check
  if (routes.length >= 3) {
    let backtrackingDetected = false;
    for (let i = 0; i < routes.length - 1; i++) {
      const r1 = routes[i];
      const r2 = routes[i+1];
      if (r1.from === r2.to && r1.to === r2.from) {
        backtrackingDetected = true;
        break;
      }
    }
    if (backtrackingDetected) {
      tips.push({
        type: 'tip',
        title: lang === 'en' ? 'Backtracking Detected' : '来た道を戻る「中戻り」が発生しています',
        desc: lang === 'en'
          ? 'We found round-trips happening back-to-back across the same locations. Consider arranging your destinations sequentially (e.g., Tokyo → Kyoto → Hiroshima → Tokyo) to clear up extra seat hours.'
          : '同じ区間を連続して往復する無駄な経路が検出されました。都市を一方向（例えば：東京 → 京都 → 広島 → 東京）に順次移動するように再編することで、移動時間と座席の負担を軽減できます。'
      });
    }
  }

  // 4. October 2023 Price Hike context
  tips.push({
    type: 'tip',
    title: lang === 'en' ? 'Post-Price Hike Strategy' : '価格改定後の攻略アドバイス',
    desc: lang === 'en'
      ? 'In late 2023, Nationwide JR Passes increased in price by ~65%. Today, to break even on a 7-Day Ordinary Pass (¥50,000), you must do at least a Tokyo ↔ Kyoto round-trip (¥29,400) PLUS additional major Shinkansen journeys.'
      : '2023年後半、全国JRパスの価格は平均約65%値上げされました。現在、7日間普通車パス（50,000円）の元を取るには、東京〜京都往復（29,400円）に加えて、広島や金沢などの他の長距離区間の乗車が必要です。'
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-5 shadow-xs dark:shadow-xl">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-amber-500 fill-amber-500/10 animate-bounce animate-duration-1000" size={20} />
        <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 font-sans">
          {lang === 'en' ? 'Travel Route Optimizer' : '旅行ルート最適化診断'}
        </h3>
        <span className="text-[9px] font-mono font-bold bg-amber-400/15 text-amber-600 dark:bg-amber-400/20 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 px-1.5 py-0.5 rounded-full select-none">
          AI INSIGHT
        </span>
      </div>

      <div className="space-y-3">
        {tips.map((tip, idx) => {
          let icon = <Lightbulb size={18} className="text-amber-505" />;
          let cardBg = 'bg-slate-50 border-slate-150 dark:bg-slate-950/65 dark:border-slate-800';
          let textColor = 'text-slate-600 dark:text-slate-300';
          let titleColor = 'text-slate-800 dark:text-slate-100';

          if (tip.type === 'success') {
            icon = <CheckCircle size={18} className="text-jr-green" />;
            cardBg = 'bg-green-500/5 dark:bg-green-500/10 border-jr-green/30';
            titleColor = 'text-jr-green dark:text-emerald-400';
            textColor = 'text-slate-705 dark:text-slate-300';
          } else if (tip.type === 'warning') {
            icon = <AlertTriangle size={18} className="text-rose-500" />;
            cardBg = 'bg-rose-50/70 dark:bg-rose-950/15 border-rose-200 dark:border-rose-900/30';
            titleColor = 'text-rose-650 dark:text-rose-400';
            textColor = 'text-slate-705 dark:text-slate-300';
          }

          return (
            <div key={`tip-${idx}`} className={`border rounded-2xl p-4 flex gap-3 ${cardBg} transition-all duration-200`}>
              <div className="shrink-0 mt-0.5">{icon}</div>
              <div className="space-y-1.5">
                <h4 className={`text-sm font-bold font-sans ${titleColor}`}>
                  {tip.title}
                </h4>
                <p className={`text-xs leading-relaxed ${textColor}`}>
                  {tip.desc}
                </p>
                {tip.savings && (
                  <div className="text-[10px] font-mono font-bold text-jr-green bg-green-500/10 dark:bg-emerald-950/30 border border-jr-green/20 dark:border-emerald-900/40 rounded px-2 py-0.5 inline-block">
                    {lang === 'en' ? 'POTENTIAL SAVINGS: ' : '節約見込額: '} +{convertValue(tip.savings)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
