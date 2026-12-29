import React, { useState } from 'react';
import { GasProduct, AccessoryProduct, GasStation, GasOrder, PaymentMethod, UserEligibilityProfile } from '../types/gas';
import { 
  Flame, 
  ShieldCheck, 
  Check, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Truck, 
  MapPin, 
  Clock, 
  QrCode, 
  CreditCard, 
  Banknote, 
  Sparkles,
  AlertTriangle,
  Info,
  ChevronDown,
  Calendar,
  ArrowRight,
  Gift,
  Tag,
  Award,
  Zap
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';
import { buildMulticaixaEMVPayload } from '../utils/qrCodeGenerator';

interface CatalogSectionProps {
  products: GasProduct[];
  accessories: AccessoryProduct[];
  stations: GasStation[];
  selectedStation: GasStation;
  onSelectStation: (station: GasStation) => void;
  onCreateOrder: (order: GasOrder) => void;
  onOpenStationLocator: () => void;
  onOpenSubscription?: () => void;
  eligibility?: UserEligibilityProfile;
  onOpenEligibilityModal?: () => void;
  onPreviewQRCode?: (previewOrder: GasOrder) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  accessories,
  stations,
  selectedStation,
  onSelectStation,
  onCreateOrder,
  onOpenStationLocator,
  onOpenSubscription,
  eligibility,
  onOpenEligibilityModal,
  onPreviewQRCode
}) => {
  // Order Configuration State
  const [selectedProduct, setSelectedProduct] = useState<GasProduct>(products[0]);
  const [purchaseType, setPurchaseType] = useState<'refill' | 'full'>('refill');
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedAccessories, setSelectedAccessories] = useState<{ [id: string]: number }>({
    'spray-detector-vazamento': 1 // Pre-select free safety test by default!
  });

  // Delivery Details
  const [street, setStreet] = useState('Rua Comandante Gika, Edifício Alvalade Plaza, Apt. 4B');
  const [neighborhood, setNeighborhood] = useState('Alvalade / Maianga');
  const [reference, setReference] = useState('Próximo à Escola Portuguesa, portão azul');
  const [phone, setPhone] = useState('+244 923 888 000');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qrcode_multicaixa');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Calculations with Eligibility Perks
  const isUserEligible = eligibility?.isEligible ?? true;
  const unitPrice = purchaseType === 'refill' ? selectedProduct.refillPrice : selectedProduct.fullBottlePrice;
  const gasSubtotal = unitPrice * quantity;
  const accessoriesSubtotal = accessories.reduce((acc, item) => {
    const qty = selectedAccessories[item.id] || 0;
    return acc + item.price * qty;
  }, 0);
  const socialTariffDiscount = (isUserEligible && purchaseType === 'refill' && eligibility?.socialTariffDiscountKz)
    ? eligibility.socialTariffDiscountKz * quantity
    : 0;
  const standardDeliveryFee = 1000;
  const deliveryFee = (isUserEligible && eligibility?.freeDeliveryEligible) ? 0 : standardDeliveryFee;
  const totalAmount = Math.max(0, gasSubtotal + accessoriesSubtotal + deliveryFee - socialTariffDiscount);

  const toggleAccessory = (accId: string) => {
    setSelectedAccessories((prev) => {
      const current = prev[accId] || 0;
      if (current > 0) {
        const { [accId]: _, ...rest } = prev;
        return rest;
      } else {
        return { ...prev, [accId]: 1 };
      }
    });
  };

  const buildDraftOrder = (isPreview = false): GasOrder => {
    const orderItems = [
      {
        product: selectedProduct,
        type: purchaseType,
        quantity,
        unitPrice
      }
    ];

    const orderAccessories = accessories
      .filter((a) => (selectedAccessories[a.id] || 0) > 0)
      .map((a) => ({
        accessory: a,
        quantity: selectedAccessories[a.id]
      }));

    const orderCode = isPreview
      ? `GF-PREV-${selectedProduct.size.toUpperCase()}-${quantity}`
      : `GF-LU-${Math.floor(10000 + Math.random() * 90000)}`;

    const qrMeta = buildMulticaixaEMVPayload({
      amountKz: totalAmount,
      orderCode
    });

    return {
      id: isPreview ? `preview-${Date.now()}` : `ord-${Date.now()}`,
      code: orderCode,
      createdAt: 'Agora mesmo',
      items: orderItems,
      accessories: orderAccessories,
      subtotal: gasSubtotal + accessoriesSubtotal,
      deliveryFee,
      totalAmount,
      station: selectedStation,
      status: paymentMethod === 'qrcode_multicaixa' ? 'confirming' : 'preparing',
      paymentMethod,
      paymentStatus: paymentMethod === 'qrcode_multicaixa' ? 'pending' : 'paid',
      deliveryAddress: {
        street,
        neighborhood,
        city: 'Luanda',
        reference
      },
      courier: {
        id: 'courier-01',
        name: 'Mateus Kiluanje',
        phone: '+244 923 888 123',
        plate: 'LD-44-89-GH',
        vehicleModel: 'Moto Carga Yamaha YBR 125 c/ Suporte Especial',
        rating: 4.95,
        totalTrips: 1421,
        photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: true,
        currentLocationName: 'A caminho da sua residência'
      },
      estimatedDeliveryMinutes: selectedStation.avgDeliveryMinutes || 25,
      trackingStepIndex: paymentMethod === 'qrcode_multicaixa' ? 0 : 1,
      notes: specialInstructions,
      qrCodeInfo: {
        entity: qrMeta.entity,
        reference: qrMeta.reference,
        amountKz: totalAmount,
        expiresAt: 'Válido por 15 minutos',
        qrPayload: qrMeta.payload
      }
    };
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrder = buildDraftOrder(false);
    soundManager.playSuccessChime();
    onCreateOrder(newOrder);
  };

  return (
    <div className="space-y-8">
      {/* Eligibility Perks Banner */}
      {isUserEligible ? (
        <div className="bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-teal-500/15 dark:from-amber-950/40 dark:via-emerald-950/30 dark:to-slate-900 border-2 border-amber-400 dark:border-amber-600/70 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
          <div className="flex items-start space-x-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-emerald-500 text-slate-950 flex items-center justify-center font-black shadow-md shadow-amber-500/20 flex-shrink-0">
              <Award className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                  ✨ Cidadão / Parceiro Elegível Ativo
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Titular: {eligibility?.beneficiaryName || 'Luís dos Santos'} ({eligibility?.cardId || 'GF-ELEG-AO-92421'})
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                <strong>Benefícios aplicados neste pedido:</strong> Taxa de entrega <span className="text-emerald-600 dark:text-emerald-400 font-black">100% GRÁTIS (Poupa 1.000 Kz)</span>, desconto social de <span className="text-amber-600 dark:text-amber-400 font-bold">500 Kz na botija</span> e crédito Multicaixa <span className="text-blue-600 dark:text-blue-400 font-bold">25.000 Kz aprovado</span>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenEligibilityModal}
            className="flex-shrink-0 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center space-x-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ver Cartão Digital</span>
          </button>
        </div>
      ) : (
        <div className="bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 text-xs text-slate-600 dark:text-slate-400">
            <Award className="w-4 h-4 text-slate-400" />
            <span>Verifique a sua elegibilidade para obter entrega grátis e tarifas sociais subsidiadas.</span>
          </div>
          <button
            type="button"
            onClick={onOpenEligibilityModal}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
          >
            Tornar-me Elegível
          </button>
        </div>
      )}

      {/* Station Selector Bar */}
      <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent dark:from-slate-800/80 dark:to-slate-900 p-4 sm:p-5 rounded-2xl border border-amber-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
            ⛽
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Bomba de Origem Selecionada
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
              {selectedStation.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center space-x-2">
              <span>{selectedStation.distanceKm} km daqui</span>
              <span>•</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                Estoque: {selectedStation.stock['12kg']} botijas 12kg prontas
              </span>
            </p>
          </div>
        </div>

        <button
          onClick={onOpenStationLocator}
          className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white flex items-center space-x-2 shadow-sm transition-all cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5 text-amber-500" />
          <span>Alterar Posto no Mapa</span>
        </button>
      </div>

      {/* Subscription Callout Banner */}
      {onOpenSubscription && (
        <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent dark:from-emerald-950/30 dark:to-slate-900 border border-emerald-300/80 dark:border-emerald-800/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-500/20">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  Novidade • SempreCheio
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Nunca mais fique sem gás a meio do almoço!
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Programe entregas automáticas mensais com base no consumo da sua família e ganhe <strong>10% de desconto</strong> na entrega.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenSubscription}
            className="flex-shrink-0 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs flex items-center space-x-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <span>Configurar Assinatura</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Product Picker & Accessories */}
        <div className="lg:col-span-7 space-y-6">
          {/* Purchase mode toggle (Recarga vs Botija Nova) */}
          <div className="bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl flex items-center border border-slate-200 dark:border-slate-700/60">
            <button
              onClick={() => setPurchaseType('refill')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                purchaseType === 'refill'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>Troca de Vasilhame Vazio (Apenas Recarga de Gás)</span>
            </button>
            <button
              onClick={() => setPurchaseType('full')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                purchaseType === 'full'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Comprar Botija Completa Nova (C/ Vasilhame)</span>
            </button>
          </div>

          {/* Product Cards */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Escolha a sua Botija de Gás Oficial
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {products.map((prod) => {
                const isSelected = selectedProduct.id === prod.id;
                const price = purchaseType === 'refill' ? prod.refillPrice : prod.fullBottlePrice;
                const isSonangol = prod.brand === 'sonangol';

                return (
                  <div
                    key={prod.id}
                    onClick={() => setSelectedProduct(prod)}
                    className={`relative p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-amber-500/5 dark:bg-amber-950/20 border-amber-500 dark:border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {prod.popular && (
                      <span className="absolute -top-2.5 right-3 px-2 py-0.5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] font-extrabold rounded-full shadow-sm">
                        Mais Pedida em Angola
                      </span>
                    )}

                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        {/* Cylinder Icon Artwork */}
                        <div
                          className="w-12 h-14 rounded-xl flex items-center justify-center font-black text-white shadow-md relative overflow-hidden"
                          style={{ backgroundColor: prod.cylinderColor }}
                        >
                          <div className="absolute top-1 w-4 h-1.5 bg-white/40 rounded-full" />
                          <Flame className="w-6 h-6 text-white drop-shadow" />
                          <span className="absolute bottom-1 text-[8px] font-bold">
                            {prod.size}
                          </span>
                        </div>

                        <div>
                          <span
                            className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                              isSonangol
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                            }`}
                          >
                            {prod.brandLabel}
                          </span>
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">
                            {prod.name}
                          </h4>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {prod.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">
                          {purchaseType === 'refill' ? 'Preço da Recarga' : 'Preço Completo'}
                        </span>
                        <span className="text-base font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                          {price.toLocaleString('pt-AO')} Kz
                        </span>
                      </div>

                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950'
                            : 'border border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                Quantidade de Botijas
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Limite por entrega residencial: até 4 botijas de 12kg
              </p>
            </div>
            <div className="flex items-center space-x-3 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-white flex items-center justify-center font-bold shadow-sm hover:bg-slate-50 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-extrabold text-slate-900 dark:text-white text-sm w-6 text-center font-mono">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(4, q + 1))}
                className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-white flex items-center justify-center font-bold shadow-sm hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Safety Accessories */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Acessórios de Segurança Recomendados
              </label>
              <span className="text-[11px] text-amber-500 font-semibold flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Instalação Grátis pelo Estafeta</span>
              </span>
            </div>

            <div className="space-y-2.5">
              {accessories.map((acc) => {
                const isChecked = (selectedAccessories[acc.id] || 0) > 0;
                return (
                  <div
                    key={acc.id}
                    onClick={() => toggleAccessory(acc.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isChecked
                        ? 'bg-amber-500/5 dark:bg-amber-950/20 border-amber-500 dark:border-amber-500/80 shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start space-x-3 pr-2">
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center mt-0.5 transition-all ${
                          isChecked
                            ? 'bg-amber-500 text-slate-950 font-bold'
                            : 'border border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <div>
                        <h5 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                          {acc.name}
                        </h5>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {acc.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="font-mono font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
                        +{acc.price.toLocaleString('pt-AO')} Kz
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Delivery Details & Multicaixa Payment & Summary */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleCheckout}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-5 sticky top-24"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Finalizar Pedido de Gás
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 rounded-full">
                Entrega Rápida ~25 min
              </span>
            </div>

            {/* Address fields */}
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Endereço de Entrega (Rua / Edifício / Nº):
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Ex: Rua Comandante Gika, Apt 4B"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bairro / Município:
                  </label>
                  <input
                    type="text"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ex: Alvalade, Maianga, Talatona"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Contacto Telefónico:
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+244 9..."
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Ponto de Referência:
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Ex: Junto à farmácia, portão azul"
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white text-xs"
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Forma de Pagamento:
              </label>

              <div className="grid grid-cols-1 gap-2">
                <label
                  onClick={() => setPaymentMethod('qrcode_multicaixa')}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'qrcode_multicaixa'
                      ? 'bg-orange-500/10 border-orange-500 dark:border-orange-500 ring-1 ring-orange-500'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-xs">
                      MCX
                    </div>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          QR Code Multicaixa Express
                        </span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-extrabold px-1.5 py-0.2 rounded">
                          Mais Rápido
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        Sem dinheiro vivo, confirmação em 3 segundos
                      </span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'qrcode_multicaixa'}
                    onChange={() => setPaymentMethod('qrcode_multicaixa')}
                    className="text-orange-600 focus:ring-orange-500"
                  />
                </label>

                <label
                  onClick={() => setPaymentMethod('tpa')}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'tpa'
                      ? 'bg-amber-500/10 border-amber-500 dark:border-amber-500'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <CreditCard className="w-5 h-5 text-amber-500" />
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        TPA no Local (Cartão Multicaixa)
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        Estafeta leva terminal TPA móvel
                      </span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'tpa'}
                    onChange={() => setPaymentMethod('tpa')}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                </label>

                <label
                  onClick={() => setPaymentMethod('cash_on_delivery')}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'cash_on_delivery'
                      ? 'bg-amber-500/10 border-amber-500 dark:border-amber-500'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Banknote className="w-5 h-5 text-emerald-500" />
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        Dinheiro Físico na Entrega
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        Troco garantido pelo estafeta
                      </span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cash_on_delivery'}
                    onChange={() => setPaymentMethod('cash_on_delivery')}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                </label>
                {/* Payment Option: Credit Pay Later for Eligible users */}
                {isUserEligible && (
                  <label
                    onClick={() => setPaymentMethod('credit_pay_later')}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                      paymentMethod === 'credit_pay_later'
                        ? 'bg-gradient-to-r from-blue-500/15 to-emerald-500/10 border-blue-500 ring-1 ring-blue-500'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs shadow-sm">
                        <Zap className="w-4 h-4 fill-white" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            Crédito "Gás Já, Paga Depois"
                          </span>
                          <span className="text-[10px] bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-black px-1.5 py-0.2 rounded">
                            Elegível Aprovado
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                          Limite pré-aprovado: <strong>{(eligibility?.creditLineApprovedKz || 25000).toLocaleString('pt-AO')} Kz</strong> • Liquidar a 30 dias s/ juros
                        </span>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'credit_pay_later'}
                      onChange={() => setPaymentMethod('credit_pay_later')}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Price breakdown */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>{quantity}x {selectedProduct.name} ({purchaseType === 'refill' ? 'Recarga' : 'Nova'})</span>
                <span className="font-mono">{gasSubtotal.toLocaleString('pt-AO')} Kz</span>
              </div>

              {socialTariffDiscount > 0 && (
                <div className="flex justify-between text-amber-600 dark:text-amber-400 font-bold">
                  <span className="flex items-center space-x-1">
                    <Award className="w-3.5 h-3.5" />
                    <span>Desconto Tarifa Social (Elegibilidade Ativa)</span>
                  </span>
                  <span className="font-mono">-{socialTariffDiscount.toLocaleString('pt-AO')} Kz</span>
                </div>
              )}

              {accessoriesSubtotal > 0 && (
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Acessórios de Segurança</span>
                  <span className="font-mono">+{accessoriesSubtotal.toLocaleString('pt-AO')} Kz</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span className="flex items-center space-x-1">
                  <span>Taxa de Entrega Segura (Moto Carga)</span>
                </span>
                {deliveryFee === 0 ? (
                  <span className="font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    0 Kz (Isenção Elegível)
                  </span>
                ) : (
                  <span className="font-mono">+{deliveryFee.toLocaleString('pt-AO')} Kz</span>
                )}
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-baseline text-slate-900 dark:text-white">
                <span className="font-bold text-sm">Total a Liquidar:</span>
                <span className="font-extrabold text-xl text-amber-600 dark:text-amber-400 font-mono">
                  {totalAmount.toLocaleString('pt-AO')} Kz
                </span>
              </div>
            </div>

            {/* CTA Submit Button */}
            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-2xl text-base shadow-xl shadow-amber-500/30 transition-all cursor-pointer transform active:scale-98 flex items-center justify-center space-x-2"
            >
              {paymentMethod === 'credit_pay_later' ? (
                <>
                  <Zap className="w-5 h-5 fill-slate-950" />
                  <span>Usar Crédito Elegível & Despachar Imediato</span>
                </>
              ) : paymentMethod === 'qrcode_multicaixa' ? (
                <>
                  <QrCode className="w-5 h-5" />
                  <span>Pagar com QR Code & Iniciar Entrega</span>
                </>
              ) : (
                <>
                  <Truck className="w-5 h-5" />
                  <span>Confirmar Pedido & Chamar Estafeta</span>
                </>
              )}
            </button>

            {paymentMethod === 'qrcode_multicaixa' && onPreviewQRCode && (
              <button
                type="button"
                onClick={() => onPreviewQRCode(buildDraftOrder(true))}
                className="w-full py-2.5 px-4 bg-orange-50 dark:bg-orange-950/30 hover:bg-orange-100 dark:hover:bg-orange-950/50 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800/70 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                <QrCode className="w-4 h-4" />
                <span>Pré-visualizar QR Code Multicaixa ({totalAmount.toLocaleString('pt-AO')} Kz)</span>
              </button>
            )}

            <div className="flex items-center justify-center space-x-1 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Garantia de peso exato e teste de fuga gratuito na sua cozinha</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
