import React, { useState } from 'react';
import { GasStation, StationBrand } from '../types/gas';
import { 
  MapPin, 
  Search, 
  Filter, 
  Clock, 
  Phone, 
  Star, 
  Truck, 
  Flame, 
  Navigation, 
  Building2, 
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ExternalLink,
  LocateFixed,
  AlertCircle,
  Loader2
} from 'lucide-react';

interface GroundingMapPlace {
  title: string;
  uri: string;
  reviewSnippets: string[];
}

interface StationLocatorProps {
  stations: GasStation[];
  onSelectStationForDelivery: (station: GasStation) => void;
  onOpenPartnerModal: () => void;
}

export const StationLocator: React.FC<StationLocatorProps> = ({
  stations,
  onSelectStationForDelivery,
  onOpenPartnerModal
}) => {
  const [selectedBrand, setSelectedBrand] = useState<'all' | StationBrand>('all');
  const [onlyInStock, setOnlyInStock] = useState(true);
  const [only24h, setOnly24h] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStationId, setActiveStationId] = useState<string>(stations[0]?.id || '');
  const [mapsQuery, setMapsQuery] = useState('Postos de combustível Sonangol e Pumangol em Luanda');
  const [mapsLoading, setMapsLoading] = useState(false);
  const [mapsError, setMapsError] = useState<string | null>(null);
  const [mapsResult, setMapsResult] = useState<{
    text: string;
    places: GroundingMapPlace[];
  } | null>(null);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setMapsError('Geolocalização não suportada neste navegador.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
        setMapsError(null);
      },
      () => {
        setMapsError('Não foi possível obter o GPS. A usar coordenadas padrão de Luanda (-8.839, 13.289).');
      }
    );
  };

  const handleMapsGroundingSearch = async (customQuery?: string) => {
    const q = (customQuery || mapsQuery).trim();
    if (!q || mapsLoading) return;
    if (customQuery) setMapsQuery(customQuery);
    setMapsLoading(true);
    setMapsError(null);

    try {
      const response = await fetch('/api/gemini/maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          latitude: userCoords?.latitude ?? -8.839,
          longitude: userCoords?.longitude ?? 13.2894
        })
      });
      const data = (await response.json()) as {
        text?: string;
        places?: GroundingMapPlace[];
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao consultar Google Maps.');
      }
      setMapsResult({
        text: data.text || '',
        places: data.places || []
      });
    } catch (err: unknown) {
      setMapsError(err instanceof Error ? err.message : 'Falha na pesquisa Google Maps.');
    } finally {
      setMapsLoading(false);
    }
  };

  const filteredStations = stations.filter((station) => {
    if (selectedBrand !== 'all' && station.brand !== selectedBrand) return false;
    if (onlyInStock && station.stock['12kg'] <= 0 && station.stock['6kg'] <= 0) return false;
    if (only24h && !station.isOpen24h) return false;
    if (
      searchQuery &&
      !station.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !station.neighborhood.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !station.address.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const activeStation = stations.find((s) => s.id === activeStationId) || stations[0];

  const getBrandBadge = (brand: StationBrand) => {
    switch (brand) {
      case 'sonangol':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>Sonangol</span>
          </span>
        );
      case 'pumangol':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300 border border-red-300 dark:border-red-700">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>Pumangol</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-300 dark:border-blue-700">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Agência Credenciada</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero / Header of Locator */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl border border-amber-500/20">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-xs font-semibold mb-3 border border-amber-500/30">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Estoque Oficial Atualizado em Tempo Real</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Localizador de Bombas Sonangol & Pumangol
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">
            Consulte a disponibilidade de botijas de gás doméstico (6kg, 12kg e 50kg) nos postos oficiais mais próximos de si em Luanda e solicite entrega imediata ao domicílio sem filas nem sobrepreço.
          </p>

          {/* Quick Partner CTA pill */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenPartnerModal}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-amber-500/30 transition-all cursor-pointer transform active:scale-95"
            >
              <Building2 className="w-4 h-4" />
              <span>Cadastrar Minha Bomba / Agência como Parceira</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center space-x-2 text-xs text-amber-200/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Preço tabelado por lei (2.800 Kz para 12kg)</span>
            </div>
            <div className="w-full pt-2 flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="text-amber-300 font-bold">Contacto Direto para Parcerias:</span>
              <a href="tel:+244924212707" className="text-white hover:text-amber-400 font-mono font-bold underline">+244 924 212 707</a>
              <span>•</span>
              <a href="mailto:kashgrown12@mail.com" className="text-white hover:text-amber-400 underline">kashgrown12@mail.com</a>
            </div>
          </div>
        </div>
      </div>

      {/* Google Maps Grounding Live Search Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-extrabold text-blue-600 dark:text-blue-400">
              <MapPin className="w-4 h-4" />
              <span>Pesquisa em Tempo Real no Google Maps (Gemini)</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Consulte postos reais, rotas e horários atualizados diretamente via Google Maps Grounding.
            </p>
          </div>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 border transition-all cursor-pointer ${
              userCoords
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
            }`}
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>{userCoords ? 'GPS Ativo' : 'Usar Minha Localização'}</span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleMapsGroundingSearch();
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={mapsQuery}
            onChange={(e) => setMapsQuery(e.target.value)}
            placeholder="Ex: Bombas Sonangol abertas perto de Talatona..."
            className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
          />
          <button
            type="submit"
            disabled={mapsLoading}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer disabled:opacity-60"
          >
            {mapsLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>A pesquisar Maps...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Consultar Google Maps</span>
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {[
            'Postos Sonangol perto de Maianga, Luanda',
            'Bombas Pumangol em Talatona e Benfica',
            'Postos de combustível 24h em Luanda Sul'
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleMapsGroundingSearch(preset)}
              className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-300 text-[11px] font-medium transition-colors cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>

        {mapsError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{mapsError}</span>
          </div>
        )}

        {mapsResult && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
              {mapsResult.text}
            </div>

            {mapsResult.places.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 block">
                  Locais Encontrados no Google Maps
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {mapsResult.places.map((place, idx) => (
                    <a
                      key={`${place.uri}-${idx}`}
                      href={place.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 flex items-start justify-between gap-2 transition-all group"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:underline truncate">
                          {place.title}
                        </div>
                        {place.reviewSnippets[0] && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                            {place.reviewSnippets[0]}
                          </p>
                        )}
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 flex-shrink-0 mt-0.5" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar por bomba, bairro (ex: Morro Bento, Maianga, Talatona, Kilamba)..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:text-white"
            />
          </div>

          {/* Brand Buttons */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedBrand('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedBrand === 'all'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Todas ({stations.length})
            </button>
            <button
              onClick={() => setSelectedBrand('sonangol')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                selectedBrand === 'sonangol'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 hover:bg-amber-100'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-600" />
              <span>Sonangol</span>
            </button>
            <button
              onClick={() => setSelectedBrand('pumangol')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                selectedBrand === 'pumangol'
                  ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/20'
                  : 'bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-300 hover:bg-red-100'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-600" />
              <span>Pumangol</span>
            </button>
            <button
              onClick={() => setSelectedBrand('agencia')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                selectedBrand === 'agencia'
                  ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
                  : 'bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-300 hover:bg-blue-100'
              }`}
            >
              <span>Agências de Bairro</span>
            </button>
          </div>
        </div>

        {/* Checkbox toggles */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <label className="flex items-center space-x-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="rounded text-amber-600 focus:ring-amber-500 border-slate-300"
            />
            <span className="text-slate-700 dark:text-slate-300 font-medium">
              Apenas com botijas em estoque agora
            </span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={only24h}
              onChange={(e) => setOnly24h(e.target.checked)}
              className="rounded text-amber-600 focus:ring-amber-500 border-slate-300"
            />
            <span className="text-slate-700 dark:text-slate-300 font-medium">
              Apenas postos abertos 24 Horas
            </span>
          </label>
          <div className="ml-auto text-slate-400">
            {filteredStations.length} posto(s) encontrado(s)
          </div>
        </div>
      </div>

      {/* Grid: Interactive Stylized Map + Station List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Map of Luanda Area */}
        <div className="lg:col-span-7 bg-slate-950 rounded-2xl border border-slate-800 p-4 relative overflow-hidden flex flex-col justify-between min-h-[420px] shadow-xl">
          {/* Map Top Status Bar */}
          <div className="relative z-10 flex items-center justify-between bg-slate-900/90 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-700/60 text-xs">
            <div className="flex items-center space-x-2">
              <Navigation className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="text-slate-200 font-semibold">
                Sua Localização: <span className="text-amber-400">Alvalade / Maianga, Luanda</span>
              </span>
            </div>
            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px] font-bold border border-emerald-500/30">
              GPS Ativo
            </span>
          </div>

          {/* Map Canvas Visual (SVG Stylized Grid & Coastline of Luanda) */}
          <div className="relative my-4 flex-1 w-full h-[280px] rounded-xl bg-slate-900/60 overflow-hidden border border-slate-800/80">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* Background Map Grid */}
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="0.5" />
                </pattern>
                {/* Sonangol Pin Gradient */}
                <radialGradient id="sonangolGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="pumangolGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#DC2626" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />

              {/* Simplified Atlantic Ocean coastline of Luanda (Baía de Luanda & Ilha) */}
              <path
                d="M 0,0 L 25,0 Q 20,25 15,45 Q 12,70 5,100 L 0,100 Z"
                fill="#0f172a"
                opacity="0.8"
              />
              <path
                d="M 10,2 Q 18,15 15,35"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.2"
                strokeDasharray="2,2"
                opacity="0.5"
              />

              {/* Major Roads / Arteriais de Luanda (Avenida Deolinda Rodrigues, Via Expressa, 21 de Janeiro) */}
              <path d="M 15,35 Q 50,45 95,65" stroke="#334155" strokeWidth="1.5" fill="none" />
              <path d="M 40,30 L 45,95" stroke="#334155" strokeWidth="1.5" fill="none" />
              <path d="M 25,75 Q 60,70 90,85" stroke="#334155" strokeWidth="1" fill="none" />

              {/* User location pulse */}
              <circle cx="48" cy="42" r="5" fill="#38bdf8" opacity="0.2">
                <animate attributeName="r" values="3;8;3" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.4;0.05;0.4" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle cx="48" cy="42" r="2.2" fill="#38bdf8" />

              {/* Station Markers */}
              {filteredStations.map((st) => {
                const isSelected = st.id === activeStationId;
                const isSonangol = st.brand === 'sonangol';
                const isPuma = st.brand === 'pumangol';
                const color = isSonangol ? '#F59E0B' : isPuma ? '#DC2626' : '#3B82F6';

                return (
                  <g
                    key={st.id}
                    onClick={() => setActiveStationId(st.id)}
                    className="cursor-pointer transition-transform hover:scale-110"
                    transform={`translate(${st.coordinates.mapX}, ${st.coordinates.mapY})`}
                  >
                    {/* Pulsing ring if selected */}
                    {isSelected && (
                      <circle
                        cx="0"
                        cy="0"
                        r="6"
                        fill="none"
                        stroke={color}
                        strokeWidth="0.8"
                        strokeDasharray="1,1"
                      >
                        <animate attributeName="r" values="4;8;4" dur="1.8s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle cx="0" cy="0" r={isSelected ? 3.5 : 2.5} fill={color} />
                    <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
                  </g>
                );
              })}
            </svg>

            {/* Floating selected station overlay on map */}
            <div className="absolute bottom-3 left-3 right-3 bg-slate-900/95 backdrop-blur-md p-3 rounded-xl border border-slate-700/80 shadow-2xl flex items-center justify-between">
              <div className="min-w-0 pr-3">
                <div className="flex items-center space-x-2">
                  {getBrandBadge(activeStation.brand)}
                  <span className="text-[11px] text-amber-400 font-bold">
                    {activeStation.distanceKm} km daqui
                  </span>
                </div>
                <h4 className="text-white text-xs sm:text-sm font-bold truncate mt-1">
                  {activeStation.name}
                </h4>
                <div className="flex items-center space-x-3 text-[11px] text-slate-300 mt-0.5">
                  <span className="text-emerald-400 font-semibold">
                    {activeStation.stock['12kg']} botijas 12kg
                  </span>
                  <span>•</span>
                  <span>Entrega em ~{activeStation.avgDeliveryMinutes} min</span>
                </div>
              </div>
              <button
                onClick={() => onSelectStationForDelivery(activeStation)}
                className="flex-shrink-0 px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1 shadow-md cursor-pointer"
              >
                <span>Pedir Desta</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Map Footer Legend */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Posto Sonangol</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                <span>Pumangol</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span>Agência Bairro</span>
              </div>
            </div>
            <div className="flex items-center space-x-1 text-slate-400">
              <MapPin className="w-3 h-3 text-sky-400" />
              <span>Clique no mapa para inspecionar o posto</span>
            </div>
          </div>
        </div>

        {/* Stations List */}
        <div className="lg:col-span-5 space-y-3.5 max-h-[560px] overflow-y-auto pr-1">
          {filteredStations.map((station) => {
            const isSelected = station.id === activeStationId;
            return (
              <div
                key={station.id}
                onClick={() => setActiveStationId(station.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/5 dark:bg-amber-950/20 border-amber-500 dark:border-amber-500/80 shadow-md ring-1 ring-amber-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      {getBrandBadge(station.brand)}
                      {station.isOpen24h && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          24 Horas
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                      {station.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{station.address}</span>
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-2">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {station.distanceKm} km
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-amber-500 justify-end">
                      <Star className="w-3 h-3 fill-amber-500" />
                      <span className="font-semibold">{station.rating}</span>
                      <span className="text-[10px] text-slate-400">({station.reviewCount})</span>
                    </div>
                  </div>
                </div>

                {/* Stock Pills Bar */}
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-1.5 rounded-lg">
                    <span className="block text-[10px] text-slate-400 uppercase font-bold">12kg (Doméstico)</span>
                    <span className={`font-bold ${station.stock['12kg'] > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                      {station.stock['12kg'] > 0 ? `${station.stock['12kg']} un.` : 'Esgotado'}
                    </span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-1.5 rounded-lg">
                    <span className="block text-[10px] text-slate-400 uppercase font-bold">6kg (Compacta)</span>
                    <span className={`font-bold ${station.stock['6kg'] > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                      {station.stock['6kg'] > 0 ? `${station.stock['6kg']} un.` : 'Esgotado'}
                    </span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-1.5 rounded-lg">
                    <span className="block text-[10px] text-slate-400 uppercase font-bold">50kg (Comercial)</span>
                    <span className={`font-bold ${station.stock['50kg'] > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                      {station.stock['50kg'] > 0 ? `${station.stock['50kg']} un.` : '0 un.'}
                    </span>
                  </div>
                </div>

                {/* Bottom Action buttons */}
                <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>Entrega: ~{station.avgDeliveryMinutes} min</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectStationForDelivery(station);
                    }}
                    className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1 shadow-sm transition-all cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Pedir Desta Bomba</span>
                  </button>
                </div>
              </div>
            );
          })}

          {filteredStations.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
              <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                Nenhum posto encontrado
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Tente ajustar os filtros ou a busca por bairro.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
