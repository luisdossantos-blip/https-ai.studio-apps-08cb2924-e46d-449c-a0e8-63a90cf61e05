import React, { useState, useEffect, useRef } from 'react';
import { 
  CINEMA_8_SCENES, 
  CinemaScene 
} from './VideoPresentationModal';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  ChevronRight, 
  ChevronLeft, 
  Flame, 
  AlertTriangle, 
  Scale, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Building2, 
  ArrowRight,
  Maximize2
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface CinemaPlayerViewProps {
  onStartOrder: () => void;
  onOpenStationLocator: () => void;
}

export const CinemaPlayerView: React.FC<CinemaPlayerViewProps> = ({
  onStartOrder,
  onOpenStationLocator
}) => {
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const scenes = CINEMA_8_SCENES;
  const currentScene = scenes[currentSceneIdx];

  // Auto progression & narration
  useEffect(() => {
    if (!isAudioMuted && isPlaying) {
      soundManager.speakNarration(currentScene.narrationText);
    } else {
      soundManager.stopSpeech();
    }

    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    setProgress(0);
    const stepMs = 100;
    const totalSteps = (currentScene.durationSec * 1000) / stepMs;
    let stepCount = 0;

    timerRef.current = setInterval(() => {
      stepCount++;
      const currentPct = (stepCount / totalSteps) * 100;
      setProgress(Math.min(100, currentPct));

      if (stepCount >= totalSteps) {
        clearInterval(timerRef.current!);
        if (currentSceneIdx < scenes.length - 1) {
          setCurrentSceneIdx((prev) => prev + 1);
        } else {
          setIsPlaying(false);
        }
      }
    }, stepMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentSceneIdx, isPlaying, isAudioMuted]);

  const handleNextScene = () => {
    if (currentSceneIdx < scenes.length - 1) {
      setCurrentSceneIdx((prev) => prev + 1);
      soundManager.playNotificationSound();
    }
  };

  const handlePrevScene = () => {
    if (currentSceneIdx > 0) {
      setCurrentSceneIdx((prev) => prev - 1);
      soundManager.playNotificationSound();
    }
  };

  const handleSelectScene = (idx: number) => {
    setCurrentSceneIdx(idx);
    setProgress(0);
    setIsPlaying(true);
    soundManager.playNotificationSound();
  };

  const handleRestart = () => {
    setCurrentSceneIdx(0);
    setProgress(0);
    setIsPlaying(true);
    soundManager.playSuccessChime();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Presentation Header */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-500/10 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded-full text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Documentário & Apresentação Institucional • 8 Capítulos</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Player Cinematográfico dos Serviços GásFácil
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Descubra como a tecnologia resolve o <strong>problema crítico das filas sob o sol em Luanda</strong>, protege o <strong>preço oficial tabelado por lei (2.800 Kz)</strong> e transforma a vida das famílias angolanas.
        </p>
      </div>

      {/* Main Cinematic Screen Container */}
      <div className="bg-slate-950 rounded-3xl border border-amber-500/30 shadow-2xl overflow-hidden relative text-white">
        {/* Glow ambient light */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-64 rounded-full blur-3xl opacity-25 pointer-events-none transition-all duration-700"
          style={{ backgroundColor: currentScene.accentColor }}
        />

        {/* Video Canvas Stage */}
        <div className={`p-6 sm:p-10 bg-gradient-to-b ${currentScene.themeColor} min-h-[460px] flex flex-col justify-between relative z-10 transition-all duration-500`}>
          <div>
            {/* Stage Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                  {currentScene.content.badge}
                </span>
              </div>

              <div className="flex items-center space-x-3 text-xs">
                <button
                  onClick={() => setIsAudioMuted(!isAudioMuted)}
                  className={`px-3 py-1.5 rounded-xl border flex items-center space-x-1.5 transition-all cursor-pointer font-bold ${
                    isAudioMuted
                      ? 'bg-slate-800 text-slate-400 border-slate-700'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>{isAudioMuted ? 'Áudio Mudo' : 'Voz Narradora Ativa'}</span>
                </button>

                <span className="font-mono bg-black/40 px-2.5 py-1 rounded-lg border border-white/10 text-amber-300 font-bold">
                  {currentScene.chapterNumber} / 08
                </span>
              </div>
            </div>

            {/* Big Headline */}
            <div className="mt-6 space-y-2">
              <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                {currentScene.content.headline}
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl">
                {currentScene.subtitle}
              </p>
            </div>

            {/* 3 Scene Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
              {currentScene.content.bulletPoints.map((point, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-amber-500/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="text-2xl mb-2">{point.icon}</div>
                    <h5 className="font-bold text-white text-sm">
                      {point.title}
                    </h5>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      {point.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Before vs After comparison bar */}
            {currentScene.content.comparison && (
              <div className="my-4 p-4 rounded-2xl bg-black/50 border border-amber-500/30 backdrop-blur-md grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-800/50">
                  <span className="text-[10px] uppercase font-bold text-red-400 block">
                    {currentScene.content.comparison.problemLabel}
                  </span>
                  <span className="text-sm font-extrabold text-red-200 mt-1 block">
                    ❌ {currentScene.content.comparison.problemValue}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-800/50">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 block">
                    {currentScene.content.comparison.solutionLabel}
                  </span>
                  <span className="text-sm font-extrabold text-emerald-200 mt-1 block">
                    ✅ {currentScene.content.comparison.solutionValue}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Subtitles & Audio Narration */}
          <div className="mt-4 p-4 bg-black/70 rounded-2xl border border-white/10 text-center text-xs sm:text-sm text-amber-200/95 font-medium leading-relaxed shadow-inner">
            🎙️ <span className="italic">"{currentScene.narrationText}"</span>
          </div>
        </div>

        {/* Video Scrubber & Playback Controls */}
        <div className="p-4 sm:p-6 bg-slate-900 border-t border-slate-800 space-y-4">
          {/* Scrubber */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 h-2.5">
              {scenes.map((sc, idx) => (
                <div
                  key={sc.id}
                  onClick={() => handleSelectScene(idx)}
                  className="flex-1 h-full bg-slate-800 rounded-full overflow-hidden cursor-pointer relative group"
                  title={`Cena ${sc.chapterNumber}: ${sc.title}`}
                >
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-100"
                    style={{
                      width:
                        idx < currentSceneIdx
                          ? '100%'
                          : idx === currentSceneIdx
                          ? `${progress}%`
                          : '0%'
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center text-xs text-slate-400 px-1">
              <span>
                Cena {currentScene.chapterNumber} de 08: <strong className="text-amber-400">{currentScene.title}</strong>
              </span>
              <span className="font-mono">
                {Math.round((progress / 100) * currentScene.durationSec)}s / {currentScene.durationSec}s
              </span>
            </div>
          </div>

          {/* Controls buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrevScene}
                disabled={currentSceneIdx === 0}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white transition-all cursor-pointer"
                title="Cena Anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-xs sm:text-sm flex items-center space-x-2 shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950" />}
                <span>{isPlaying ? 'Pausar Vídeo' : 'Continuar Vídeo'}</span>
              </button>

              <button
                onClick={handleNextScene}
                disabled={currentSceneIdx === scenes.length - 1}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white transition-all cursor-pointer"
                title="Próxima Cena"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <button
                onClick={handleRestart}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                title="Reiniciar (Cena 1)"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>

            {/* Action CTA */}
            <div className="flex items-center space-x-2.5">
              <button
                onClick={onStartOrder}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center space-x-1.5 shadow-md cursor-pointer transition-all"
              >
                <Flame className="w-4 h-4" />
                <span>Pedir Gás Agora (2.800 Kz)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of the 8 Interactive Chapters */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Navegue pelos 8 Capítulos da Demonstração:
          </h3>
          <span className="text-xs text-slate-500">Clique para pular diretamente para a cena</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {scenes.map((sc, i) => {
            const isSelected = i === currentSceneIdx;
            return (
              <div
                key={sc.id}
                onClick={() => handleSelectScene(i)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/30 shadow-md'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-black px-2 py-0.5 rounded-md ${
                      isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}>
                      Cena {sc.chapterNumber}
                    </span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                    {sc.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {sc.subtitle}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  <span>{sc.durationSec} segundos</span>
                  <span>Ver Cena →</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
