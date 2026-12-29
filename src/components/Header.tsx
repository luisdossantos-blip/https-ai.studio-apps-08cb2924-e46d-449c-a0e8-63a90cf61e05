import React, { useState } from 'react';
import { 
  Flame, 
  MapPin, 
  Truck, 
  History, 
  Play, 
  Building2, 
  Bell, 
  Moon, 
  Sun, 
  Eye, 
  Volume2, 
  Check, 
  X,
  MessageSquare,
  ShieldCheck,
  ChevronDown,
  Calendar,
  Award,
  Sparkles
} from 'lucide-react';
import { PushNotification, GasOrder } from '../types/gas';
import { soundManager } from '../utils/audioUtils';

interface HeaderProps {
  activeTab: 'catalog' | 'stations' | 'tracking' | 'history' | 'cinema' | 'subscription';
  setActiveTab: (tab: 'catalog' | 'stations' | 'tracking' | 'history' | 'cinema' | 'subscription') => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  notifications: PushNotification[];
  onMarkNotificationAsRead: (id: string) => void;
  onClearAllNotifications: () => void;
  onOpenVideoModal: () => void;
  onOpenPartnerModal: () => void;
  onOpenSupportChat: () => void;
  isEligible?: boolean;
  onOpenEligibilityModal: () => void;
  activeOrder?: GasOrder;
  fontSize: 'normal' | 'large' | 'xlarge';
  setFontSize: (size: 'normal' | 'large' | 'xlarge') => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isDarkMode,
  toggleDarkMode,
  notifications,
  onMarkNotificationAsRead,
  onClearAllNotifications,
  onOpenVideoModal,
  onOpenPartnerModal,
  onOpenSupportChat,
  isEligible = true,
  onOpenEligibilityModal,
  activeOrder,
  fontSize,
  setFontSize,
  highContrast,
  toggleHighContrast
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAccessibility, setShowAccessibility] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleReadNotification = (notif: PushNotification) => {
    onMarkNotificationAsRead(notif.id);
    if (notif.orderId && activeOrder) {
      setActiveTab('tracking');
    }
    setShowNotifications(false);
  };

  const readStatusAloud = () => {
    if (activeOrder) {
      const statusText = `GásFácil Angola informa: o seu pedido ${activeOrder.code} de botija ${activeOrder.items[0]?.product.name} está ${
        activeOrder.status === 'in_transit'
          ? 'a caminho da sua residência com o estafeta Mateus Kiluanje.'
          : activeOrder.status === 'delivered'
          ? 'entregue e testado com sucesso.'
          : 'em separação no posto Sonangol.'
      }`;
      soundManager.speakNarration(statusText);
    } else {
      soundManager.speakNarration('GásFácil Angola: você ainda não possui um pedido ativo em entrega.');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      {/* Top micro emergency & accessibility bar */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-slate-950 px-4 py-1.5 text-[11px] font-bold flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-slate-950 animate-ping" />
          <span className="hidden sm:inline">Rede Oficial Sonangol & Pumangol Conectadas em Luanda</span>
          <button
            onClick={onOpenEligibilityModal}
            className={`px-2 py-0.5 rounded-full font-black flex items-center space-x-1 cursor-pointer transition-all ${
              isEligible ? 'bg-slate-950 text-amber-400 hover:bg-slate-900' : 'bg-rose-900 text-white'
            }`}
            title="Ver Certificado & Cartão de Elegibilidade"
          >
            <Award className="w-3 h-3 text-amber-400" />
            <span>{isEligible ? '✨ ELEGÍVEL ATIVO' : 'Verificar Elegibilidade'}</span>
          </button>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={readStatusAloud}
            className="flex items-center space-x-1 hover:underline cursor-pointer"
            title="Ouvir status da entrega por voz"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Assistente de Voz (Acessibilidade)</span>
          </button>
          <span>•</span>
          <button
            onClick={onOpenPartnerModal}
            className="hover:underline flex items-center space-x-1 cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Portal Parceiro (Bombas & Agências)</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Logo Brand */}
          <div
            onClick={() => setActiveTab('catalog')}
            className="flex items-center space-x-3 cursor-pointer select-none flex-shrink-0"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
              <Flame className="w-6 h-6 sm:w-7 sm:h-7 text-slate-950 fill-slate-950 stroke-[1.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-white">
                  GásFácil<span className="text-amber-500">.ao</span>
                </span>
                <span className="px-1.5 py-0.2 text-[10px] font-extrabold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded">
                  ANGOLA
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 -mt-0.5 hidden xs:block">
                Sonangol & Pumangol na sua porta
              </p>
            </div>
          </div>

          {/* Navigation Tabs Desktop */}
          <nav className="hidden lg:flex items-center space-x-1 bg-slate-100 dark:bg-slate-900/80 p-1 rounded-2xl border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                activeTab === 'catalog'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>Pedir Gás</span>
            </button>

            <button
              onClick={() => setActiveTab('stations')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                activeTab === 'stations'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Bombas com Estoque</span>
            </button>

            <button
              onClick={() => setActiveTab('tracking')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer relative ${
                activeTab === 'tracking'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>Rastreio GPS</span>
              {activeOrder && activeOrder.status === 'in_transit' && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping ml-1" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Histórico</span>
            </button>

            <button
              onClick={() => setActiveTab('subscription')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer ${
                activeTab === 'subscription'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4 text-emerald-500" />
              <span>Assinatura Automática</span>
            </button>

            <button
              onClick={() => setActiveTab('cinema')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer ${
                activeTab === 'cinema'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-bold'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Cinema (8 Cenas)</span>
            </button>
          </nav>

          {/* Action Hub (Video Presentation button + Notifications + Accessibility + Theme + Chat) */}
          <div className="flex items-center space-x-2">
            {/* Eligibility Status Button */}
            <button
              onClick={onOpenEligibilityModal}
              className={`px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-black flex items-center space-x-1.5 transition-all cursor-pointer shadow-md transform active:scale-95 ${
                isEligible
                  ? 'bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-400 text-slate-950 shadow-amber-500/25 ring-2 ring-amber-300 dark:ring-amber-500/50 hover:brightness-105'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
              title="Cartão Digital de Elegibilidade e Benefícios"
            >
              <Award className="w-4 h-4 text-slate-950 stroke-[2.5]" />
              <span className="hidden xl:inline">Status:</span>
              <span>{isEligible ? 'ELEGÍVEL' : 'Não-Elegível'}</span>
              {isEligible && <span className="w-2 h-2 rounded-full bg-slate-950 animate-ping" />}
            </button>

            {/* Video & Social Impact CTA button */}
            <button
              onClick={onOpenVideoModal}
              className="px-3 sm:px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-xs flex items-center space-x-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer transform active:scale-95"
              title="Vídeo de Demonstração e Importância Social"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span className="hidden sm:inline">Vídeo do Serviço & Impacto</span>
              <span className="sm:hidden">Vídeo</span>
            </button>

            {/* Accessibility Settings Trigger */}
            <div className="relative">
              <button
                onClick={() => setShowAccessibility(!showAccessibility)}
                className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
                title="Acessibilidade (Tamanho da Fonte / Contraste)"
              >
                <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {showAccessibility && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-4 z-50 text-xs space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-bold text-slate-900 dark:text-white">Acessibilidade</span>
                    <button
                      onClick={() => setShowAccessibility(false)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1.5 font-medium">Tamanho do Texto:</label>
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        onClick={() => setFontSize('normal')}
                        className={`p-1.5 rounded-lg font-bold ${fontSize === 'normal' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800'}`}
                      >
                        Padrão
                      </button>
                      <button
                        onClick={() => setFontSize('large')}
                        className={`p-1.5 rounded-lg font-bold ${fontSize === 'large' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800'}`}
                      >
                        Grande (+15%)
                      </button>
                      <button
                        onClick={() => setFontSize('xlarge')}
                        className={`p-1.5 rounded-lg font-bold ${fontSize === 'xlarge' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800'}`}
                      >
                        Extra (+30%)
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">Alto Contraste:</span>
                      <input
                        type="checkbox"
                        checked={highContrast}
                        onChange={toggleHighContrast}
                        className="rounded text-amber-600 focus:ring-amber-500"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
              title={isDarkMode ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700" />}
            </button>

            {/* Push Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer relative"
                title="Notificações de Entrega"
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-black flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Push Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-4 z-50 text-xs space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center space-x-2">
                      <Bell className="w-4 h-4 text-amber-500" />
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        Notificações Push da Entrega
                      </span>
                    </div>
                    {notifications.length > 0 && (
                      <button
                        onClick={onClearAllNotifications}
                        className="text-[11px] text-slate-400 hover:text-amber-500 cursor-pointer"
                      >
                        Limpar
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleReadNotification(n)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                          !n.read
                            ? 'bg-amber-500/10 border-amber-500/40 dark:bg-amber-950/20'
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-bold text-slate-900 dark:text-white text-xs">
                            {n.title}
                          </h5>
                          {!n.read && (
                            <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 text-[11px] mt-1 leading-relaxed">
                          {n.body}
                        </p>
                        <span className="text-[10px] text-slate-400 block mt-1.5 font-medium">
                          {n.timestamp}
                        </span>
                      </div>
                    ))}

                    {notifications.length === 0 && (
                      <div className="text-center py-6 text-slate-400 text-xs">
                        Nenhuma notificação no momento.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Support Chat trigger */}
            <button
              onClick={onOpenSupportChat}
              className="p-2 sm:p-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-all cursor-pointer"
              title="Suporte via Chat Integrado"
            >
              <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 dark:text-amber-600" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="lg:hidden flex items-center justify-around py-2.5 border-t border-slate-100 dark:border-slate-800/80 text-xs font-bold overflow-x-auto">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-3 py-1.5 rounded-xl flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'catalog' ? 'bg-amber-500 text-slate-950' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Pedir Gás</span>
          </button>

          <button
            onClick={() => setActiveTab('stations')}
            className={`px-3 py-1.5 rounded-xl flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'stations' ? 'bg-amber-500 text-slate-950' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Bombas</span>
          </button>

          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-3 py-1.5 rounded-xl flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'tracking' ? 'bg-amber-500 text-slate-950' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Rastreio GPS</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-2 py-1.5 rounded-xl flex items-center space-x-1 whitespace-nowrap ${
              activeTab === 'history' ? 'bg-amber-500 text-slate-950' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Histórico</span>
          </button>

          <button
            onClick={() => setActiveTab('subscription')}
            className={`px-2 py-1.5 rounded-xl flex items-center space-x-1 whitespace-nowrap font-bold ${
              activeTab === 'subscription' ? 'bg-amber-500 text-slate-950' : 'text-emerald-500'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Assinatura</span>
          </button>

          <button
            onClick={onOpenEligibilityModal}
            className={`px-2 py-1.5 rounded-xl flex items-center space-x-1 whitespace-nowrap font-black ${
              isEligible ? 'bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-slate-950 stroke-[2.5]" />
            <span>{isEligible ? 'Elegível' : 'Verificar'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
