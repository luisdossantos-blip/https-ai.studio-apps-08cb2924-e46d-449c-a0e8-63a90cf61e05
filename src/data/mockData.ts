import { GasProduct, AccessoryProduct, GasStation, GasOrder, PushNotification, UserEligibilityProfile } from '../types/gas';

export const GAS_PRODUCTS: GasProduct[] = [
  {
    id: 'sonangas-12kg',
    name: 'Botija Sonangás 12kg (Tabelada)',
    size: '12kg',
    brand: 'sonangol',
    brandLabel: 'Sonangol / Sonangás',
    description: 'A botija doméstica mais utilizada em Angola. Ideal para famílias de 4 a 6 pessoas (duração média: 30-45 dias). Válvula de segurança calibrada.',
    refillPrice: 2800, // Kz tabelado oficial
    fullBottlePrice: 19500, // Com vasilhame novo
    weightKg: 12,
    popular: true,
    cylinderColor: '#F59E0B', // Amarelo clássico Sonangás
    imageTag: 'Sonangás 12kg',
    safetyFeatures: ['Selo inviolável com holograma', 'Válvula estanque testada', 'Certificação INAPEM']
  },
  {
    id: 'pumangas-12kg',
    name: 'Botija Pumangol Gás 12kg',
    size: '12kg',
    brand: 'pumangol',
    brandLabel: 'Pumangol',
    description: 'Gás de alta eficiência energética para cocção rápida e limpa. Tampa com lacre térmico antifraude.',
    refillPrice: 3000,
    fullBottlePrice: 21000,
    weightKg: 12,
    popular: true,
    cylinderColor: '#DC2626', // Vermelho Pumangol
    imageTag: 'Puma 12kg',
    safetyFeatures: ['Lacre com QR code de autenticidade', 'Tara conferida', 'Válvula padrão nacional']
  },
  {
    id: 'sonangas-6kg',
    name: 'Botija Sonangás 6kg (Compacta)',
    size: '6kg',
    brand: 'sonangol',
    brandLabel: 'Sonangol / Sonangás',
    description: 'Leve, portátil e prática para apartamentos pequenos, estudantes, campismo ou reserva de emergência.',
    refillPrice: 1600,
    fullBottlePrice: 13000,
    weightKg: 6,
    cylinderColor: '#D97706',
    imageTag: 'Sonangás 6kg',
    safetyFeatures: ['Fácil transporte', 'Compatível com fogareiros e fogões']
  },
  {
    id: 'pumangas-6kg',
    name: 'Botija Pumangol Gás 6kg (Pequena)',
    size: '6kg',
    brand: 'pumangol',
    brandLabel: 'Pumangol',
    description: 'Versão prática para cozinhas compactas ou botija de reserva para não ser apanhado de surpresa.',
    refillPrice: 1750,
    fullBottlePrice: 14000,
    weightKg: 6,
    cylinderColor: '#B91C1C',
    imageTag: 'Puma 6kg',
    safetyFeatures: ['Alça ergonómica', 'Lacre de garantia']
  },
  {
    id: 'sonangas-50kg',
    name: 'Botija Sonangás 50kg (Comercial / Restaurante)',
    size: '50kg',
    brand: 'sonangol',
    brandLabel: 'Sonangol / Sonangás',
    description: 'Alta autonomia para restaurantes, padarias, cantinas e residências com sistema central de aquecimento e gás.',
    refillPrice: 14500,
    fullBottlePrice: 65000,
    weightKg: 50,
    cylinderColor: '#B45309',
    imageTag: 'Sonangás 50kg',
    safetyFeatures: ['Válvula de alto fluxo', 'Entrega especializada com carrinho próprio']
  }
];

export const GAS_ACCESSORIES: AccessoryProduct[] = [
  {
    id: 'reg-manometro',
    name: 'Regulador de Gás com Manómetro Indicador',
    price: 4500,
    category: 'valvula',
    description: 'Mostra o nível restante de gás em tempo real e corta o fluxo instantaneamente em caso de vazamento.',
    certified: true
  },
  {
    id: 'kit-mangueira-abracadeira',
    name: 'Kit Mangueira Blindada 1.5m + 2 Abraçadeiras Inox',
    price: 3200,
    category: 'mangueira',
    description: 'Mangueira de borracha reforçada resistente a calor e pressão, em conformidade com normas de segurança.',
    certified: true
  },
  {
    id: 'spray-detector-vazamento',
    name: 'Spray Detector de Vazamento + Teste de Instalação Grátis',
    price: 1500,
    category: 'detector',
    description: 'Espuma especial para localizar microfugas com precisão milimétrica. O entregador testa na sua cozinha gratuitamente!',
    certified: true
  }
];

export const GAS_STATIONS: GasStation[] = [
  {
    id: 'st-sonangol-morro-bento',
    name: 'Posto Sonangol - Morro Bento (Avenida 21 de Janeiro)',
    brand: 'sonangol',
    address: 'Av. 21 de Janeiro, Próximo ao Aeroporto Doméstico, Morro Bento',
    neighborhood: 'Morro Bento / Maianga',
    distanceKm: 1.8,
    rating: 4.8,
    reviewCount: 342,
    phone: '+244 923 111 222',
    isOpen24h: true,
    deliveryAvailable: true,
    avgDeliveryMinutes: 25,
    verifiedPartner: true,
    stock: {
      '6kg': 24,
      '12kg': 68,
      '50kg': 12
    },
    coordinates: {
      lat: -8.8542,
      lng: 13.2185,
      mapX: 42,
      mapY: 55
    }
  },
  {
    id: 'st-pumangol-talatona',
    name: 'Pumangol SuperStation - Talatona (Belas)',
    brand: 'pumangol',
    address: 'Via AL12, Junto ao Belas Shopping, Talatona',
    neighborhood: 'Talatona',
    distanceKm: 3.2,
    rating: 4.9,
    reviewCount: 512,
    phone: '+244 934 888 777',
    isOpen24h: true,
    deliveryAvailable: true,
    avgDeliveryMinutes: 28,
    verifiedPartner: true,
    stock: {
      '6kg': 35,
      '12kg': 95,
      '50kg': 18
    },
    coordinates: {
      lat: -8.9130,
      lng: 13.1890,
      mapX: 30,
      mapY: 75
    }
  },
  {
    id: 'st-sonangol-maianga',
    name: 'Posto Sonangol - Maianga (Largo do Kinaxixi / Bairro Azul)',
    brand: 'sonangol',
    address: 'Rua Rainha Ginga com Cdte. Stona, Maianga',
    neighborhood: 'Maianga / Bairro Azul',
    distanceKm: 2.1,
    rating: 4.7,
    reviewCount: 289,
    phone: '+244 922 444 333',
    isOpen24h: true,
    deliveryAvailable: true,
    avgDeliveryMinutes: 20,
    verifiedPartner: true,
    stock: {
      '6kg': 18,
      '12kg': 42,
      '50kg': 8
    },
    coordinates: {
      lat: -8.8190,
      lng: 13.2380,
      mapX: 52,
      mapY: 35
    }
  },
  {
    id: 'st-pumangol-kilamba',
    name: 'Pumangol Centralidade do Kilamba (Bloco Q)',
    brand: 'pumangol',
    address: 'Avenida Principal do Kilamba, junto ao Hipermercado Kero',
    neighborhood: 'Centralidade do Kilamba',
    distanceKm: 6.4,
    rating: 4.8,
    reviewCount: 420,
    phone: '+244 945 999 000',
    isOpen24h: false,
    deliveryAvailable: true,
    avgDeliveryMinutes: 35,
    verifiedPartner: true,
    stock: {
      '6kg': 40,
      '12kg': 110,
      '50kg': 25
    },
    coordinates: {
      lat: -8.9950,
      lng: 13.2450,
      mapX: 55,
      mapY: 90
    }
  },
  {
    id: 'st-sonangol-viana',
    name: 'Posto Sonangol - Viana Ponte (Estrada de Catete)',
    brand: 'sonangol',
    address: 'EN 230, Junto à Ponte de Viana, Viana Centro',
    neighborhood: 'Viana',
    distanceKm: 8.5,
    rating: 4.6,
    reviewCount: 198,
    phone: '+244 928 333 555',
    isOpen24h: true,
    deliveryAvailable: true,
    avgDeliveryMinutes: 30,
    verifiedPartner: true,
    stock: {
      '6kg': 15,
      '12kg': 55,
      '50kg': 14
    },
    coordinates: {
      lat: -8.9050,
      lng: 13.3650,
      mapX: 82,
      mapY: 58
    }
  },
  {
    id: 'st-agencia-cazenga',
    name: 'Depósito & Agência Gás Central do Cazenga (Distribuidor Autorizado)',
    brand: 'agencia',
    address: 'Rua dos Comandos, Próximo ao Hospital Geral do Cazenga',
    neighborhood: 'Cazenga',
    distanceKm: 4.9,
    rating: 4.5,
    reviewCount: 165,
    phone: '+244 912 777 666',
    isOpen24h: false,
    deliveryAvailable: true,
    avgDeliveryMinutes: 22,
    verifiedPartner: true,
    stock: {
      '6kg': 20,
      '12kg': 45,
      '50kg': 6
    },
    coordinates: {
      lat: -8.8250,
      lng: 13.2850,
      mapX: 68,
      mapY: 40
    }
  }
];

export const SAMPLE_INITIAL_ORDER: GasOrder = {
  id: 'ord-88392',
  code: 'GF-LU-88392',
  createdAt: 'Hoje às 09:15',
  items: [
    {
      product: GAS_PRODUCTS[0], // Sonangás 12kg
      type: 'refill',
      quantity: 1,
      unitPrice: 2800
    }
  ],
  accessories: [
    {
      accessory: GAS_ACCESSORIES[2], // Teste de instalação e spray
      quantity: 1
    }
  ],
  subtotal: 4300,
  deliveryFee: 1000,
  totalAmount: 5300,
  station: GAS_STATIONS[0],
  status: 'in_transit',
  paymentMethod: 'qrcode_multicaixa',
  paymentStatus: 'paid',
  deliveryAddress: {
    street: 'Rua Comandante Gika, Edifício Alvalade Plaza, Apt. 4B',
    neighborhood: 'Alvalade / Maianga',
    city: 'Luanda',
    reference: 'Em frente à Escola Portuguesa, portão azul'
  },
  courier: {
    id: 'courier-01',
    name: 'Mateus Kiluanje',
    phone: '+244 923 888 123',
    plate: 'LD-44-89-GH',
    vehicleModel: 'Moto Carga Yamaha YBR 125 c/ Suporte Especial',
    rating: 4.95,
    totalTrips: 1420,
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    verified: true,
    currentLocationName: 'Av. Ho Chi Minh (a 7 minutos)'
  },
  estimatedDeliveryMinutes: 8,
  trackingStepIndex: 2,
  qrCodeInfo: {
    entity: '00109',
    reference: '928 410 552',
    amountKz: 5300,
    expiresAt: 'Hoje às 10:15',
    qrPayload: 'EMV:00020101021226480014ao.bna.multicaixa0112GASFACIL_ANG520449005303978540453005802AO5916GASFACIL_ANGOLA6006LUANDA62190515GF-LU-883926304A1B2'
  }
};

export const INITIAL_ORDERS_HISTORY: GasOrder[] = [
  SAMPLE_INITIAL_ORDER,
  {
    id: 'ord-77120',
    code: 'GF-LU-77120',
    createdAt: '12 de Outubro de 2026',
    items: [
      {
        product: GAS_PRODUCTS[1], // Pumangol 12kg
        type: 'refill',
        quantity: 2,
        unitPrice: 3000
      }
    ],
    accessories: [],
    subtotal: 6000,
    deliveryFee: 1200,
    totalAmount: 7200,
    station: GAS_STATIONS[1], // Pumangol Talatona
    status: 'delivered',
    paymentMethod: 'qrcode_multicaixa',
    paymentStatus: 'paid',
    deliveryAddress: {
      street: 'Condomínio Palmeiras, Vivenda 18',
      neighborhood: 'Talatona',
      city: 'Luanda',
      reference: 'Próximo à SIAC Talatona'
    },
    courier: {
      id: 'courier-02',
      name: 'Domingos Sebastião',
      phone: '+244 944 555 777',
      plate: 'LD-92-11-FA',
      vehicleModel: 'Carrinha Chana Cargo',
      rating: 4.9,
      totalTrips: 980,
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      verified: true,
      currentLocationName: 'Entregue com sucesso'
    },
    estimatedDeliveryMinutes: 0,
    trackingStepIndex: 4,
    review: {
      rating: 5,
      tags: ['Pontualidade Impecável', 'Testou a Válvula', 'Educado e Atencioso'],
      comment: 'Chegou em 20 minutos! Ajudou a colocar a botija na cozinha e fez o teste da esponja com sabão para verificar se não havia fuga. Serviço excelente!',
      tipAmountKz: 500,
      createdAt: '12 Out 2026'
    }
  },
  {
    id: 'ord-65490',
    code: 'GF-LU-65490',
    createdAt: '24 de Setembro de 2026',
    items: [
      {
        product: GAS_PRODUCTS[0],
        type: 'refill',
        quantity: 1,
        unitPrice: 2800
      }
    ],
    accessories: [
      {
        accessory: GAS_ACCESSORIES[0], // Regulador c/ manometro
        quantity: 1
      }
    ],
    subtotal: 7300,
    deliveryFee: 1000,
    totalAmount: 8300,
    station: GAS_STATIONS[2],
    status: 'delivered',
    paymentMethod: 'qrcode_multicaixa',
    paymentStatus: 'paid',
    deliveryAddress: {
      street: 'Rua Rainha Ginga, Edifício Atlântico',
      neighborhood: 'Maianga',
      city: 'Luanda',
      reference: 'Ao lado do BFA'
    },
    courier: {
      id: 'courier-03',
      name: 'Abel Nsingi',
      phone: '+244 911 333 444',
      plate: 'LD-18-45-CZ',
      vehicleModel: 'Moto Carga Boxer 150',
      rating: 4.88,
      totalTrips: 1120,
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      verified: true,
      currentLocationName: 'Entregue com sucesso'
    },
    estimatedDeliveryMinutes: 0,
    trackingStepIndex: 4,
    review: {
      rating: 5,
      tags: ['Rápido', 'Muito Cuidadoso'],
      comment: 'Muito prático o pagamento por QR Code no Multicaixa Express. Não precisei ir ao banco sacar dinheiro.',
      tipAmountKz: 300,
      createdAt: '24 Set 2026'
    }
  }
];

export const INITIAL_NOTIFICATIONS: PushNotification[] = [
  {
    id: 'notif-1',
    title: '🛵 Entregador em trânsito com o seu gás!',
    body: 'Mateus Kiluanje recolheu a sua Botija Sonangás 12kg no Posto Morro Bento e está a 8 minutos da sua residência.',
    timestamp: 'Há 3 minutos',
    type: 'order',
    read: false,
    orderId: 'ord-88392'
  },
  {
    id: 'notif-2',
    title: '✅ Pagamento QR Code Confirmado',
    body: 'O seu pagamento de 5.300 Kz via Multicaixa Express foi confirmado com sucesso. Recibo emitido.',
    timestamp: 'Há 12 minutos',
    type: 'payment',
    read: false,
    orderId: 'ord-88392'
  },
  {
    id: 'notif-3',
    title: '⛽ Estoque Atualizado nas Bombas',
    body: 'O Posto Pumangol Talatona e Sonangol Morro Bento acabam de receber um novo carregamento de 150 botijas de 12kg.',
    timestamp: 'Hoje às 08:30',
    type: 'station',
    read: true
  },
  {
    id: 'notif-4',
    title: '🛡️ Dica de Segurança GásFácil',
    body: 'Nunca use fósforos ou chamas para testar vazamentos. Nossos estafetas realizam o teste de espuma e sabão gratuitamente na sua entrega.',
    timestamp: 'Ontem',
    type: 'safety',
    read: true
  }
];

export const INITIAL_SUBSCRIPTIONS: import('../types/gas').GasSubscription[] = [
  {
    id: 'sub-alvalade-01',
    status: 'active',
    planName: 'Plano Familiar SempreCheio (Sonangás 12kg)',
    product: GAS_PRODUCTS[0], // Sonangás 12kg
    quantity: 1,
    station: GAS_STATIONS[0], // Morro Bento
    deliveryAddress: {
      street: 'Rua Comandante Gika, Edifício Alvalade Plaza, Apt. 4B',
      neighborhood: 'Alvalade / Maianga',
      city: 'Luanda',
      reference: 'Em frente à Escola Portuguesa, portão azul',
      phone: '+244 923 888 123'
    },
    usageProfile: {
      householdSize: '3-4',
      cookingFrequency: 'diaria',
      estimatedDaysPerBottle: 30
    },
    frequencyDays: 30, // Entrega mensal automática
    preferredTimeSlot: 'morning',
    preferredDayOfWeek: 'Sábado (09h00 - 12h00)',
    nextDeliveryDate: '2026-10-28',
    nextDeliveryDateFormatted: '28 de Outubro de 2026',
    daysRemaining: 13,
    paymentMethod: 'multicaixa_express_auto',
    pricePerCycleKz: 3700, // 2.800 Kz recarga + 900 Kz entrega com 10% desconto de assinante
    deliveryDiscountPct: 10,
    safetyInspectionIncluded: true,
    createdAt: '15 de Julho de 2026',
    totalDeliveriesCompleted: 3,
    lastDeliveryDate: '28 de Setembro de 2026'
  }
];

export const INITIAL_REFERRAL_DATA: import('../types/gas').ReferralProgram = {
  userCode: 'VIZINHO-LU-7749',
  shareUrl: 'https://gasfacil.ao',
  discountPerReferralKz: 1000,
  totalCouponsEarnedKz: 2000,
  completedReferralsCount: 2,
  availableCoupons: ['CUPAO-VIZINHO-1000A', 'CUPAO-VIZINHO-1000B'],
  referredNeighbors: [
    {
      id: 'ref-1',
      neighborName: 'D. Maria Fernandes',
      neighborhood: 'Alvalade Plazza, Apt 2A',
      status: 'completed',
      date: 'Ontem',
      rewardEarnedKz: 1000
    },
    {
      id: 'ref-2',
      neighborName: 'Sr. António Silva',
      neighborhood: 'Maianga (Rua Cdte Stona)',
      status: 'completed',
      date: 'Há 3 dias',
      rewardEarnedKz: 1000
    },
    {
      id: 'ref-3',
      neighborName: 'Eng. Paulo Gaspar',
      neighborhood: 'Talatona (Condomínio Belas)',
      status: 'pending',
      date: 'Hoje',
      rewardEarnedKz: 0
    }
  ]
};

export const INITIAL_USER_ELIGIBILITY: UserEligibilityProfile = {
  isEligible: true,
  beneficiaryName: 'Luís dos Santos',
  email: 'luis.dossantos@ao.g4s.com',
  phone: '+244 924 212 707',
  affiliation: 'G4S Angola • Kasgrown Parcerias Oficiais',
  idNumber: 'BI-004829104LA042',
  cardId: 'GF-ELEG-AO-92421',
  activatedAt: 'Hoje (Homologação Imediata)',
  validUntil: 'Vitalícia com Renovação Anual Automática',
  socialTariffDiscountKz: 500, // Desconto direto na recarga tabelada Sonangol
  freeDeliveryEligible: true, // 100% Isenção de taxa de entrega em toda Luanda
  creditLineApprovedKz: 25000, // Crédito "Gás Já, Paga Depois" pré-aprovado
  priorityDispatch: true, // Despacho VIP sem filas (15 a 25 min)
  partnerCertified: true, // Credenciado como Parceiro / Posto / Operador Oficial
  freeSafetyInsurance: true, // Seguro e inspeção gratuita de vazamentos
  couponsCount: 2
};


