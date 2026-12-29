import React, { useState } from 'react';
import { 
  GasSubscription, 
  GasProduct, 
  GasStation, 
  HouseholdSize, 
  CookingIntensity, 
  SubscriptionTimeSlot 
} from '../types/gas';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Flame, 
  AlertCircle, 
  ShieldCheck, 
  Sparkles, 
  Plus, 
  Pause, 
  Play, 
  RotateCw, 
  X, 
  Truck, 
  MapPin, 
  ChevronRight, 
  Users, 
  ChefHat, 
  Heart,
  QrCode,
  DollarSign
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface SubscriptionViewProps {
  subscriptions: GasSubscription[];
  products: GasProduct[];
  stations: GasStation[];
  onCreateSubscription: (subscription: GasSubscription) => void;
  onToggleSubscriptionStatus: (subId: string) => void;
  onTriggerEarlyDelivery: (sub: GasSubscription) => void;
  onCancelSubscription: (subId: string) => void;
  onOpenStationLocator: () => void;
}

export const SubscriptionView: React.FC<SubscriptionViewProps> = ({
  subscriptions,
  products,
  stations,
  onCreateSubscription,
  onToggleSubscriptionStatus,
  onTriggerEarlyDelivery,
  onCancelSubscription,
  onOpenStationLocator
}) => {
  const [isConfiguringNew, setIsConfiguringNew] = useState(subscriptions.length === 0);

  // Form Configuration State
  const [householdSize, setHouseholdSize] = useState<HouseholdSize>('3-4');
  const [cookingFrequency, setCookingFrequency] = useState<CookingIntensity>('diaria');
  const [selectedProduct, setSelectedProduct] = useState<GasProduct>(products[0]);
  const [selectedStation, setSelectedStation] = useState<GasStation>(stations[0]);
  const [frequencyDays, setFrequencyDays] = useState<number>(30); // Default monthly
  const [timeSlot, setTimeSlot] = useState<SubscriptionTimeSlot>('morning');
  const [dayOfWeek, setDayOfWeek] = useState<string>('Sábado');
  const [street, setStreet] = useState('Rua Comandante Gika, Edifício Alvalade Plaza, Apt. 4B');
  const [neighborhood, setNeighborhood] = useState('Alvalade / Maianga');
  const [reference, setReference] = useState('Próximo à Escola Portuguesa, portão azul');
  const [phone, setPhone] = useState('+244 923 888 123');
  const [paymentMethod, setPaymentMethod] = useState<'multicaixa_express_auto' | 'qrcode_multicaixa' | 'cash_on_delivery'>('multicaixa_express_auto');

  // Dynamic Calculation of suggested days based on household & cooking habits
  const calculateEstimatedAutonomy = (size: HouseholdSize, intensity: CookingIntensity, weightKg: number) => {
    let baseDays = 30; // 12kg base for 3-4 people daily
    if (size === '1-2') baseDays = 45;
    else if (size === '3-4') baseDays = 30;
    else if (size === '5-6') baseDays = 22;
    else if (size === '7+') baseDays = 15;

    if (intensity === 'moderada') baseDays = Math.round(baseDays * 1.35);
    else if (intensity === 'intensiva') baseDays = Math.round(baseDays * 0.7);

    // Adjust for cylinder size (e.g. 6kg = half, 50kg = 4x)
    if (weightKg === 6) baseDays = Math.max(10, Math.round(baseDays * 0.55));
    if (weightKg === 50) baseDays = Math.round(baseDays * 3.5);

    return baseDays;
  };

  const estimatedAutonomy = calculateEstimatedAutonomy(householdSize, cookingFrequency, selectedProduct.weightKg);

  const handleHouseholdChange = (size: HouseholdSize) => {
    setHouseholdSize(size);
    const est = calculateEstimatedAutonomy(size, cookingFrequency, selectedProduct.weightKg);
    setFrequencyDays(est);
  };

  const handleCookingChange = (intensity: CookingIntensity) => {
    setCookingFrequency(intensity);
    const est = calculateEstimatedAutonomy(householdSize, intensity, selectedProduct.weightKg);
    setFrequencyDays(est);
  };

  const handleProductChange = (prod: GasProduct) => {
    setSelectedProduct(prod);
    const est = calculateEstimatedAutonomy(householdSize, cookingFrequency, prod.weightKg);
    setFrequencyDays(est);
  };

  // Pricing calculations
  const refillPrice = selectedProduct.refillPrice;
  const standardDeliveryFee = 1000;
  const subscriberDeliveryFee = 900; // 10% discount for subscribers
  const totalPricePerCycle = refillPrice + subscriberDeliveryFee;

  const handleSubmitSubscription = (e: React.FormEvent) => {
    e.preventDefault();

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + frequencyDays);
    const formattedNextDate = nextDate.toLocaleDateString('pt-AO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const newSub: GasSubscription = {
      id: `sub-${Date.now()}`,
      status: 'active',
      planName: `Assinatura Automática (${selectedProduct.name})`,
      product: selectedProduct,
      quantity: 1,
      station: selectedStation,
      deliveryAddress: {
        street,
        neighborhood,
        city: 'Luanda',
        reference,
        phone
      },
      usageProfile: {
        householdSize,
        cookingFrequency,
        estimatedDaysPerBottle: estimatedAutonomy
      },
      frequencyDays,
      preferredTimeSlot: timeSlot,
      preferredDayOfWeek: `${dayOfWeek} (${timeSlot === 'morning' ? '08h00 - 12h00' : timeSlot === 'afternoon' ? '13h00 - 17h00' : 'Fim de Semana'})`,
      nextDeliveryDate: nextDate.toISOString().split('T')[0],
      nextDeliveryDateFormatted: formattedNextDate,
      daysRemaining: frequencyDays,
      paymentMethod,
      pricePerCycleKz: totalPricePerCycle,
      deliveryDiscountPct: 10,
      safetyInspectionIncluded: true,
      createdAt: 'Hoje',
      totalDeliveriesCompleted: 0
    };

    soundManager.playSuccessChime();
    onCreateSubscription(newSub);
    setIsConfiguringNew(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner / Hero of Subscription */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-950 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl border border-amber-500/30">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-xs font-bold mb-3 border border-amber-500/40">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>GásFácil SempreCheio • Sem Mais Surpresas no Almoço</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight">
            Assinatura Automática Recorrente de Gás
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">
            Nunca mais seja apanhado de surpresa com a chama do fogão apagada a meio do cozinhado! Configuramos a entrega automática mensal da sua botija Sonangás ou Pumangol de acordo com o consumo real da sua família.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/10 rounded-xl backdrop-blur-md">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>10% de desconto na taxa de entrega</span>
            </div>
            <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/10 rounded-xl backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Prioridade de estoque garantida nas bombas</span>
            </div>
            <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/10 rounded-xl backdrop-blur-md">
              <Calendar className="w-4 h-4 text-sky-400" />
              <span>Pausa e cancelamento livre a qualquer momento</span>
            </div>
          </div>
        </div>
      </div>

      {/* Toggle between Active Subscriptions and New Setup */}
      {subscriptions.length > 0 && (
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Suas Assinaturas Automáticas Ativas ({subscriptions.length})
            </h3>
          </div>
          <button
            onClick={() => setIsConfiguringNew(!isConfiguringNew)}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer"
          >
            {isConfiguringNew ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{isConfiguringNew ? 'Ver Minhas Assinaturas' : 'Criar Nova Assinatura'}</span>
          </button>
        </div>
      )}

      {/* Active Subscriptions Dashboard */}
      {!isConfiguringNew && subscriptions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {subscriptions.map((sub) => {
            const isActive = sub.status === 'active';
            const pctRemaining = Math.max(0, Math.min(100, (sub.daysRemaining / sub.frequencyDays) * 100));

            return (
              <div
                key={sub.id}
                className={`bg-white dark:bg-slate-900 rounded-3xl border transition-all p-6 shadow-xl relative overflow-hidden flex flex-col justify-between ${
                  isActive
                    ? 'border-amber-500/80 ring-1 ring-amber-500/20'
                    : 'border-slate-200 dark:border-slate-800 opacity-80'
                }`}
              >
                {/* Top Badge & Status */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-12 h-14 rounded-2xl flex items-center justify-center text-white font-black shadow-md relative"
                      style={{ backgroundColor: sub.product.cylinderColor }}
                    >
                      <Flame className="w-6 h-6" />
                      <span className="absolute bottom-1 text-[8px] font-bold">
                        {sub.product.size}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                          {sub.product.brandLabel}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 ${
                            isActive
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`} />
                          <span>{isActive ? 'Ativa & Automática' : 'Pausada'}</span>
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-900 dark:text-white text-base mt-1">
                        {sub.planName}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Ciclo: a cada <strong>{sub.frequencyDays} dias</strong> • {sub.preferredDayOfWeek}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Countdown & Replenishment Bar */}
                <div className="my-5 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent dark:from-slate-800/80 dark:to-slate-900 border border-amber-200/60 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>Próxima Entrega Agendada:</span>
                    </span>
                    <span className="font-mono font-black text-amber-600 dark:text-amber-400 text-sm">
                      {sub.nextDeliveryDateFormatted}
                    </span>
                  </div>

                  {/* Progress Line */}
                  <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${100 - pctRemaining}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Gás em consumo normal</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Faltam <strong>{sub.daysRemaining} dias</strong>
                    </span>
                  </div>
                </div>

                {/* Logistics & Address Info */}
                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <span className="truncate">
                      {sub.deliveryAddress.street}, {sub.deliveryAddress.neighborhood}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Posto Fornecedor:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{sub.station.name}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Valor por Ciclo com Desconto:</span>
                    <strong className="text-amber-600 dark:text-amber-400 font-mono text-sm">
                      {sub.pricePerCycleKz.toLocaleString('pt-AO')} Kz
                    </strong>
                  </div>
                </div>

                {/* Actions: Trigger Early, Pause/Resume, Cancel */}
                <div className="pt-4 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => onTriggerEarlyDelivery(sub)}
                    className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-xs flex items-center space-x-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer transform active:scale-95"
                    title="O gás acabou antes do previsto? Solicitar entrega imediata hoje"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Antecipar Entrega Agora</span>
                  </button>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onToggleSubscriptionStatus(sub.id)}
                      className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                    >
                      {isActive ? <Pause className="w-3.5 h-3.5 text-amber-500" /> : <Play className="w-3.5 h-3.5 text-emerald-500" />}
                      <span>{isActive ? 'Pausar' : 'Reativar'}</span>
                    </button>
                    <button
                      onClick={() => onCancelSubscription(sub.id)}
                      className="px-2.5 py-2 rounded-xl text-slate-400 hover:text-rose-500 text-xs cursor-pointer"
                      title="Cancelar Assinatura"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Setup Wizard / Smart Calculator Form */}
      {isConfiguringNew && (
        <form
          onSubmit={handleSubmitSubscription}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-8"
        >
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">
                Configurador Inteligente de Padrão de Consumo
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Responda a duas perguntas rápidas e o GásFácil calculará com precisão a autonomia da sua botija e o intervalo ideal de reabastecimento.
            </p>
          </div>

          {/* Question 1: Household Size */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Passo 1: Quantas pessoas utilizam a cozinha na sua residência?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { size: '1-2' as HouseholdSize, label: '1 a 2 Pessoas', desc: 'Solteiro / Casal', icon: '👤' },
                { size: '3-4' as HouseholdSize, label: '3 a 4 Pessoas', desc: 'Família Média (Padrão)', icon: '👨‍👩‍👧' },
                { size: '5-6' as HouseholdSize, label: '5 a 6 Pessoas', desc: 'Família Numerosa', icon: '👨‍👩‍👧‍👦' },
                { size: '7+' as HouseholdSize, label: '7+ Pessoas', desc: 'Residência Grande / Cantina', icon: '🏢' }
              ].map((item) => (
                <div
                  key={item.size}
                  onClick={() => handleHouseholdChange(item.size)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    householdSize === item.size
                      ? 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{item.icon}</div>
                  <h5 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                    {item.label}
                  </h5>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Question 2: Cooking Intensity */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Passo 2: Qual é a frequência habitual de utilização do fogão?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'moderada' as CookingIntensity,
                  title: 'Moderada',
                  desc: 'Cozinham 1 refeição rápida por dia e fins de semana. Muito uso de micro-ondas ou refeições fora.',
                  icon: '☕'
                },
                {
                  id: 'diaria' as CookingIntensity,
                  title: 'Diária Normal (Padrão Luanda)',
                  desc: 'Preparam almoço e jantar todos os dias para a família (funge, caldeiradas, arroz, feijão).',
                  icon: '🍲'
                },
                {
                  id: 'intensiva' as CookingIntensity,
                  title: 'Intensiva / Confeitaria',
                  desc: 'Uso constante do forno para bolos, salgados, cozinhados prolongados para revenda.',
                  icon: '🔥'
                }
              ].map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleCookingChange(item.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    cookingFrequency === item.id
                      ? 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{item.icon}</div>
                  <h5 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                    {item.title}
                  </h5>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Autonomy Estimation Result Box */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 dark:from-amber-950/50 dark:to-slate-900 border border-amber-300/80 dark:border-amber-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-xl shadow-md">
                📊
              </div>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Diagnóstico de Autonomia Calculado
                </span>
                <h4 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  A sua botija dura em média: <span className="text-amber-600 dark:text-amber-400 font-mono underline decoration-amber-400 font-black">~{estimatedAutonomy} dias</span>
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Recomendação: Entrega automática programada a cada <strong>{frequencyDays} dias</strong>.
                </p>
              </div>
            </div>

            {/* Interval Adjuster */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Ajustar:</span>
              <select
                value={frequencyDays}
                onChange={(e) => setFrequencyDays(parseInt(e.target.value))}
                className="p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value={15}>A cada 15 dias (Quinzenal)</option>
                <option value={21}>A cada 21 dias (3 Semanas)</option>
                <option value={30}>A cada 30 dias (Mensal)</option>
                <option value={45}>A cada 45 dias</option>
                <option value={60}>A cada 60 dias (Bimestral)</option>
              </select>
            </div>
          </div>

          {/* Product and Station Selector */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Botija para a Assinatura:
              </label>
              <div className="space-y-2">
                {products.slice(0, 3).map((prod) => {
                  const isSelected = selectedProduct.id === prod.id;
                  return (
                    <div
                      key={prod.id}
                      onClick={() => handleProductChange(prod)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-500'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <div
                          className="w-8 h-9 rounded-lg flex items-center justify-center text-white font-bold text-xs"
                          style={{ backgroundColor: prod.cylinderColor }}
                        >
                          <Flame className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-900 dark:text-white block">
                            {prod.name}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Preço Tabelado: {prod.refillPrice.toLocaleString('pt-AO')} Kz
                          </span>
                        </div>
                      </div>
                      <input
                        type="radio"
                        name="subProduct"
                        checked={isSelected}
                        onChange={() => handleProductChange(prod)}
                        className="text-amber-600 focus:ring-amber-500"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Bomba Oficial Fornecedora:
              </label>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-xs">
                      {selectedStation.name}
                    </h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {selectedStation.neighborhood} • {selectedStation.distanceKm} km
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenStationLocator}
                    className="text-xs text-amber-600 dark:text-amber-400 font-bold hover:underline"
                  >
                    Trocar Posto
                  </button>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Estoque assegurado com prioridade aos assinantes</span>
                </div>
              </div>

              {/* Delivery Window */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Janela de Horário:
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value as SubscriptionTimeSlot)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  >
                    <option value="morning">Manhã (08h00 - 12h00)</option>
                    <option value="afternoon">Tarde (13h00 - 17h00)</option>
                    <option value="weekend">Sábados (09h00 - 14h00)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Dia Preferido:
                  </label>
                  <select
                    value={dayOfWeek}
                    onChange={(e) => setDayOfWeek(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  >
                    <option value="Sábado">Sábado</option>
                    <option value="Sexta-feira">Sexta-feira</option>
                    <option value="Quinta-feira">Quinta-feira</option>
                    <option value="Quarta-feira">Quarta-feira</option>
                    <option value="Segunda-feira">Segunda-feira</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Address & Contacts */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Passo 3: Morada de Entrega Recorrente
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Rua / Edifício / Apartamento:</label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Bairro em Luanda:</label>
                <input
                  type="text"
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Ponto de Referência:</label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Telefone WhatsApp:</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Pricing summary for subscriber */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Recarga 1x {selectedProduct.name} (Tabelada)</span>
              <span className="font-mono">{refillPrice.toLocaleString('pt-AO')} Kz</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span className="flex items-center space-x-1">
                <span>Taxa de Entrega de Assinante (10% Desconto)</span>
                <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold rounded text-[10px]">
                  -100 Kz
                </span>
              </span>
              <span className="font-mono">{subscriberDeliveryFee.toLocaleString('pt-AO')} Kz</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Inspeção e Teste de Fuga na Cozinha</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">Grátis (Incluso)</span>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-baseline text-slate-900 dark:text-white">
              <span className="font-bold text-sm">Total por Ciclo Mensal:</span>
              <span className="font-extrabold text-xl text-amber-600 dark:text-amber-400 font-mono">
                {totalPricePerCycle.toLocaleString('pt-AO')} Kz
              </span>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-2xl text-base shadow-xl shadow-amber-500/25 transition-all cursor-pointer transform active:scale-98 flex items-center justify-center space-x-2"
          >
            <Calendar className="w-5 h-5" />
            <span>Ativar Minha Assinatura Automática SempreCheio</span>
          </button>
        </form>
      )}
    </div>
  );
};
