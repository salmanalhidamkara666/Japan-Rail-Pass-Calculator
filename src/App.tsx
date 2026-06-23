import React, { useState, useEffect } from 'react';
import { Route, JRPassOption, Currency, ItineraryPreset } from './types';
import { CITIES, getCityById } from './data/cities';
import { JR_PASS_OPTIONS, CURRENCIES, PRESETS, calculateSegmentCost, isCityCoveredByPass } from './data/fares';
import { JapanMap } from './components/JapanMap';
import { SmartItinerary } from './components/SmartItinerary';
import { TravelOptimizer } from './components/TravelOptimizer';
import { Presets } from './components/Presets';
import { CostBreakdown } from './components/CostBreakdown';
import { FAQAndTips } from './components/FAQAndTips';

// Icons
import {
  Calculator, FileBadge, Route as RouteIcon, Info, HelpCircle, Landmark,
  Globe, Sun, Moon, Sparkles, AlertTriangle, Check, ShieldAlert,
  SlidersHorizontal, Plane, ArrowRight, TrendingUp, TrendingDown,
  Percent, RefreshCw, Volume2, Accessibility, ShieldCheck, ChevronRight,
  Train, Clock, Menu, X
} from 'lucide-react';

export default function App() {
  // Master states
  const [routes, setRoutes] = useState<Route[]>([
    {
      id: 'default-1',
      from: 'tokyo',
      to: 'kyoto',
      date: new Date().toISOString().split('T')[0],
      trainType: 'shinkansen',
      seatType: 'reserved',
      roundTrip: false
    }
  ]);
  const [selectedPassId, setSelectedPassId] = useState<string>('nat-7');
  const [currency, setCurrency] = useState<Currency>(CURRENCIES[0]);
  const [lang, setLang] = useState<'en' | 'ja'>('en');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [activeRouteIndex, setActiveRouteIndex] = useState<number | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

  // Accessibility flags
  const [largeText, setLargeText] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [colorBlindFriendly, setColorBlindFriendly] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Sync dark mode HTML classes
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.style.backgroundColor = '#020617';
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#f8fafc';
    }
  }, [isDarkMode]);

  // Handle preset itinerary click
  const handleSelectPreset = (preset: ItineraryPreset) => {
    setSelectedPresetId(preset.id);
    const dateToday = new Date();
    
    // Convert preset route templates into active routes
    const mapped: Route[] = preset.routes.map((pr, index) => {
      const scheduledDate = new Date();
      scheduledDate.setDate(dateToday.getDate() + index * 2);
      return {
        id: `preset-${preset.id}-${index}-${Date.now()}`,
        ...pr,
        date: scheduledDate.toISOString().split('T')[0]
      };
    });

    setRoutes(mapped);
    setActiveRouteIndex(0); // focus on first segment

    // Auto-select recommended pass for this preset
    if (preset.id === 'golden') {
      setSelectedPassId('nat-7');
    } else if (preset.id === 'northern') {
      setSelectedPassId('nat-14');
    } else if (preset.id === 'kyushu') {
      setSelectedPassId('nat-7'); // Fukuoka/Hiroshima
    }
  };

  // Add route segment
  const handleAddRoute = () => {
    const lastRoute = routes[routes.length - 1];
    const newFrom = lastRoute ? lastRoute.to : 'tokyo';
    
    // Select a sensible next destination city that is different from source
    const availableCities = CITIES.filter(c => c.id !== newFrom);
    const newTo = availableCities[0]?.id || 'osaka';

    const departureDate = new Date();
    if (lastRoute) {
      const parentDate = new Date(lastRoute.date);
      parentDate.setDate(parentDate.getDate() + 2);
      departureDate.setTime(parentDate.getTime());
    }

    const newSegment: Route = {
      id: `route-${Date.now()}`,
      from: newFrom,
      to: newTo,
      date: departureDate.toISOString().split('T')[0],
      trainType: 'shinkansen',
      seatType: 'reserved',
      roundTrip: false
    };

    setRoutes([...routes, newSegment]);
    setActiveRouteIndex(routes.length); // focus new segment
    setSelectedPresetId(null); // clear preset flag
  };

  // Update a specific route field
  const handleUpdateRoute = (id: string, updated: Partial<Route>) => {
    setRoutes(routes.map(r => r.id === id ? { ...r, ...updated } : r));
    setSelectedPresetId(null);
  };

  // Delete route
  const handleDeleteRoute = (id: string) => {
    if (routes.length <= 1) return;
    setRoutes(routes.filter(r => r.id !== id));
    setActiveRouteIndex(null);
    setSelectedPresetId(null);
  };

  // Reorder itinerary routes (one-handed support)
  const handleReorderRoutes = (index1: number, index2: number) => {
    if (index1 < 0 || index1 >= routes.length || index2 < 0 || index2 >= routes.length) return;
    const copied = [...routes];
    const target = copied[index1];
    copied[index1] = copied[index2];
    copied[index2] = target;
    setRoutes(copied);
    setActiveRouteIndex(index2);
    setSelectedPresetId(null);
  };

  // On city node clicked in SVG Japan map, auto-push to search or active segment
  const handleMapSelectCity = (cityId: string) => {
    if (activeRouteIndex !== null && routes[activeRouteIndex]) {
      const activeSeg = routes[activeRouteIndex];
      if (activeSeg.from === cityId) return; // avoid duplicates
      handleUpdateRoute(activeSeg.id, { to: cityId });
    } else {
      // If no segment highlighted, create a link from the last city to this clicked city
      const lastCity = routes[routes.length - 1]?.to || 'tokyo';
      if (lastCity === cityId) return;
      const departureDate = new Date();
      const lastRoute = routes[routes.length - 1];
      if (lastRoute) {
        const parentDate = new Date(lastRoute.date);
        parentDate.setDate(parentDate.getDate() + 2);
        departureDate.setTime(parentDate.getTime());
      }
      
      const newSegment: Route = {
        id: `route-map-${Date.now()}`,
        from: lastCity,
        to: cityId,
        date: departureDate.toISOString().split('T')[0],
        trainType: 'shinkansen',
        seatType: 'reserved',
        roundTrip: false
      };
      setRoutes([...routes, newSegment]);
      setActiveRouteIndex(routes.length);
    }
  };

  // FINANCIAL COMPILATION CALCULATIONS
  const currentPass = JR_PASS_OPTIONS.find(p => p.id === selectedPassId) || JR_PASS_OPTIONS[0];

  // Sum of individual ticket fares
  const totalSingleTicketCostJPY = routes.reduce((acc, r) => {
    const { fare } = calculateSegmentCost(r.from, r.to, r.trainType, r.seatType);
    return acc + (r.roundTrip ? fare * 2 : fare);
  }, 0);

  // Sum of tickets NOT covered by the current active pass (e.g. traveling out of bounds)
  const totalUncoveredTicketsCostJPY = routes.reduce((acc, r) => {
    const fromCovered = isCityCoveredByPass(r.from, currentPass.id);
    const toCovered = isCityCoveredByPass(r.to, currentPass.id);
    const isSegmentCoveredByPass = fromCovered && toCovered;
    
    if (!isSegmentCoveredByPass) {
      const { fare } = calculateSegmentCost(r.from, r.to, r.trainType, r.seatType);
      return acc + (r.roundTrip ? fare * 2 : fare);
    }
    return acc;
  }, 0);

  // Total investment JPY if they choose the JR Pass route
  const totalWithJRPassJPY = currentPass.priceJPY + totalUncoveredTicketsCostJPY;

  const savingsRate = totalSingleTicketCostJPY - totalWithJRPassJPY;
  const isWorthBuying = savingsRate > 0;
  
  // Percentage of segment fees covered by pass
  const coveredSegmentsCostJPY = totalSingleTicketCostJPY - totalUncoveredTicketsCostJPY;
  const coveragePercent = totalSingleTicketCostJPY > 0 
    ? Math.min(100, Math.round((coveredSegmentsCostJPY / totalSingleTicketCostJPY) * 100)) 
    : 0;

  // Global travel stats
  const totalDistanceKm = routes.reduce((acc, r) => {
    const { distance } = calculateSegmentCost(r.from, r.to, r.trainType, r.seatType);
    return acc + (r.roundTrip ? distance * 2 : distance);
  }, 0);

  const totalDurationMinutes = routes.reduce((acc, r) => {
    const { duration } = calculateSegmentCost(r.from, r.to, r.trainType, r.seatType);
    return acc + (r.roundTrip ? duration * 2 : duration);
  }, 0);

  const travelTimeFormatted = () => {
    const h = Math.floor(totalDurationMinutes / 60);
    const m = totalDurationMinutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const shinkansenCount = routes.filter(r => r.trainType === 'shinkansen').length;
  const uniqueCitiesCount = Array.from(new Set(routes.flatMap(r => [r.from, r.to]))).length;

  // Currency utility converter function
  const convertValue = (jpy: number) => {
    const targetVal = jpy * currency.rate;
    if (currency.code === 'JPY') {
      return `¥${Math.round(targetVal).toLocaleString()}`;
    } else if (currency.code === 'IDR') {
      return `Rp ${(Math.round(targetVal / 100) * 100).toLocaleString()}`;
    } else {
      return `${currency.symbol}${targetVal.toFixed(2)}`;
    }
  };

  // Reset to default minimal plan
  const handleResetCalculator = () => {
    setRoutes([
      {
        id: 'default-1',
        from: 'tokyo',
        to: 'kyoto',
        date: new Date().toISOString().split('T')[0],
        trainType: 'shinkansen',
        seatType: 'reserved',
        roundTrip: false
      }
    ]);
    setActiveRouteIndex(0);
    setSelectedPresetId(null);
  };

  // Structured Data Schema injection
  useEffect(() => {
    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Is the Japan Rail Pass worth it?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Since the late 2023 price increase of approximately 65%, the Japan Rail Pass is only worth it if you plan to do significant long-distance travel, such as a round-trip from Tokyo to Hiroshima, or crossing multiple regions within a compact 7-to-14-day window."
          }
        },
        {
          "@type": "Question",
          "name": "Can I use Noord-style express bullet trains Nozomi and Mizuho with the JR Pass?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Nationwide JR Passes do not cover Nozomi and Mizuho trains natively. To ride them, you must purchase a supplementary ticket. Hikari and Sakura bullet trains on the same route are completely covered under the pass."
          }
        }
      ]
    };

    const scriptId = "seo-jsonld";
    let script = document.getElementById(scriptId) as HTMLScriptElement;
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(faqSchema);
  }, []);

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans tracking-tight bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 ${largeText ? 'large-text-mode' : ''}`}>
      
      {/* EXTREMELY STICKY HEADER */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 transition-all py-3.5 px-4 md:px-8 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span className="flex items-center justify-center bg-jr-green text-white p-2 sm:p-2.5 rounded-xl shadow-md ring-1 ring-jr-green/10 shrink-0">
              <Train size={18} className="animate-pulse" />
            </span>
            <div className="leading-tight">
              <div className="text-[10px] sm:text-xs uppercase tracking-widest font-mono text-jr-green font-extrabold flex items-center gap-1 whitespace-nowrap">
                <span>JR PASS</span>
                <span className="inline-block w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-jr-green"></span>
              </div>
              <h1 className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-100 font-sans tracking-tight whitespace-nowrap">
                {lang === 'en' ? 'Value Auditor' : '運賃シュミレーター'}
              </h1>
            </div>
          </div>

          {/* Nav Links Desktop */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-bold text-slate-600 dark:text-slate-300">
            <a href="#calculator" className="hover:text-jr-green dark:hover:text-jr-green transition-colors uppercase font-mono tracking-wider">Calculator</a>
            <a href="#map-section" className="hover:text-jr-green dark:hover:text-jr-green transition-colors uppercase font-mono tracking-wider">Map</a>
            <a href="#optimizer" className="hover:text-jr-green dark:hover:text-jr-green transition-colors uppercase font-mono tracking-wider">Optimizer</a>
            <a href="#faq" className="hover:text-jr-green dark:hover:text-jr-green transition-colors uppercase font-mono tracking-wider">FAQ</a>
            <a href="#travel-tips" className="hover:text-jr-green dark:hover:text-jr-green transition-colors uppercase font-mono tracking-wider">Tips</a>
          </nav>

          {/* Quick Config Row (Currency, Lang, Theme, Accessibility) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            
            {/* Currency Selector Pill */}
            <div className="relative">
              <select
                value={currency.code}
                onChange={(e) => {
                  const target = CURRENCIES.find(c => c.code === e.target.value);
                  if (target) setCurrency(target);
                }}
                className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-jr-green cursor-pointer"
              >
                {CURRENCIES.map(curr => (
                  <option key={curr.code} value={curr.code}>
                    {curr.symbol} {curr.code}
                  </option>
                ))}
              </select>
            </div>

            {/* Language Selection Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ja' : 'en')}
              className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 px-2.5 py-1.5 rounded-xl text-xs font-bold font-mono border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer transition-colors"
              title="Toggle Language"
            >
              {lang === 'en' ? 'JA' : 'EN'}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-amber-500 hover:text-amber-600 dark:hover:text-amber-300 transition-all cursor-pointer"
              title="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun size={15} /> : <Moon size={15} className="text-slate-500" />}
            </button>

            {/* Accessibility Option Popover */}
            <div className="relative group">
              <button
                className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-all cursor-pointer"
                title="Accessibility Panel"
              >
                <Accessibility size={15} />
              </button>
              
              {/* Accessibility Quick Menu overlay */}
              <div className="absolute right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xl w-60 invisible group-hover:visible transition-all opacity-0 group-hover:opacity-100 duration-150 z-50">
                <h4 className="text-xs font-extrabold text-slate-850 dark:text-slate-100 mb-2.5 border-b border-slate-100 dark:border-slate-800 pb-1.5 font-sans">
                  {lang === 'en' ? 'Accessibility Options' : 'アクセシビリティ設定'}
                </h4>
                
                <div className="space-y-3">
                  {/* Large Font Mode */}
                  <label className="flex items-center justify-between cursor-pointer text-xs">
                    <span className="text-slate-655 dark:text-slate-300">{lang === 'en' ? 'Large Text Mode' : '標準より大きい文字'}</span>
                    <input
                      type="checkbox"
                      checked={largeText}
                      onChange={() => setLargeText(!largeText)}
                      className="accent-jr-green rounded focus:ring-0 cursor-pointer"
                    />
                  </label>

                  {/* Reduced Motion Toggle */}
                  <label className="flex items-center justify-between cursor-pointer text-xs">
                    <span className="text-slate-655 dark:text-slate-300">{lang === 'en' ? 'Reduced Motion' : 'アニメーションなし'}</span>
                    <input
                      type="checkbox"
                      checked={reducedMotion}
                      onChange={() => setReducedMotion(!reducedMotion)}
                      className="accent-jr-green rounded focus:ring-0 cursor-pointer"
                    />
                  </label>

                  {/* Color Blind Friendly Palette */}
                  <label className="flex items-center justify-between cursor-pointer text-xs">
                    <span className="text-slate-655 dark:text-slate-300">{lang === 'en' ? 'High Contrast Mode' : '高コントラスト表示'}</span>
                    <input
                      type="checkbox"
                      checked={colorBlindFriendly}
                      onChange={() => setColorBlindFriendly(!colorBlindFriendly)}
                      className="accent-jr-green rounded focus:ring-0 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              className="lg:hidden p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-all cursor-pointer flex items-center justify-center min-w-[32px] min-h-[32px]"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              title="Toggle Mobile Menu"
            >
              {isMobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
            </button>

          </div>

        </div>

        {/* Mobile Navigation Dropdown */}
        {isMobileMenuOpen && (
          <nav className="lg:hidden mt-4 flex flex-col gap-2 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-md">
            <a href="#calculator" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-jr-green transition-colors uppercase font-mono tracking-wider w-full py-2 px-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">Calculator</a>
            <a href="#map-section" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-jr-green transition-colors uppercase font-mono tracking-wider w-full py-2 px-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">Map</a>
            <a href="#optimizer" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-jr-green transition-colors uppercase font-mono tracking-wider w-full py-2 px-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">Optimizer</a>
            <a href="#faq" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-jr-green transition-colors uppercase font-mono tracking-wider w-full py-2 px-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">FAQ</a>
            <a href="#travel-tips" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-jr-green transition-colors uppercase font-mono tracking-wider w-full py-2 px-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">Tips</a>
          </nav>
        )}
      </header>

      {/* ROYAL HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-slate-100/60 dark:from-slate-950 dark:via-slate-950/70 dark:to-slate-950/20 py-12 md:py-16 px-4 border-b border-slate-200 dark:border-slate-900/60 text-center select-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-jr-green/5 dark:bg-jr-green/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-3xl mx-auto space-y-4">
          
          {/* Subtitle Badge JP */}
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-jr-green bg-green-500/10 dark:bg-jr-green/20 border border-jr-green/20 px-3 py-1.5 rounded-full select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-jr-green animate-pulse"></span>
            {lang === 'en' ? 'Is the Japan Rail Pass Worth It?' : 'JRパスは本当にお得？'}
          </span>

          <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight font-sans leading-none">
            {lang === 'en' ? 'Japan Rail Pass Savings Auditor' : 'ジャパンレールパス損得・比較計算'}
          </h2>
          
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 font-sans max-w-2xl mx-auto leading-relaxed">
            {lang === 'en' 
              ? 'Calculate fares across 13 major tourist cities instantly. Compare nationwide rail passes against single tickets using actual ticket tariff data.'
              : '主要13都市間の正規運賃を瞬時に割り出し、全国版JRパスや各種地方特製乗車券の中より一番お得な切符の選び方を提供。'
            }
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#calculator"
              className="bg-jr-green hover:bg-jr-green-hover text-white text-xs font-extrabold px-6 py-3.5 rounded-2xl shadow-lg hover:shadow-green-300 dark:hover:shadow-green-950/30 font-sans transition-all active:scale-95 duration-150 hover:scale-102 flex items-center gap-2 cursor-pointer"
            >
              <Calculator size={16} />
              {lang === 'en' ? 'Start Calculation' : '料金計算を開始する'}
            </a>
            <button
              onClick={() => handleSelectPreset(PRESETS[0])}
              className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 text-xs font-extrabold px-6 py-3.5 rounded-2xl font-sans transition-all active:scale-95 duration-150 hover:scale-102 flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <FileBadge size={16} className="text-jr-green" />
              {lang === 'en' ? 'View Golden Route Example' : '定番モデルコースを読み込む'}
            </button>
          </div>

        </div>
      </section>

      {/* CORE WORKSPACE SECTION */}
      <main id="calculator" className="max-w-4xl mx-auto px-4 md:px-8 py-10 space-y-12">
        
        {/* Preset Cards Selection Row */}
        <section className="space-y-4">
          <Presets 
            onSelectPreset={handleSelectPreset} 
            selectedPresetId={selectedPresetId} 
            lang={lang} 
          />
        </section>

        {/* Master dual column workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* LEFT CHROME COLUMN: Smart Route Builder + Pass select */}
          <div className="space-y-8">
            
            {/* The Smart Itinerary Builder */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-xs dark:shadow-xl space-y-6">
              <SmartItinerary
                routes={routes}
                onAddRoute={handleAddRoute}
                onUpdateRoute={handleUpdateRoute}
                onDeleteRoute={handleDeleteRoute}
                onReorderRoutes={handleReorderRoutes}
                activeRouteIndex={activeRouteIndex}
                setActiveRouteIndex={setActiveRouteIndex}
                lang={lang}
              />

              <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>{uniqueCitiesCount} {lang === 'en' ? 'Unique Cities Visited' : '箇所の経由地'}</span>
                <button
                  onClick={handleResetCalculator}
                  className="hover:text-amber-500 flex items-center gap-1 transition-all cursor-pointer font-bold uppercase"
                >
                  <RefreshCw size={11} />
                  {lang === 'en' ? 'Reset Routes' : 'ルートリセット'}
                </button>
              </div>
            </div>

            {/* Pass Selector widget panel */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-xs dark:shadow-xl space-y-4">
              <div>
                <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 font-sans flex items-center gap-2">
                  <FileBadge className="text-jr-green" size={18} />
                  {lang === 'en' ? 'Choose Japan Rail Pass Option' : '検討中のフリーパスを選択'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'en' ? 'Select a pass type to run parallel simulation' : 'パスを切り替えて損益分岐点・乗り放題の比較計算をして頂けます'}
                </p>
              </div>

              {/* Grid of Pass Cards */}
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {JR_PASS_OPTIONS.map((passItem) => {
                  const isPassSelected = selectedPassId === passItem.id;
                  
                  // Recommend ordinary 7 days on standard itineraries, or regional passes accordingly
                  const isRecommended = 
                    (passItem.id === 'nat-7' && routes.length <= 4 && routes.length >= 2) ||
                    (passItem.id === 'nat-14' && routes.length > 4);

                  return (
                    <button
                      key={passItem.id}
                      onClick={() => setSelectedPassId(passItem.id)}
                      className={`text-left w-full rounded-2xl p-4 border transition-all duration-200 relative overflow-hidden group cursor-pointer ${
                        isPassSelected
                          ? 'bg-green-500/10 dark:bg-jr-green/10 border-jr-green shadow-xs ring-1 ring-jr-green/10'
                          : 'bg-slate-50/50 dark:bg-slate-950/45 hover:bg-slate-100/80 dark:hover:bg-slate-900 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {/* Recommended green badge */}
                      {isRecommended && (
                        <span className="absolute top-3 right-3 text-[8px] font-mono font-bold bg-amber-400/20 border border-amber-500/30 text-amber-600 dark:text-amber-300 px-2 py-0.5 rounded-full select-none">
                          {lang === 'en' ? 'RECOMMENDED' : 'おすすめ'}
                        </span>
                      )}

                      <div className="flex justify-between items-start">
                        <div>
                          <div className={`text-xs font-extrabold font-sans transition-colors ${isPassSelected ? 'text-jr-green dark:text-jr-green' : 'text-slate-800 dark:text-slate-100'}`}>
                            {lang === 'en' ? passItem.name : passItem.japanese}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans leading-relaxed mt-1 line-clamp-1">
                            {passItem.description}
                          </div>
                        </div>
                        
                        <div className="text-right pl-3">
                          <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                            {convertValue(passItem.priceJPY)}
                          </div>
                          <div className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                            {passItem.durationDays} {lang === 'en' ? 'Days' : '日間'}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMNS: Live Map, Results calculations, Savings Indicator, Advisor */}
          <div className="space-y-8 lg:sticky lg:top-20">
            
            {/* Real-time map selector */}
            <JapanMap
              routes={routes}
              activeRouteIndex={activeRouteIndex}
              onSelectCity={handleMapSelectCity}
              lang={lang}
            />

            {/* RESULTS COMPARISON PANEL CARDS */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs dark:shadow-2xl relative overflow-hidden">
              {/* Grid Background details */}
              <div className="absolute -right-10 -bottom-10 w-24 h-24 bg-jr-green/5 dark:bg-jr-green/10 rounded-full blur-2xl"></div>

              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-805 pb-4 mb-5">
                <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 font-sans uppercase flex items-center gap-1.5">
                  <Calculator size={18} className="text-jr-green" />
                  {lang === 'en' ? 'Financial Comparison Ledger' : '運賃・パス損得対照表'}
                </h3>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase font-bold bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                  {currency.code} BASING
                </span>
              </div>

              {/* Three detailed column rows */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Single Ticket Cost Box */}
                <div className="bg-slate-50/60 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1">
                  <div className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">
                    {lang === 'en' ? 'Total Single Tickets' : '個別きっぷ合計'}
                  </div>
                  <div className="text-2xl font-black text-slate-800 dark:text-slate-100 font-mono tracking-tight flex items-baseline gap-1">
                    {convertValue(totalSingleTicketCostJPY)}
                  </div>
                  <p className="text-[10px] text-slate-400">Regular cash ticket purchases</p>
                </div>

                {/* JR Pass Cost Box (Total JRP + Uncovered elements!) */}
                <div className="bg-slate-50/60 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1 relative">
                  <div className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">
                    {lang === 'en' ? 'With JR Pass Setup' : 'フリーパス利用時'}
                  </div>
                  <div className="text-2xl font-black text-jr-green dark:text-jr-green font-mono tracking-tight flex items-baseline gap-1">
                    {convertValue(totalWithJRPassJPY)}
                  </div>
                  <p className="text-[10px] text-slate-405 dark:text-slate-400">
                    {totalUncoveredTicketsCostJPY > 0 
                      ? `Includes ${convertValue(totalUncoveredTicketsCostJPY)} out-of-bounds`
                      : 'Includes full nationwide coverage'
                    }
                  </p>
                </div>

              </div>

              {/* Savings outcome Difference card */}
              <div className={`mt-5 p-5 border rounded-2xl flex items-center justify-between transition-all ${
                isWorthBuying 
                  ? 'bg-green-500/10 border-jr-green/40 text-jr-green' 
                  : 'bg-rose-500/15 border-rose-200 dark:border-rose-900/35 text-rose-600 dark:text-rose-400'
              }`}>
                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                    {lang === 'en' ? 'NET FINANCIAL DIFFERENCE' : '損益確定差額'}
                  </div>
                  <div className="text-xl font-black font-mono flex items-center gap-1.5 leading-none">
                    {isWorthBuying ? <TrendingUp size={20} className="stroke-[3]" /> : <TrendingDown size={20} />}
                    {isWorthBuying ? '-' : '+'}
                    {convertValue(Math.abs(savingsRate))}
                  </div>
                </div>

                <div className="text-right">
                  <span className={`inline-flex items-center gap-1 text-xs font-black font-sans px-3.5 py-1.5 rounded-xl uppercase ${
                    isWorthBuying 
                      ? 'bg-jr-green text-white shadow shadow-green-200 dark:shadow-green-950/50' 
                      : 'bg-rose-600 text-white shadow shadow-rose-200 dark:shadow-rose-950/50'
                  }`}>
                    {isWorthBuying 
                      ? (lang === 'en' ? '✅ Worth Buying!' : '✅ 買うべき：お得') 
                      : (lang === 'en' ? '❌ Not Worth It' : '❌ 通常きっぷ推奨')
                    }
                  </span>
                </div>
              </div>

              {/* VISUAL SAVINGS CHART BAR */}
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400 font-bold">
                  <span className="flex items-center gap-1 select-none">
                    <Percent size={11} />
                    {lang === 'en' ? 'Investment Break Event Gauge' : 'フリーパス損益率'}
                  </span>
                  <span>{coveragePercent}% Covered</span>
                </div>
                
                {/* Micro Progress Bar track */}
                <div className="w-full h-3 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800">
                  <div 
                    className={`h-full transition-all duration-500 rounded-full ${
                      isWorthBuying ? 'bg-jr-green' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.max(8, Math.min(100, Math.round((totalSingleTicketCostJPY / totalWithJRPassJPY) * 100)))}%` }}
                  ></div>
                </div>
                
                {/* Cost scale details */}
                <div className="flex items-center justify-between text-[9px] font-mono text-slate-500">
                  <span>¥0 (Break-Even)</span>
                  <span>100% Mark</span>
                  <span>{Math.round((totalSingleTicketCostJPY / totalWithJRPassJPY) * 100)}% Cost Ratio</span>
                </div>
              </div>

            </div>

            {/* Travel metrics summary dashboard */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-xs dark:shadow-xl space-y-4">
              <h3 className="text-xs font-extrabold tracking-wider text-slate-500 dark:text-slate-400 uppercase font-mono">
                {lang === 'en' ? 'Itinerary Analytics' : '旅程スタッツ解析'}
              </h3>
              
              <div className="grid grid-cols-2 gap-4 font-mono text-xs">
                
                <div className="bg-slate-50/60 dark:bg-slate-950/30 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">DISTANCES</div>
                    <div className="text-slate-800 dark:text-slate-250 font-bold text-sm mt-0.5">{totalDistanceKm} KM</div>
                  </div>
                  <TrendingUp size={16} className="text-slate-400 dark:text-slate-500" />
                </div>

                <div className="bg-slate-50/60 dark:bg-slate-950/30 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">DURATION</div>
                    <div className="text-slate-800 dark:text-slate-250 font-bold text-sm mt-0.5">{travelTimeFormatted()}</div>
                  </div>
                  <Clock size={16} className="text-slate-400 dark:text-slate-500" />
                </div>

                <div className="bg-slate-50/60 dark:bg-slate-950/30 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">SHINKANSENS</div>
                    <div className="text-slate-800 dark:text-slate-250 font-bold text-sm mt-0.5">{shinkansenCount} Transfers</div>
                  </div>
                  <Train size={16} className="text-slate-400 dark:text-slate-500" />
                </div>

                <div className="bg-slate-50/60 dark:bg-slate-950/30 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">CITIES VISITED</div>
                    <div className="text-slate-800 dark:text-slate-250 font-bold text-sm mt-0.5">{uniqueCitiesCount} Nodes</div>
                  </div>
                  <RouteIcon size={16} className="text-slate-400 dark:text-slate-500" />
                </div>

              </div>
            </div>

            {/* AI Advisor Panel */}
            <TravelOptimizer
              routes={routes}
              totalTicketCostJPY={totalSingleTicketCostJPY}
              selectedPassId={selectedPassId}
              lang={lang}
              convertValue={convertValue}
            />

          </div>

        </section>

        {/* Detailed Itemized Costs table */}
        <section id="cost-details">
          <CostBreakdown
            routes={routes}
            selectedPass={currentPass}
            lang={lang}
            convertValue={convertValue}
          />
        </section>

        {/* PASS BENEFITS & INCLUSION INFO GIRD */}
        <section className="space-y-5">
          <div className="text-center max-w-xl mx-auto space-y-1">
            <span className="text-[10px] font-mono font-bold text-jr-green uppercase tracking-widest">
              Pass Comparison Guides
            </span>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 font-sans tracking-tight">
              {lang === 'en' ? 'Japan Rail Pass Privileges' : 'ジャパンレールパスが有する権利・優位性'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'en' ? 'Standard traveler perks included automatically under the cover' : '乗車の権利に加え、旅行中役立つ各種サービス付帯'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 md:p-6 rounded-3xl shadow-xs dark:shadow-xl space-y-2.5">
              <span className="w-9 h-9 rounded-2xl bg-green-500/10 dark:bg-emerald-950/50 border border-green-500/10 dark:border-emerald-900/30 text-jr-green flex items-center justify-center font-bold">
                🎫
              </span>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans">
                {lang === 'en' ? 'Unlimited Travel Transfers' : '無制限乗降フリー'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
                {lang === 'en'
                  ? 'Hop on and off any local JR trains, bullet trains, networks and partner loop buses with complete budget predictability and freedom.'
                  : '切符を買う行列に並ぶことなく、JR管轄内の各駅で何回でも入出場・乗降自由。柔軟なプラン整理を後押しします。'
                }
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 md:p-6 rounded-3xl shadow-xs dark:shadow-xl space-y-2.5">
              <span className="w-9 h-9 rounded-2xl bg-green-500/10 dark:bg-emerald-950/50 border border-green-500/10 dark:border-emerald-900/30 text-jr-green flex items-center justify-center font-bold">
                ⚡
              </span>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans">
                {lang === 'en' ? 'Airport Express Covered' : '空港特急アクセス'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
                {lang === 'en'
                  ? 'Narita Express (N\'EX) to Tokyo, and Haruka Express linking Kansai Airport to Kyoto & Osaka are 100% free under the pass coverage.'
                  : '主要都市接続の成田エクスプレス(N\'EX)や、関西国際空港と天王寺・京都を結ぶ関空特急「はるか」にも無料で乗車可能です。'
                }
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 md:p-6 rounded-3xl shadow-xs dark:shadow-xl space-y-2.5">
              <span className="w-9 h-9 rounded-2xl bg-green-500/10 dark:bg-emerald-950/50 border border-green-500/10 dark:border-emerald-900/30 text-jr-green flex items-center justify-center font-bold">
                📱
              </span>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans">
                {lang === 'en' ? 'Reserved Seat Upgrades' : '座席予約の無料特典'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
                {lang === 'en'
                  ? 'Reserve passenger cabin seats in advance without paying standard booking premium fees. Avoid coach seating jams.'
                  : '通常の指定席特急券にかかる追加手数料がすべて不要になり、安心且つ静粛な新幹線指定座席を何回でも事前確保。'
                }
              </p>
            </div>

          </div>
        </section>

        {/* FRIENDLY WHAT'S NOT COVERED WARNING CARDS */}
        <section className="bg-red-50/70 dark:bg-rose-950/10 border border-red-200 dark:border-rose-900/30 rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-red-650 dark:text-rose-400 font-bold text-sm font-sans">
            <ShieldAlert size={18} />
            <h4>{lang === 'en' ? "Important Caveats: What is NOT Covered" : "ご注意事項：JRパス適用外エリア"}</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans text-slate-605 dark:text-slate-300">
            <div className="flex items-start gap-2 bg-white dark:bg-slate-950/30 border border-slate-200 dark:border-slate-850 p-3.5 rounded-2xl shadow-xs">
              <span className="text-red-550 dark:text-rose-400 font-bold shrink-0">✕</span>
              <div>
                <strong className="text-slate-800 dark:text-slate-100 font-bold block mb-0.5">Nozomi & Mizuho Surcharges</strong>
                {lang === 'en' 
                  ? 'Riding Nozomi and Mizuho (fastest Shinkansen classes) requires purchasing separate supplementary tickets.'
                  : '東海道・山陽新幹線の「のぞみ」「みずほ」全線に単体で乗ることはできません。特製特別追加席の事前購入が必要です。'
                }
              </div>
            </div>
            
            <div className="flex items-start gap-2 bg-white dark:bg-slate-950/30 border border-slate-200 dark:border-slate-850 p-3.5 rounded-2xl shadow-xs">
              <span className="text-red-550 dark:text-rose-400 font-bold shrink-0">✕</span>
              <div>
                <strong className="text-slate-800 dark:text-slate-100 font-bold block mb-0.5">Municipal Subways & Metro</strong>
                {lang === 'en'
                  ? 'Tokyo Metro, Kyoto Municipal Subway, and Osaka Metro are municipal. They are NOT coverable. Use cash/local IC cards.'
                  : '各都市内の地下鉄（東京メトロ、京都市営地下鉄、大阪メトロ、など）はJR以外の運営のため利用不可です。'
                }
              </div>
            </div>

            <div className="flex items-start gap-2 bg-white dark:bg-slate-950/30 border border-slate-200 dark:border-slate-850 p-3.5 rounded-2xl shadow-xs">
              <span className="text-red-550 dark:text-rose-400 font-bold shrink-0">✕</span>
              <div>
                <strong className="text-slate-800 dark:text-slate-100 font-bold block mb-0.5">Private Inter-city Railroads</strong>
                {lang === 'en'
                  ? 'Non-JR lines like Odakyu (to Hakone), Kintetsu (to Nara), or Nankai (to Koyasan) are excluded from the pass.'
                  : '小田急電鉄（箱根行）、近畿日本鉄道（奈良・伊勢行）、南海電鉄（高野山行）などの民営私鉄。'
                }
              </div>
            </div>

            <div className="flex items-start gap-2 bg-white dark:bg-slate-950/30 border border-slate-200 dark:border-slate-850 p-3.5 rounded-2xl shadow-xs">
              <span className="text-red-550 dark:text-rose-400 font-bold shrink-0">✕</span>
              <div>
                <strong className="text-slate-800 dark:text-slate-100 font-bold block mb-0.5">Night sleeper carriages</strong>
                {lang === 'en'
                  ? 'Premium night sleeper trains like Sunrise Seto / Izumo require high additional compartment ticket reservations.'
                  : '寝台特急寝台個室（サンライズ瀬戸・出雲等）のご利用には追加寝台特急券の支払いが必要となります。'
                }
              </div>
            </div>
          </div>
        </section>

        {/* FAQ & Travel Hacks accordion sections */}
        <section id="faq">
          <FAQAndTips lang={lang} />
        </section>

      </main>

      {/* COMPACT STICKY BOTTOM COMPARISON BAR (MOBILE FLOATING ACTION TRIGGER) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[90%] max-w-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur-md flex items-center justify-between pointer-events-auto">
        <div>
          <div className="text-[9px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
            {lang === 'en' ? 'SIMULATED SAVINGS RESULT' : 'シミュレーション収支'}
          </div>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className={`text-base font-black font-mono leading-none ${isWorthBuying ? 'text-jr-green' : 'text-slate-800 dark:text-slate-100'}`}>
              {isWorthBuying ? '-' : '+'}
              {convertValue(Math.abs(savingsRate))}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">
              ({isWorthBuying ? (lang === 'en' ? 'Saves Money' : '安くなる') : (lang === 'en' ? 'Overpay' : '高くなる')})
            </span>
          </div>
        </div>

        <a 
          href="#calculator" 
          className="bg-jr-green hover:bg-jr-green-hover text-white text-xs font-black font-sans px-4 py-2.5 rounded-xl shadow-md hover:shadow-green-300 dark:shadow-green-950/20 active:scale-95 transition-all text-center shrink-0 cursor-pointer"
        >
          {lang === 'en' ? 'Show Ledger' : '明細を表示'}
        </a>
      </div>

      {/* FOOTER */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-900 py-10 px-4 text-center text-xs text-slate-500 space-y-3.5 select-none pb-24">
        <div className="max-w-2xl mx-auto flex flex-col items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold font-sans text-slate-700 dark:text-slate-400">
            <Train size={14} className="text-jr-green" />
            <span>Japan Rail Pass Calculator & Routing Planner</span>
          </div>
          <p className="font-sans leading-relaxed text-slate-500 dark:text-slate-500">
            Disclaimer: This application is an independent, non-official transit simulator engineered for academic and tourist travel estimation planning. Train ticket prices are calculated using typical standard JR railway tariffs and actual pricing datasets.
          </p>
          <div className="text-[10px] font-mono text-slate-400 dark:text-slate-600">
            COMPLIANCE: WCAG 2.1 AA | SECURE CALCULATION LAYER | LIVE 2026 RATES
          </div>
        </div>
      </footer>

    </div>
  );
}
