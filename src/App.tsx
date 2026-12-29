/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  GasProduct, 
  AccessoryProduct, 
  GasStation, 
  GasOrder, 
  PushNotification, 
  CourierReview, 
  PartnerRegistration, 
  OrderStatus,
  GasSubscription,
  UserEligibilityProfile,
  ReferralProgram
} from './types/gas';
import { 
  GAS_PRODUCTS, 
  GAS_ACCESSORIES, 
  GAS_STATIONS, 
  INITIAL_ORDERS_HISTORY, 
  INITIAL_NOTIFICATIONS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_USER_ELIGIBILITY,
  INITIAL_REFERRAL_DATA
} from './data/mockData';
import { Header } from './components/Header';
import { CatalogSection } from './components/CatalogSection';
import { StationLocator } from './components/StationLocator';
import { LiveTrackingView } from './components/LiveTrackingView';
import { OrderHistoryView } from './components/OrderHistoryView';
import { CourierRatingModal } from './components/CourierRatingModal';
import { SupportChat } from './components/SupportChat';
import { PartnerPortalModal } from './components/PartnerPortalModal';
import { VideoPresentationModal } from './components/VideoPresentationModal';
import { PaymentModal } from './components/PaymentModal';
import { PushNotificationToast } from './components/PushNotificationToast';
import { CinemaPlayerView } from './components/CinemaPlayerView';
import { SubscriptionView } from './components/SubscriptionView';
import { SafetyTipsSection } from './components/SafetyTipsSection';
import { EligibilityModal } from './components/EligibilityModal';
import { ReferralModal } from './components/ReferralModal';
import { soundManager } from './utils/audioUtils';
import { 
  Flame, 
  MapPin, 
  Truck, 
  ShieldCheck, 
  QrCode, 
  Play, 
  Building2, 
  Headphones, 
  Clock, 
  Star,
  CheckCircle2,
  Calendar,
  Award,
  Gift,
  Sparkles
} from 'lucide-react';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'catalog' | 'stations' | 'tracking' | 'history' | 'cinema' | 'subscription'>('catalog');

  // Core Data State
  const [stations, setStations] = useState<GasStation[]>(GAS_STATIONS);
  const [selectedStation, setSelectedStation] = useState<GasStation>(GAS_STATIONS[0]);
  const [orders, setOrders] = useState<GasOrder[]>(() => {
    try {
      const saved = localStorage.getItem('gasfacil_orders_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_ORDERS_HISTORY;
  });
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<string>(orders[0]?.id || INITIAL_ORDERS_HISTORY[0].id);
  const [subscriptions, setSubscriptions] = useState<GasSubscription[]>(() => {
    try {
      const saved = localStorage.getItem('gasfacil_subscriptions_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_SUBSCRIPTIONS;
  });
  const [notifications, setNotifications] = useState<PushNotification[]>(INITIAL_NOTIFICATIONS);
  const [toastNotification, setToastNotification] = useState<PushNotification | null>(null);

  // Modals & Panels State
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [ratingOrderTarget, setRatingOrderTarget] = useState<GasOrder | null>(null);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isSupportChatOpen, setIsSupportChatOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentOrderTarget, setPaymentOrderTarget] = useState<GasOrder | null>(null);
  const [isPaymentPreview, setIsPaymentPreview] = useState(false);

  // Eligibility & Referral State
  const [eligibility, setEligibility] = useState<UserEligibilityProfile>(INITIAL_USER_ELIGIBILITY);
  const [isEligibilityModalOpen, setIsEligibilityModalOpen] = useState(false);
  const [referralData, setReferralData] = useState<ReferralProgram>(INITIAL_REFERRAL_DATA);
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);

  // Theme & Accessibility State
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [highContrast, setHighContrast] = useState(false);

  // Persist orders & subscriptions locally
  useEffect(() => {
    try {
      localStorage.setItem('gasfacil_orders_v1', JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('gasfacil_subscriptions_v1', JSON.stringify(subscriptions));
    } catch {
      // ignore storage errors
    }
  }, [subscriptions]);

  // Apply dark mode class to root document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Initial eligibility confirmation sound and notification
  useEffect(() => {
    soundManager.playSuccessChime();
    sendPushNotification(
      '🏆 Status: 100% ELEGÍVEL & HOMOLOGADO!',
      'Parabéns Luís dos Santos! O seu perfil foi ativado com sucesso: Frete Grátis (0 Kz), Tarifa Social na botija e Crédito Multicaixa aprovado.',
      'order'
    );
  }, []);

  // Active tracking order lookup
  const activeOrder = orders.find((o) => o.id === activeTrackingOrderId) || orders[0];

  // Trigger custom push notification with audio cue
  const sendPushNotification = (
    title: string,
    body: string,
    type: 'order' | 'safety' | 'payment' | 'station' = 'order',
    orderId?: string
  ) => {
    const newNotif: PushNotification = {
      id: `notif-${Date.now()}`,
      title,
      body,
      timestamp: 'Agora mesmo',
      type,
      read: false,
      orderId
    };

    setNotifications((prev) => [newNotif, ...prev]);
    setToastNotification(newNotif);
    soundManager.playNotificationSound();

    // Auto dismiss toast after 6 seconds
    setTimeout(() => {
      setToastNotification((prev) => (prev?.id === newNotif.id ? null : prev));
    }, 6000);
  };

  // Handlers
  const handleCreateOrder = (newOrder: GasOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setActiveTrackingOrderId(newOrder.id);
    setActiveTab('tracking');

    // If QR Code payment, trigger notification and optionally payment modal
    if (newOrder.paymentMethod === 'qrcode_multicaixa') {
      sendPushNotification(
        '💳 Pagamento QR Code Registado',
        `Pedido ${newOrder.code} aguarda confirmação no Multicaixa Express (Valor: ${newOrder.totalAmount.toLocaleString('pt-AO')} Kz).`,
        'payment',
        newOrder.id
      );
      setIsPaymentPreview(false);
      setPaymentOrderTarget(newOrder);
      setIsPaymentModalOpen(true);
    } else {
      sendPushNotification(
        '🛵 Novo Pedido de Gás Confirmado!',
        `Seu pedido ${newOrder.code} foi enviado para o Posto ${newOrder.station.name}. Estafeta a preparar entrega.`,
        'order',
        newOrder.id
      );
    }
  };

  const handleAdvanceOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return {
            ...ord,
            status: nextStatus,
            trackingStepIndex:
              nextStatus === 'confirming'
                ? 0
                : nextStatus === 'preparing'
                ? 1
                : nextStatus === 'in_transit'
                ? 2
                : nextStatus === 'arriving'
                ? 3
                : 4,
            estimatedDeliveryMinutes:
              nextStatus === 'delivered'
                ? 0
                : nextStatus === 'arriving'
                ? 2
                : nextStatus === 'in_transit'
                ? 8
                : 20
          };
        }
        return ord;
      })
    );

    // Send context-specific push notification for each stage
    const currentOrder = orders.find((o) => o.id === orderId);
    if (!currentOrder) return;

    if (nextStatus === 'preparing') {
      sendPushNotification(
        '⛽ Botija em Separação no Posto',
        `A sua botija está a ser pesada e o lacre oficial Sonangol/Puma foi verificado no posto ${currentOrder.station.name}.`,
        'order',
        orderId
      );
    } else if (nextStatus === 'in_transit') {
      sendPushNotification(
        '🛵 Estafeta a Caminho com o seu Gás!',
        `${currentOrder.courier?.name || 'O estafeta'} iniciou o trajecto até à sua morada. Acompanhe a moto em tempo real no mapa.`,
        'order',
        orderId
      );
    } else if (nextStatus === 'arriving') {
      sendPushNotification(
        '📍 Estafeta Chegou ao seu Portão',
        `O estafeta está no seu endereço (${currentOrder.deliveryAddress.neighborhood}). Por favor, tenha pronto o vasilhame vazio para troca.`,
        'order',
        orderId
      );
    } else if (nextStatus === 'delivered') {
      sendPushNotification(
        '✅ Botija Entregue & Testada!',
        `A botija foi instalada e testada contra fugas de gás. Não se esqueça de avaliar o estafeta com estrelas!`,
        'order',
        orderId
      );
      // Auto prompt rating modal
      setTimeout(() => {
        setRatingOrderTarget(currentOrder);
        setIsRatingModalOpen(true);
      }, 1000);
    }
  };

  const handlePaymentSuccess = (orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, paymentStatus: 'paid', status: 'preparing' } : ord))
    );
    sendPushNotification(
      '✅ Pagamento Multicaixa Confirmado!',
      'O pagamento por QR Code foi validado com sucesso pela EMIS. Botija liberada para entrega!',
      'payment',
      orderId
    );
  };

  const handleSubmitReview = (orderId: string, review: CourierReview) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, review } : ord))
    );
    sendPushNotification(
      '⭐ Obrigado pela sua Avaliação!',
      `Sua avaliação de ${review.rating} estrelas para o estafeta foi registrada com sucesso. O seu feedback melhora a segurança e pontualidade da rede.`,
      'safety'
    );
  };

  const handleRegisterPartner = (partner: PartnerRegistration) => {
    // Add new partner to station list
    const newStation: GasStation = {
      id: `st-${partner.id}`,
      name: partner.commercialName,
      brand: partner.stationType,
      address: partner.address,
      neighborhood: partner.neighborhood,
      distanceKm: 2.5,
      rating: 5.0,
      reviewCount: 1,
      phone: partner.phone,
      isOpen24h: true,
      deliveryAvailable: true,
      avgDeliveryMinutes: 25,
      verifiedPartner: true,
      stock: {
        '6kg': Math.round(partner.dailyCapacity * 0.2),
        '12kg': Math.round(partner.dailyCapacity * 0.7),
        '50kg': Math.round(partner.dailyCapacity * 0.1)
      },
      coordinates: {
        lat: -8.84,
        lng: 13.23,
        mapX: 50,
        mapY: 50
      }
    };
    setStations((prev) => [newStation, ...prev]);
    sendPushNotification(
      '🏢 Novo Posto Credenciado!',
      `O estabelecimento ${partner.commercialName} em ${partner.neighborhood} é agora um parceiro oficial do GásFácil Angola.`,
      'station'
    );
  };

  const handleRepeatOrder = (order: GasOrder) => {
    setSelectedStation(order.station);
    setActiveTab('catalog');
    sendPushNotification(
      '🔄 Pedido Pronto para Repetir',
      `Os itens do pedido ${order.code} foram carregados no catálogo. Confira o endereço e clique para confirmar.`,
      'order'
    );
  };

  const handleCreateSubscription = (newSub: GasSubscription) => {
    setSubscriptions((prev) => [newSub, ...prev]);
    sendPushNotification(
      '📅 Assinatura SempreCheio Ativada!',
      `Sua entrega automática de ${newSub.product.name} foi agendada a cada ${newSub.frequencyDays} dias na bomba ${newSub.station.name}.`,
      'order'
    );
  };

  const handleToggleSubscriptionStatus = (subId: string) => {
    setSubscriptions((prev) =>
      prev.map((s) => {
        if (s.id === subId) {
          const nextStatus = s.status === 'active' ? 'paused' : 'active';
          sendPushNotification(
            nextStatus === 'active' ? '▶️ Assinatura Reativada' : '⏸️ Assinatura Pausada',
            `O plano SempreCheio foi ${nextStatus === 'active' ? 'reativado com entregas automáticas normais' : 'pausado temporariamente. Você não receberá entregas até reativar'}.`,
            'order'
          );
          return { ...s, status: nextStatus };
        }
        return s;
      })
    );
  };

  const handleTriggerEarlyDelivery = (sub: GasSubscription) => {
    // Gas ran out early - create instant priority order!
    const orderCode = `GF-PRIOR-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder: GasOrder = {
      id: `ord-sub-${Date.now()}`,
      code: orderCode,
      createdAt: 'Hoje (Entrega Antecipada de Assinante)',
      items: [
        {
          product: sub.product,
          type: 'refill',
          quantity: sub.quantity,
          unitPrice: sub.product.refillPrice
        }
      ],
      accessories: [],
      subtotal: sub.product.refillPrice * sub.quantity,
      deliveryFee: 900, // 10% subscriber discount
      totalAmount: sub.pricePerCycleKz,
      station: sub.station,
      status: 'in_transit',
      paymentMethod: sub.paymentMethod === 'cash_on_delivery' ? 'cash_on_delivery' : 'qrcode_multicaixa',
      paymentStatus: 'paid',
      deliveryAddress: {
        street: sub.deliveryAddress.street,
        neighborhood: sub.deliveryAddress.neighborhood,
        city: 'Luanda',
        reference: sub.deliveryAddress.reference
      },
      courier: {
        id: 'courier-01',
        name: 'Mateus Kiluanje',
        phone: '+244 923 888 123',
        plate: 'LD-44-89-GH',
        vehicleModel: 'Moto Carga Yamaha YBR 125',
        rating: 4.95,
        totalTrips: 1422,
        photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: true,
        currentLocationName: 'Despacho prioritário de assinante a caminho'
      },
      estimatedDeliveryMinutes: 15,
      trackingStepIndex: 2
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveTrackingOrderId(newOrder.id);
    setActiveTab('tracking');

    // Reset countdown on subscription
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === sub.id ? { ...s, daysRemaining: s.frequencyDays, totalDeliveriesCompleted: s.totalDeliveriesCompleted + 1 } : s))
    );

    sendPushNotification(
      '⚡ Entrega Prioritária Despachada!',
      `Como assinante SempreCheio, sua botija ${sub.product.name} foi despachada com prioridade máxima e está a caminho no GPS!`,
      'order',
      newOrder.id
    );
  };

  const handleCancelSubscription = (subId: string) => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== subId));
    sendPushNotification(
      '❌ Assinatura Cancelada',
      'Sua assinatura automática foi cancelada. Não haverá mais cobranças ou entregas agendadas.',
      'order'
    );
  };

  const handleToggleEligibility = () => {
    setEligibility((prev) => {
      const nextEligible = !prev.isEligible;
      if (nextEligible) {
        soundManager.playSuccessChime();
        sendPushNotification(
          '✨ Status: 100% ELEGÍVEL ATIVO!',
          'Todos os benefícios foram ativados: Frete Grátis (0 Kz), Desconto na Botija e Crédito Multicaixa aprovado.',
          'order'
        );
      } else {
        soundManager.playNotificationSound();
        sendPushNotification(
          'ℹ️ Perfil Não-Elegível',
          'Benefícios suspensos. Clique em "Tornar-me Elegível" a qualquer momento para reativar.',
          'order'
        );
      }
      return { ...prev, isEligible: nextEligible };
    });
  };

  // Dynamic font sizing wrapper
  const fontSizeClass =
    fontSize === 'xlarge'
      ? 'text-lg [&_p]:text-base [&_h2]:text-3xl [&_h3]:text-2xl [&_button]:text-sm'
      : fontSize === 'large'
      ? 'text-base [&_p]:text-sm [&_h2]:text-2xl [&_h3]:text-xl [&_button]:text-xs'
      : 'text-sm';

  const contrastClass = highContrast ? 'contrast-125 saturate-150' : '';

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors ${fontSizeClass} ${contrastClass}`}>
      {/* Toast Notification */}
      <PushNotificationToast
        notification={toastNotification}
        onDismiss={() => setToastNotification(null)}
        onViewOrder={(orderId) => {
          if (orderId) {
            setActiveTrackingOrderId(orderId);
            setActiveTab('tracking');
          }
          setToastNotification(null);
        }}
      />

      {/* Main App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDarkMode={isDarkMode}
        toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        notifications={notifications}
        onMarkNotificationAsRead={(id) => {
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          );
        }}
        onClearAllNotifications={() => setNotifications([])}
        onOpenVideoModal={() => setIsVideoModalOpen(true)}
        onOpenPartnerModal={() => setIsPartnerModalOpen(true)}
        onOpenSupportChat={() => setIsSupportChatOpen(true)}
        isEligible={eligibility.isEligible}
        onOpenEligibilityModal={() => setIsEligibilityModalOpen(true)}
        activeOrder={activeOrder}
        fontSize={fontSize}
        setFontSize={setFontSize}
        highContrast={highContrast}
        toggleHighContrast={() => setHighContrast(!highContrast)}
      />

      {/* Body Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Quick Social Impact Pitch Banner (Prompts users to see the interactive video presentation) */}
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-3xl p-5 sm:p-6 text-slate-950 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-950 text-amber-400 flex items-center justify-center font-black flex-shrink-0 shadow-md">
              <Flame className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] uppercase font-black tracking-wider bg-slate-950 text-amber-300 px-2 py-0.5 rounded-full">
                  Preço Oficial Tabelado: 2.800 Kz
                </span>
                <span className="text-xs font-bold text-slate-900 hidden sm:inline">
                  • 0 Filas sob o Sol • Sonangol & Pumangol
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black mt-0.5 tracking-tight">
                GásFácil Angola: Fim das Filas Humilhantes & Preço Justo Garantido
              </h1>
              <p className="text-xs sm:text-sm font-medium text-slate-900/90 mt-0.5">
                Acabamos com as 3 a 5 horas perdidas nas bombas e a especulação de até 8.500 Kz na rua. Botijas de 12kg entregues à porta pelo valor oficial Sonangol.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setIsEligibilityModalOpen(true)}
              className="px-3.5 py-2.5 bg-slate-950 text-amber-400 hover:bg-slate-900 font-black rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition-all cursor-pointer transform active:scale-95"
              title="Abrir Cartão Digital de Elegibilidade"
            >
              <Award className="w-4 h-4 text-amber-400 stroke-[2.5]" />
              <span>Cartão Elegível VIP</span>
            </button>
            <button
              onClick={() => setIsReferralModalOpen(true)}
              className="px-3.5 py-2.5 bg-white/30 hover:bg-white/40 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Gift className="w-4 h-4" />
              <span>Indicar Vizinho</span>
            </button>
            <button
              onClick={() => setActiveTab('cinema')}
              className="px-4 py-2.5 bg-slate-950 hover:bg-slate-900 text-amber-400 font-extrabold rounded-xl text-xs flex items-center space-x-2 shadow-lg shadow-black/20 transition-all cursor-pointer transform active:scale-95 animate-pulse"
            >
              <Play className="w-4 h-4 fill-amber-400" />
              <span>Cinema (8 Cenas)</span>
            </button>
            <button
              onClick={() => setIsPartnerModalOpen(true)}
              className="px-3.5 py-2.5 bg-white/30 hover:bg-white/40 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>Parcerias</span>
            </button>
          </div>
        </div>

        {/* Tab Content Rendering */}
        {activeTab === 'cinema' && (
          <CinemaPlayerView
            onStartOrder={() => setActiveTab('catalog')}
            onOpenStationLocator={() => setActiveTab('stations')}
          />
        )}

        {activeTab === 'catalog' && (
          <div className="space-y-10">
            <CatalogSection
              products={GAS_PRODUCTS}
              accessories={GAS_ACCESSORIES}
              stations={stations}
              selectedStation={selectedStation}
              onSelectStation={(st) => setSelectedStation(st)}
              onCreateOrder={handleCreateOrder}
              onOpenStationLocator={() => setActiveTab('stations')}
              onOpenSubscription={() => setActiveTab('subscription')}
              eligibility={eligibility}
              onOpenEligibilityModal={() => setIsEligibilityModalOpen(true)}
              onPreviewQRCode={(previewOrder) => {
                setIsPaymentPreview(true);
                setPaymentOrderTarget(previewOrder);
                setIsPaymentModalOpen(true);
              }}
            />
            <SafetyTipsSection onOpenSupportChat={() => setIsSupportChatOpen(true)} />
          </div>
        )}

        {activeTab === 'stations' && (
          <StationLocator
            stations={stations}
            onSelectStationForDelivery={(station) => {
              setSelectedStation(station);
              setActiveTab('catalog');
              soundManager.playNotificationSound();
            }}
            onOpenPartnerModal={() => setIsPartnerModalOpen(true)}
          />
        )}

        {activeTab === 'tracking' && (
          <LiveTrackingView
            order={activeOrder}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onOpenRatingModal={(order) => {
              setRatingOrderTarget(order);
              setIsRatingModalOpen(true);
            }}
            onOpenSupportChat={() => setIsSupportChatOpen(true)}
            onOpenQRCodeModal={(order) => {
              setIsPaymentPreview(false);
              setPaymentOrderTarget(order);
              setIsPaymentModalOpen(true);
            }}
          />
        )}

        {activeTab === 'history' && (
          <OrderHistoryView
            orders={orders}
            onSelectOrderForTracking={(order) => {
              setActiveTrackingOrderId(order.id);
              setActiveTab('tracking');
            }}
            onOpenRatingModal={(order) => {
              setRatingOrderTarget(order);
              setIsRatingModalOpen(true);
            }}
            onRepeatOrder={handleRepeatOrder}
            onOpenQRCodeModal={(order) => {
              setIsPaymentPreview(false);
              setPaymentOrderTarget(order);
              setIsPaymentModalOpen(true);
            }}
          />
        )}

        {activeTab === 'subscription' && (
          <SubscriptionView
            subscriptions={subscriptions}
            products={GAS_PRODUCTS}
            stations={stations}
            onCreateSubscription={handleCreateSubscription}
            onToggleSubscriptionStatus={handleToggleSubscriptionStatus}
            onTriggerEarlyDelivery={handleTriggerEarlyDelivery}
            onCancelSubscription={handleCancelSubscription}
            onOpenStationLocator={() => setActiveTab('stations')}
          />
        )}

        {/* Informative Value Pillars / Trust Badges */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start space-x-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                Preço Oficial Tabelado
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                2.800 Kz para botija 12kg Sonangás, sem sobretaxas especulativas.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start space-x-3">
            <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold flex-shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                QR Code Multicaixa Express
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Pagamento direto e instantâneo com comprovativo fiscal digital.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start space-x-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold flex-shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                Teste de Fuga Grátis
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Estafeta testa a válvula na sua cozinha com água e sabão.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start space-x-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                Rede Aberta a Bombas & Agências
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Cadastre o seu posto ou depósito de gás diretamente no aplicativo.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-8 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <Flame className="w-4 h-4 text-amber-500" />
              <span className="font-bold text-slate-900 dark:text-white">
                GásFácil Angola Lda.
              </span>
              <span>• Conectando Postos Sonangol, Pumangol & Cidadãos</span>
            </div>
            <div className="flex items-center space-x-4 text-[11px]">
              <button onClick={() => setIsVideoModalOpen(true)} className="hover:text-amber-500 cursor-pointer">
                Vídeo de Demonstração & Impacto
              </button>
              <span>•</span>
              <button onClick={() => setIsPartnerModalOpen(true)} className="hover:text-amber-500 cursor-pointer">
                Seja um Posto Parceiro
              </button>
              <span>•</span>
              <button onClick={() => setIsSupportChatOpen(true)} className="hover:text-amber-500 cursor-pointer">
                Apoio 24/7
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <div>
              🤝 <strong>Contacto Direto para Parcerias (Bombas & Agências):</strong>{' '}
              <a href="tel:+244924212707" className="text-amber-600 dark:text-amber-400 font-bold hover:underline font-mono">
                +244 924 212 707
              </a>{' '}
              • E-mail:{' '}
              <a href="mailto:kashgrown12@mail.com" className="text-amber-600 dark:text-amber-400 font-bold hover:underline">
                kashgrown12@mail.com
              </a>
            </div>
            <div>
              Luanda, República de Angola • Preço Regulado Sonangol
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Support Chat Trigger (Bottom right) */}
      {!isSupportChatOpen && (
        <button
          onClick={() => setIsSupportChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 p-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-full shadow-2xl shadow-amber-500/40 flex items-center space-x-2 transition-all cursor-pointer transform hover:scale-105 active:scale-95"
          title="Abrir Chat de Suporte"
        >
          <Headphones className="w-5 h-5 text-slate-950" />
          <span className="text-xs hidden sm:inline">Dúvidas? Fale Conosco</span>
        </button>
      )}

      {/* Modals */}
      <CourierRatingModal
        order={ratingOrderTarget || activeOrder}
        isOpen={isRatingModalOpen}
        onClose={() => setIsRatingModalOpen(false)}
        onSubmitReview={handleSubmitReview}
      />

      <PartnerPortalModal
        isOpen={isPartnerModalOpen}
        onClose={() => setIsPartnerModalOpen(false)}
        onRegisterPartner={handleRegisterPartner}
      />

      <VideoPresentationModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
      />

      <PaymentModal
        order={paymentOrderTarget || activeOrder}
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setIsPaymentPreview(false);
        }}
        onPaymentSuccess={handlePaymentSuccess}
        isPreviewMode={isPaymentPreview}
        onConfirmPreviewOrder={() => {
          if (!paymentOrderTarget) return;
          const confirmedOrder: GasOrder = {
            ...paymentOrderTarget,
            id: `ord-${Date.now()}`,
            code: `GF-LU-${Math.floor(10000 + Math.random() * 90000)}`,
            paymentStatus: 'paid',
            status: 'preparing',
            trackingStepIndex: 1
          };
          setOrders((prev) => [confirmedOrder, ...prev]);
          setActiveTrackingOrderId(confirmedOrder.id);
          setActiveTab('tracking');
          setIsPaymentPreview(false);
          sendPushNotification(
            '✅ Pagamento Multicaixa Confirmado!',
            `Pedido ${confirmedOrder.code} (${confirmedOrder.totalAmount.toLocaleString('pt-AO')} Kz) liquidado por QR Code e enviado ao posto!`,
            'payment',
            confirmedOrder.id
          );
        }}
      />

      <SupportChat
        isOpen={isSupportChatOpen}
        onClose={() => setIsSupportChatOpen(false)}
      />

      <EligibilityModal
        isOpen={isEligibilityModalOpen}
        onClose={() => setIsEligibilityModalOpen(false)}
        eligibility={eligibility}
        onToggleEligibility={handleToggleEligibility}
        onOrderWithBenefits={() => {
          setActiveTab('catalog');
          soundManager.playNotificationSound();
        }}
      />

      <ReferralModal
        isOpen={isReferralModalOpen}
        onClose={() => setIsReferralModalOpen(false)}
        referralData={referralData}
        onSimulateNeighborCompletion={() => {
          setReferralData((prev) => ({
            ...prev,
            totalCouponsEarnedKz: prev.totalCouponsEarnedKz + 1000,
            completedReferralsCount: prev.completedReferralsCount + 1,
            availableCoupons: [...prev.availableCoupons, `CUPAO-${Date.now().toString().slice(-5)}`],
            referredNeighbors: [
              {
                id: `ref-${Date.now()}`,
                neighborName: 'Novo Vizinho Confirmado',
                neighborhood: 'Alvalade / Maianga',
                status: 'completed',
                date: 'Agora mesmo',
                rewardEarnedKz: 1000
              },
              ...prev.referredNeighbors
            ]
          }));
          sendPushNotification(
            '🎉 Vizinho completou a compra!',
            'Você e o seu vizinho receberam cada um 1.000 Kz de desconto no gás!',
            'order'
          );
        }}
      />
    </div>
  );
}
