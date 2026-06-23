import React, { useState, useRef, useEffect } from 'react';
import { Route, City, TrainType, SeatType } from '../types';
import { CITIES, searchCities, getCityById } from '../data/cities';
import { 
  ArrowUpDown, Plus, Trash2, Calendar, Train, 
  MapPin, Check, Search, X, Layers, Info, Layers3
} from 'lucide-react';

interface SmartItineraryProps {
  routes: Route[];
  onAddRoute: () => void;
  onUpdateRoute: (id: string, updated: Partial<Route>) => void;
  onDeleteRoute: (id: string) => void;
  onReorderRoutes: (index1: number, index2: number) => void;
  activeRouteIndex: number | null;
  setActiveRouteIndex: (idx: number | null) => void;
  lang: 'en' | 'ja';
}

export const SmartItinerary: React.FC<SmartItineraryProps> = ({
  routes,
  onAddRoute,
  onUpdateRoute,
  onDeleteRoute,
  onReorderRoutes,
  activeRouteIndex,
  setActiveRouteIndex,
  lang
}) => {
  const [activeSearchField, setActiveSearchField] = useState<{ id: string; field: 'from' | 'to' } | null>(null);
  const [searchVal, setSearchVal] = useState('');
  const [searchResults, setSearchResults] = useState<City[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeSearchField && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [activeSearchField]);

  const handleSearchChange = (val: string) => {
    setSearchVal(val);
    if (val.trim()) {
      setSearchResults(searchCities(val));
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectCity = (cityId: string) => {
    if (!activeSearchField) return;
    const { id, field } = activeSearchField;
    onUpdateRoute(id, { [field]: cityId });
    
    // Auto-predict next field chain or link
    const currentRoute = routes.find(r => r.id === id);
    if (currentRoute && field === 'from' && !currentRoute.to) {
      // Suggest destination searching next
      setTimeout(() => {
        setActiveSearchField({ id, field: 'to' });
        setSearchVal('');
        setSearchResults([]);
      }, 100);
    } else {
      // Close search overlay
      setActiveSearchField(null);
      setSearchVal('');
      setSearchResults([]);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 font-sans flex items-center gap-2">
            <Layers3 className="text-jr-green shrink-0" size={22} />
            {lang === 'en' ? 'Smart Itinerary Builder' : 'スマート乗車券ビルダー'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {lang === 'en' ? 'Build your customized list of train transfers' : '乗車経路を追加・変更して料金を試算します'}
          </p>
        </div>
        <button
          onClick={onAddRoute}
          id="btn-add-route"
          className="flex items-center gap-1.5 bg-jr-green hover:bg-jr-green-hover text-white text-xs font-bold font-sans py-2.5 px-4 rounded-xl shadow-md hover:shadow-green-300 dark:hover:shadow-green-950/20 hover:scale-102 transition-all active:scale-95 duration-150 cursor-pointer"
        >
          <Plus size={16} />
          {lang === 'en' ? 'Add Trip' : '路線追加'}
        </button>
      </div>

      <div className="space-y-3.5">
        {routes.map((route, idx) => {
          const departing = getCityById(route.from);
          const arriving = getCityById(route.to);
          const isActive = activeRouteIndex === idx;

          return (
            <div
              key={route.id}
              onClick={() => setActiveRouteIndex(isActive ? null : idx)}
              className={`relative border rounded-2xl p-4 transition-all duration-300 ${
                isActive
                  ? 'bg-slate-50 border-jr-green shadow-xs dark:bg-slate-900 dark:border-jr-green/80 dark:shadow-[0_0_15px_rgba(0,153,68,0.15)] ring-1 ring-jr-green/10'
                  : 'bg-white hover:bg-slate-50/60 dark:bg-slate-950/45 dark:hover:bg-slate-900/80 border-slate-200 dark:border-slate-800 shadow-xs'
              }`}
            >
              {/* Top Row: Station Indicators & Remove */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {/* Sequence Number Indicator */}
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-150 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-xs font-bold border border-slate-250 dark:border-slate-705">
                    {idx + 1}
                  </span>

                  {/* Station Segment selector pills */}
                  <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                    {/* Departure Node */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSearchField({ id: route.id, field: 'from' });
                        setSearchVal('');
                        setSearchResults([]);
                      }}
                      className="bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-left transition-all max-w-[130px] sm:max-w-[180px] min-w-[90px] cursor-pointer"
                    >
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">FROM</div>
                      <div className={`text-xs font-bold truncate ${departing ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400 italic'}`}>
                        {departing ? (lang === 'en' ? departing.name : departing.japanese) : (lang === 'en' ? 'Select Departure' : '出発地を選択')}
                      </div>
                    </button>

                    <ArrowUpDown size={14} className="text-slate-400 dark:text-slate-600 shrink-0 transform rotate-90 sm:rotate-0" />

                    {/* Destination Node */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSearchField({ id: route.id, field: 'to' });
                        setSearchVal('');
                        setSearchResults([]);
                      }}
                      className="bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-left transition-all max-w-[130px] sm:max-w-[180px] min-w-[90px] cursor-pointer"
                    >
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">TO</div>
                      <div className={`text-xs font-bold truncate ${arriving ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400 italic'}`}>
                        {arriving ? (lang === 'en' ? arriving.name : arriving.japanese) : (lang === 'en' ? 'Select Arrival' : '到着地を選択')}
                      </div>
                    </button>
                  </div>
                </div>

                {/* Micro Actions: Date, Reordering, Delete */}
                <div className="flex items-center gap-2 ml-auto sm:ml-0" onClick={(e) => e.stopPropagation()}>
                  {/* Reordering indicators */}
                  <div className="flex flex-col sm:flex-row items-center gap-1">
                    <button
                      disabled={idx === 0}
                      onClick={() => onReorderRoutes(idx, idx - 1)}
                      className="p-1 px-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-550 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 disabled:opacity-20 border border-slate-200 dark:border-slate-800 transition-all cursor-pointer"
                      title="Move Up"
                    >
                      ▲
                    </button>
                    <button
                      disabled={idx === routes.length - 1}
                      onClick={() => onReorderRoutes(idx, idx + 1)}
                      className="p-1 px-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-550 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 disabled:opacity-20 border border-slate-200 dark:border-slate-800 transition-all cursor-pointer"
                      title="Move Down"
                    >
                      ▼
                    </button>
                  </div>

                  {/* Trash */}
                  {routes.length > 1 && (
                    <button
                      onClick={() => onDeleteRoute(route.id)}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/35 dark:hover:bg-red-950/60 text-red-650 dark:text-red-450 hover:text-red-700 dark:hover:text-red-350 border border-red-200 dark:border-red-900/30 transition-all cursor-pointer"
                      title="Delete Trip"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>

              {/* Collapsible details drawer when active */}
              {isActive && (
                <div 
                  className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Calender Input */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono font-bold flex items-center gap-1">
                      <Calendar size={12} className="text-jr-green" />
                      {lang === 'en' ? 'Travel Date' : '旅行日程'}
                    </label>
                    <input
                      type="date"
                      value={route.date}
                      min={todayStr}
                      onChange={(e) => onUpdateRoute(route.id, { date: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-jr-green rounded-xl px-3 py-1.5 text-slate-800 dark:text-slate-100 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-jr-green/20 font-mono"
                    />
                  </div>

                  {/* Train Type options selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono font-bold flex items-center gap-1">
                      <Train size={12} className="text-jr-green" />
                      {lang === 'en' ? 'Train Class' : '列車タイプ'}
                    </label>
                    <select
                      value={route.trainType}
                      onChange={(e) => onUpdateRoute(route.id, { trainType: e.target.value as TrainType })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-jr-green rounded-xl px-3 py-1.5 text-slate-850 dark:text-slate-100 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-jr-green/20"
                    >
                      <option value="shinkansen">🚄 Shinkansen (Bullet)</option>
                      <option value="express">🎒 Limited Express</option>
                      <option value="local">🚃 Local / Rapid</option>
                    </select>
                  </div>

                  {/* Seat category option selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono font-bold flex items-center gap-1">
                      <Layers size={12} className="text-jr-green" />
                      {lang === 'en' ? 'Car Class' : '座席区分'}
                    </label>
                    <select
                      value={route.seatType}
                      onChange={(e) => onUpdateRoute(route.id, { seatType: e.target.value as SeatType })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-jr-green rounded-xl px-3 py-1.5 text-slate-850 dark:text-slate-100 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-jr-green/20"
                    >
                      <option value="unreserved">🛋️ Ordinary Unreserved</option>
                      <option value="reserved">🎫 Ordinary Reserved</option>
                      <option value="green">🍀 Green Car (Premium)</option>
                    </select>
                  </div>

                  {/* Round trip toggle button */}
                  <div className="space-y-1 flex flex-col justify-end">
                    <label className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono font-bold block mb-1">
                      {lang === 'en' ? 'Journey Mode' : '運行モード'}
                    </label>
                    <button
                      type="button"
                      onClick={() => onUpdateRoute(route.id, { roundTrip: !route.roundTrip })}
                      className={`w-full text-xs font-bold font-sans py-2 px-3 rounded-xl border transition-all text-center cursor-pointer ${
                        route.roundTrip
                          ? 'bg-green-500/10 text-jr-green border-jr-green'
                          : 'bg-slate-50 dark:bg-slate-950 text-slate-550 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-800 dark:hover:text-slate-350 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {route.roundTrip 
                        ? (lang === 'en' ? '⇄ Round Trip (x2 Fare)' : '⇄ 往復乗車')
                        : (lang === 'en' ? '→ One Way Single' : '→ 片道乗車')
                      }
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* PORTAL OVERLAY SEARCH PANEL FOR CITIES */}
      {activeSearchField && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-xl flex flex-col max-h-[85vh]">
            {/* Header of search */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-805/80 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <MapPin size={16} className="text-jr-green" />
                  {activeSearchField.field === 'from' 
                    ? (lang === 'en' ? 'Set Departure City' : '出発地の検索設定')
                    : (lang === 'en' ? 'Set Destination City' : '到着地の検索設定')
                  }
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">日本語 / English / Romaji / Typos supported</p>
              </div>
              <button 
                onClick={() => setActiveSearchField(null)}
                className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-100 transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Input search */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-805">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={17} />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={lang === 'en' ? 'Search city (e.g. Tokyo, Kyoto, Osaka, 東京)...' : '駅名や都市名を入力（東京・大阪など）...'}
                  value={searchVal}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-jr-green rounded-xl pl-10 pr-4 py-2.5 text-slate-800 dark:text-slate-100 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-jr-green/20"
                />
              </div>
            </div>

            {/* Suggestions list scrollable */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-white dark:bg-slate-900 min-h-[250px] max-h-[400px]">
              {searchVal.trim() === '' ? (
                // Popular Default list
                <div>
                  <div className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 py-1.5">
                    {lang === 'en' ? 'POPULAR SHINKANSEN TERMINALS' : '人気の新幹線ターミナル'}
                  </div>
                  {CITIES.map(city => (
                    <button
                      key={city.id}
                      onClick={() => handleSelectCity(city.id)}
                      className="w-full flex items-center justify-between text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer group animate-fade-in-down"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-jr-green transition-colors">
                          {city.name}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{city.description}</div>
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-550 dark:text-slate-500 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 group-hover:border-jr-green/30 group-hover:text-jr-green transition-colors">
                        {city.japanese}
                      </span>
                    </button>
                  ))}
                </div>
              ) : searchResults.length > 0 ? (
                // Filtered search output
                searchResults.map(city => (
                  <button
                    key={city.id}
                    onClick={() => handleSelectCity(city.id)}
                    className="w-full flex items-center justify-between text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer group animate-fade-in-down"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-jr-green transition-colors">
                        {city.name}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">{city.romaji} • {city.region}</div>
                    </div>
                    <span className="text-xs font-mono font-bold text-jr-green bg-green-500/10 dark:bg-jr-green/20 px-2 py-0.5 rounded border border-jr-green/20 group-hover:border-jr-green/50">
                      {city.japanese}
                    </span>
                  </button>
                ))
              ) : (
                // No results label
                <div className="p-8 text-center text-slate-500 text-xs">
                  <Info size={24} className="mx-auto mb-2 text-slate-455 dark:text-slate-600 animate-bounce" />
                  {lang === 'en' ? 'No cities found matching your search.' : '該当する都市が見つかりません。'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
