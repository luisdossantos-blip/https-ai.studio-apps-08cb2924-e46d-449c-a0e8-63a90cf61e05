import React, { useState, useEffect } from 'react';
import { GasOrder, OrderStatus } from '../types/gas';
import { 
  CheckCircle, 
  Clock, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  Star, 
  Truck, 
  Flame, 
  AlertTriangle,
  RotateCw,
  QrCode,
  Share2,
  Check,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface LiveTrackingViewProps {
  order: GasOrder;
  onAdvanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onOpenRatingModal: (order: GasOrder) => void;
  onOpenSupportChat: () => void;
  onOpenQRCodeModal: (order: GasOrder) => void;
}

export const LiveTrackingView: React.FC<LiveTrackingViewProps> = ({
  order,
  onAdvanceOrderStatus,
  onOpenRatingModal,
  onOpenSupportChat,
  onOpenQRCodeModal
}) => {
  const [courierPosition, setCourierPosition] = useState({ progress: 0.65 });
  const [copiedLink, setCopiedLink] = useState(false);

  // Status mapping
  const steps: { key: OrderStatus; label: string; desc: string }[] = [
    {
      key: 'confirming',
      label: 'Pedido Confirmado',
      desc: 'Pagamento QR Code validado pelo sistema'
    },
    {
      key: 'preparing',
      label: 'Separado no Posto',
      desc: `Lacre conferido na ${order.station.name}`
    },
    {
      key: 'in_transit',
      label: 'Em Trânsito (GPS)',
      desc: 'Estafeta em rota com a sua botija'
    },
    {
      key: 'arriving',
      label: 'Chegando ao Portão',
      desc: 'Entregador na sua rua / condomínio'
    },
    {
      key: 'delivered',
      label: 'Entregue & Testado',
      desc: 'Botija instalada com teste de segurança'
    }
  ];

  const currentStepIdx = steps.findIndex((s) => s.key === order.status);

  // Micro-movement animation for live courier GPS on map
  useEffect(() => {
    if (order.status !== 'in_transit') return;
    const interval = setInterval(() => {
      setCourierPosition((prev) => ({
        progress: (prev.progress + 0.015) > 0.95 ? 0.4 : prev.progress + 0.015
      }));
    }, 2500);
    return () => clearInterval(interval);
  }, [order.status]);

  const handleNextStep = () => {
    const nextIdx = currentStepIdx + 1;
    if (nextIdx < steps.length) {
      const nextStatus = steps[nextIdx].key;
      soundManager.playNotificationSound();
      onAdvanceOrderStatus(order.id, nextStatus);
    }
  };

  const handleShareTracking = () => {
    if (navigator.share) {
      navigator.share({
        title: `Rastrear Entrega de Gás - ${order.code}`,
        text: `Acompanhe em tempo real a entrega da minha botija de gás: ${order.code}`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Estimated Delivery */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 rounded-3xl p-6 sm:p-7 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold tracking-wider uppercase">
                {order.code}
              </span>
              <span className="text-amber-100 text-xs">
                {order.createdAt}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2 tracking-tight">
              {order.status === 'delivered' ? (
                'Gás Entregue com Sucesso! 🎉'
              ) : (
                <>Previsão de Entrega: <span className="underline decoration-amber-300">~{order.estimatedDeliveryMinutes} minutos</span></>
              )}
            </h2>
            <p className="text-amber-100 text-sm mt-1">
              Partindo de: <strong>{order.station.name}</strong>
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleShareTracking}
              className="px-3.5 py-2 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedLink ? 'Link Copiado' : 'Partilhar Rastreio'}</span>
            </button>
            {order.paymentStatus === 'paid' ? (
              <div className="px-3 py-1.5 bg-emerald-500/20 text-emerald-100 border border-emerald-400/40 rounded-xl text-xs font-bold flex items-center space-x-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-300" />
                <span>MCX Pago</span>
              </div>
            ) : (
              <button
                onClick={() => onOpenQRCodeModal(order)}
                className="px-3 py-1.5 bg-white text-orange-600 rounded-xl text-xs font-bold flex items-center space-x-1 shadow-md hover:bg-amber-50"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Ver QR Code</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive GPS Route + Logistics Status Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Live Animated Map */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Mapa GPS do Estafeta em Tempo Real
              </h3>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Atualização contínua via satélite
            </div>
          </div>

          {/* SVG Animated Map with Road Route and Delivery Motoboy */}
          <div className="relative w-full h-[320px] rounded-2xl bg-slate-950 overflow-hidden border border-slate-800 shadow-inner">
            <svg className="w-full h-full" viewBox="0 0 100 100">
              <defs>
                <pattern id="grid-dark" width="8" height="8" patternUnits="userSpaceOnUse">
                  <path d="M 8 0 L 0 0 0 8" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="0.4" />
                </pattern>
                <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
              <rect width="100" height="100" fill="url(#grid-dark)" />

              {/* City secondary streets */}
              <path d="M 10,20 L 90,20 M 10,50 L 90,50 M 10,80 L 90,80" stroke="#1e293b" strokeWidth="1" />
              <path d="M 20,10 L 20,90 M 50,10 L 50,90 M 80,10 L 80,90" stroke="#1e293b" strokeWidth="1" />

              {/* Active Delivery Route Path (Curved realistic route) */}
              <path
                id="deliveryPath"
                d="M 22,25 C 35,25 38,48 55,52 C 68,55 75,70 82,78"
                fill="none"
                stroke="url(#routeGradient)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeDasharray="4 2"
              />

              {/* Station Origin Pin (Sonangol / Pumangol) */}
              <g transform="translate(22, 25)">
                <circle cx="0" cy="0" r="4" fill="#F59E0B" />
                <circle cx="0" cy="0" r="1.8" fill="#ffffff" />
                <text x="-8" y="-6" fill="#fbbf24" fontSize="3.5" fontWeight="bold">
                  Posto Sonangol
                </text>
              </g>

              {/* Destination Client Pin (House) */}
              <g transform="translate(82, 78)">
                <circle cx="0" cy="0" r="5" fill="#10B981" opacity="0.3">
                  <animate attributeName="r" values="4;8;4" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx="0" cy="0" r="3.5" fill="#10B981" />
                <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
                <text x="-12" y="9" fill="#34d399" fontSize="3.5" fontWeight="bold">
                  Sua Residência
                </text>
              </g>

              {/* Animated Courier Motorcycle Marker along route */}
              {order.status !== 'delivered' && (
                <g
                  transform={`translate(${
                    order.status === 'confirming'
                      ? 22
                      : order.status === 'preparing'
                      ? 28
                      : order.status === 'in_transit'
                      ? 22 + (82 - 22) * courierPosition.progress
                      : 76
                  }, ${
                    order.status === 'confirming'
                      ? 25
                      : order.status === 'preparing'
                      ? 29
                      : order.status === 'in_transit'
                      ? 25 + (78 - 25) * courierPosition.progress
                      : 74
                  })`}
                >
                  <circle cx="0" cy="0" r="5" fill="#ea580c" opacity="0.4">
                    <animate attributeName="r" values="4;7;4" dur="1.2s" repeatCount="indefinite" />
                  </circle>
                  <circle cx="0" cy="0" r="3.5" fill="#ea580c" stroke="#ffffff" strokeWidth="0.8" />
                  {/* Small Moto icon dot */}
                  <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
                </g>
              )}
            </svg>

            {/* Floating Live Badge on Map */}
            <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-xs text-white flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold">Estafeta em movimento</span>
              <span className="text-slate-400">|</span>
              <span className="text-amber-400 font-mono text-[11px]">32 km/h</span>
            </div>

            {/* Floating Safety Test Tag */}
            <div className="absolute bottom-3 right-3 bg-amber-500/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-slate-950 text-xs font-bold flex items-center space-x-1.5 shadow-lg">
              <ShieldCheck className="w-4 h-4 text-slate-950" />
              <span>Instalação & Teste de Fuga Inclusos</span>
            </div>
          </div>

          {/* Courier Profile Card */}
          {order.courier && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img
                    src={order.courier.photoUrl}
                    alt={order.courier.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-amber-500 shadow-md"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 border border-white">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {order.courier.name}
                    </h4>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 rounded">
                      Verificado
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {order.courier.vehicleModel} • <strong className="font-mono text-slate-700 dark:text-slate-300">{order.courier.plate}</strong>
                  </p>
                  <div className="flex items-center space-x-2 text-xs text-amber-500 mt-0.5">
                    <div className="flex items-center">
                      <Star className="w-3.5 h-3.5 fill-amber-500" />
                      <span className="font-bold ml-1">{order.courier.rating}</span>
                    </div>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span className="text-slate-500 text-[11px]">{order.courier.totalTrips} entregas</span>
                  </div>
                </div>
              </div>

              {/* Action buttons with driver */}
              <div className="flex items-center space-x-2">
                <a
                  href={`tel:${order.courier.phone}`}
                  className="flex-1 sm:flex-none px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-sm transition-all"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Ligar</span>
                </a>
                <button
                  onClick={onOpenSupportChat}
                  className="flex-1 sm:flex-none px-3.5 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
                  <span>Chat</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Stages Pipeline & Interactive Simulator */}
        <div className="lg:col-span-5 space-y-5">
          {/* Timeline Stages */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4">
              Etapas da Entrega
            </h3>

            <div className="space-y-4 relative">
              {/* Connecting vertical line */}
              <div className="absolute left-[15px] top-3 bottom-3 w-0.5 bg-slate-200 dark:bg-slate-800" />

              {steps.map((st, idx) => {
                const isPassed = idx < currentStepIdx;
                const isCurrent = idx === currentStepIdx;

                return (
                  <div key={st.key} className="flex items-start space-x-3.5 relative z-10">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                        isPassed
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                          : isCurrent
                          ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/30 ring-4 ring-amber-500/20 animate-pulse'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isPassed ? (
                        <Check className="w-4 h-4 stroke-[3]" />
                      ) : (
                        <span className="text-xs font-bold">{idx + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <h4
                          className={`text-sm font-bold ${
                            isCurrent
                              ? 'text-amber-600 dark:text-amber-400'
                              : isPassed
                              ? 'text-slate-900 dark:text-slate-100'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {st.label}
                        </h4>
                        {isCurrent && (
                          <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 rounded-full">
                            Agora
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {st.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Advance Simulation Button for interactive testing */}
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Controle de Simulação:</span>
                <span className="font-mono text-amber-500 font-bold">
                  {currentStepIdx + 1} de {steps.length}
                </span>
              </div>
              {order.status !== 'delivered' ? (
                <button
                  onClick={handleNextStep}
                  className="w-full py-2.5 px-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-md transition-all cursor-pointer transform active:scale-98"
                >
                  <RotateCw className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
                  <span>Avançar Próxima Etapa ({steps[currentStepIdx + 1]?.label})</span>
                </button>
              ) : (
                <button
                  onClick={() => onOpenRatingModal(order)}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
                >
                  <Star className="w-4 h-4 fill-slate-950" />
                  <span>{order.review ? 'Ver Avaliação do Entregador' : 'Avaliar Entregador Agora'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Delivery Address & Items Summary */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
              Destino da Entrega
            </h4>
            <div className="flex items-start space-x-2.5 text-xs text-slate-700 dark:text-slate-300">
              <MapPin className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {order.deliveryAddress.street}
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  {order.deliveryAddress.neighborhood}, {order.deliveryAddress.city}
                </p>
                <p className="text-slate-400 text-[11px] italic mt-0.5">
                  Ref: {order.deliveryAddress.reference}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                Itens do Pedido:
              </div>
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>{item.quantity}x {item.product.name} ({item.type === 'refill' ? 'Recarga' : 'Nova'})</span>
                  <span className="font-mono font-medium">{(item.unitPrice * item.quantity).toLocaleString('pt-AO')} Kz</span>
                </div>
              ))}
              {order.accessories.map((acc, idx) => (
                <div key={`acc-${idx}`} className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>{acc.quantity}x {acc.accessory.name}</span>
                  <span className="font-mono font-medium">{(acc.accessory.price * acc.quantity).toLocaleString('pt-AO')} Kz</span>
                </div>
              ))}
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 pt-1">
                <span>Taxa de Entrega Segura</span>
                <span className="font-mono font-medium">{order.deliveryFee.toLocaleString('pt-AO')} Kz</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
                <span>Total</span>
                <span className="font-mono text-amber-600 dark:text-amber-400">{order.totalAmount.toLocaleString('pt-AO')} Kz</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
