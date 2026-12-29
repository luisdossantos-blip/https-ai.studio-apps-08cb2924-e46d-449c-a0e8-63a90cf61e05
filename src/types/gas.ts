export type CylinderSize = '6kg' | '12kg' | '50kg';
export type StationBrand = 'sonangol' | 'pumangol' | 'agencia';

export interface GasProduct {
  id: string;
  name: string;
  size: CylinderSize;
  brand: StationBrand;
  description: string;
  refillPrice: number; // Preço apenas da troca de gás (Kz)
  fullBottlePrice: number; // Preço garrafa nova + carga (Kz)
  weightKg: number;
  popular?: boolean;
  cylinderColor: string; // Hex color for cylinder graphic
  brandLabel: string;
  imageTag: string;
  safetyFeatures: string[];
}

export interface AccessoryProduct {
  id: string;
  name: string;
  price: number;
  description: string;
  category: 'valvula' | 'mangueira' | 'detector';
  certified: boolean;
}

export interface GasStation {
  id: string;
  name: string;
  brand: StationBrand;
  address: string;
  neighborhood: string; // Bairro (Talatona, Maianga, Kilamba, etc.)
  distanceKm: number;
  rating: number;
  reviewCount: number;
  phone: string;
  isOpen24h: boolean;
  deliveryAvailable: boolean;
  avgDeliveryMinutes: number;
  verifiedPartner: boolean;
  stock: {
    '6kg': number;
    '12kg': number;
    '50kg': number;
  };
  coordinates: {
    lat: number;
    lng: number;
    mapX: number; // 0 to 100 percentage for custom SVG radar map
    mapY: number;
  };
}

export type OrderStatus = 'confirming' | 'preparing' | 'in_transit' | 'arriving' | 'delivered' | 'cancelled';
export type PaymentMethod = 'qrcode_multicaixa' | 'multicaixa_express' | 'cash_on_delivery' | 'tpa' | 'credit_pay_later';

export interface CourierInfo {
  id: string;
  name: string;
  phone: string;
  plate: string;
  vehicleModel: string;
  rating: number;
  totalTrips: number;
  photoUrl: string;
  verified: boolean;
  currentLocationName: string;
}

export interface OrderItem {
  product: GasProduct;
  type: 'refill' | 'full';
  quantity: number;
  unitPrice: number;
}

export interface OrderAccessoryItem {
  accessory: AccessoryProduct;
  quantity: number;
}

export interface CourierReview {
  rating: number; // 1-5
  tags: string[];
  comment: string;
  tipAmountKz: number;
  createdAt: string;
}

export interface GasOrder {
  id: string;
  code: string;
  createdAt: string;
  items: OrderItem[];
  accessories: OrderAccessoryItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  station: GasStation;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid';
  deliveryAddress: {
    street: string;
    neighborhood: string;
    city: string;
    reference: string;
  };
  courier?: CourierInfo;
  estimatedDeliveryMinutes: number;
  trackingStepIndex: number;
  notes?: string;
  review?: CourierReview;
  qrCodeInfo?: {
    entity: string;
    reference: string;
    amountKz: number;
    expiresAt: string;
    qrPayload: string;
  };
}

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'order' | 'safety' | 'payment' | 'station';
  read: boolean;
  orderId?: string;
}

export interface PartnerRegistration {
  id: string;
  companyName: string;
  commercialName: string;
  nif: string;
  stationType: StationBrand;
  address: string;
  neighborhood: string;
  phone: string;
  email: string;
  managerName: string;
  dailyCapacity: number;
  hasOwnCouriers: boolean;
  submittedAt: string;
  status: 'pending' | 'approved';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'bot';
  text: string;
  time: string;
  quickReplies?: string[];
}

export type HouseholdSize = '1-2' | '3-4' | '5-6' | '7+';
export type CookingIntensity = 'moderada' | 'diaria' | 'intensiva';
export type SubscriptionTimeSlot = 'morning' | 'afternoon' | 'weekend';

export interface GasSubscription {
  id: string;
  status: 'active' | 'paused' | 'cancelled';
  planName: string;
  product: GasProduct;
  quantity: number;
  station: GasStation;
  deliveryAddress: {
    street: string;
    neighborhood: string;
    city: string;
    reference: string;
    phone: string;
  };
  usageProfile: {
    householdSize: HouseholdSize;
    cookingFrequency: CookingIntensity;
    estimatedDaysPerBottle: number;
  };
  frequencyDays: number; // e.g. 30 for monthly, 21, 45
  preferredTimeSlot: SubscriptionTimeSlot;
  preferredDayOfWeek: string;
  nextDeliveryDate: string;
  nextDeliveryDateFormatted: string;
  daysRemaining: number;
  paymentMethod: 'multicaixa_express_auto' | 'qrcode_multicaixa' | 'cash_on_delivery';
  pricePerCycleKz: number;
  deliveryDiscountPct: number;
  safetyInspectionIncluded: boolean;
  createdAt: string;
  totalDeliveriesCompleted: number;
  lastDeliveryDate?: string;
}

export interface ReferredNeighbor {
  id: string;
  neighborName: string;
  neighborhood: string;
  status: 'completed' | 'pending';
  date: string;
  rewardEarnedKz: number;
}

export interface ReferralProgram {
  userCode: string;
  shareUrl: string;
  discountPerReferralKz: number; // 1.000 Kz
  totalCouponsEarnedKz: number;
  completedReferralsCount: number;
  availableCoupons: string[];
  referredNeighbors: ReferredNeighbor[];
}

export interface UserEligibilityProfile {
  isEligible: boolean;
  beneficiaryName: string;
  email: string;
  phone: string;
  affiliation: string;
  idNumber: string;
  cardId: string;
  activatedAt: string;
  validUntil: string;
  socialTariffDiscountKz: number; // 500 Kz de desconto na botija social
  freeDeliveryEligible: boolean; // 100% Taxa de Entrega Grátis
  creditLineApprovedKz: number; // 25.000 Kz de crédito "Gás Já, Paga Depois"
  priorityDispatch: boolean; // Despacho VIP em 15-25 min
  partnerCertified: boolean; // Credenciamento oficial G4S / Parcerias
  freeSafetyInsurance: boolean; // Inspeção de segurança gratuita e seguro residencial
  couponsCount: number;
}

