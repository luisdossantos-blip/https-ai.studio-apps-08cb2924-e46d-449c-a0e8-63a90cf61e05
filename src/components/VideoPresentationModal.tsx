import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Flame, 
  ShieldCheck, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Building2, 
  Truck, 
  Smartphone, 
  QrCode, 
  Sparkles, 
  Award,
  Maximize2,
  Minimize2,
  Scale,
  Clock,
  HeartHandshake,
  DollarSign,
  HelpCircle
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface VideoPresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface CinemaScene {
  id: number;
  chapterNumber: string;
  title: string;
  subtitle: string;
  durationSec: number;
  narrationText: string;
  themeColor: string;
  accentColor: string;
  icon: React.ReactNode;
  content: {
    badge: string;
    headline: string;
    bulletPoints: { title: string; desc: string; icon: string }[];
    statBox: { number: string; label: string; sub: string };
    highlightTag: string;
    comparison?: {
      problemLabel: string;
      problemValue: string;
      solutionLabel: string;
      solutionValue: string;
    };
  };
}

export const CINEMA_8_SCENES: CinemaScene[] = [
  {
    id: 1,
    chapterNumber: '01',
    title: 'O Problema Crítico das Filas em Angola',
    subtitle: 'O calvário diário de horas sob o sol escaldante nas bombas de Luanda',
    durationSec: 13,
    narrationText: 'Cena um: O drama crítico das filas em Angola. Milhares de famílias em Luanda enfrentam um autêntico calvário sob o sol causticante, aguardando três a cinco horas nos postos Sonangol e Pumangol. Cidadãos empurram botijas pesadas de doze quilos a pé ou em candongueiros, enfrentando empurrões, cansaço extremo e humilhação na incerteza de conseguir gás.',
    themeColor: 'from-rose-950 via-red-950 to-slate-950',
    accentColor: '#f43f5e',
    icon: <AlertTriangle className="w-6 h-6 text-rose-400" />,
    content: {
      badge: 'Cena 01 • O Sofrimento das Filas',
      headline: 'Filas Intermináveis e o Desespero pela Botija',
      bulletPoints: [
        {
          title: '3 a 5 Horas Perdidas ao Sol',
          desc: 'Trabalhadores e mães de família abandonam as suas obrigações diárias para vigiar a chegada do camião de botijas.',
          icon: '⏳'
        },
        {
          title: 'Esforço Físico Desumano',
          desc: 'Transporte de botijas de 12kg a 25kg na cabeça, braços ou amarradas em candongueiros e táxis lotados.',
          icon: '🚶'
        },
        {
          title: 'Confusão e Incerteza no Pátio',
          desc: 'Aglomerações caóticas, discussões acaloradas e o risco de voltar para casa sem conseguir cozinhar a refeição dos filhos.',
          icon: '🚫'
        }
      ],
      statBox: {
        number: '4.2 Horas',
        label: 'Média de Espera nas Filas',
        sub: 'Relatada por famílias em Luanda nos dias de escassez'
      },
      highlightTag: 'Urgência Social de Resolução Imediata',
      comparison: {
        problemLabel: 'Antes (Filas nas Bombas):',
        problemValue: '3 a 5 horas perdidas sob sol e poeira',
        solutionLabel: 'Com GásFácil:',
        solutionValue: '25 minutos na comodidade de sua casa'
      }
    }
  },
  {
    id: 2,
    chapterNumber: '02',
    title: 'Especulação Criminosa & Mercado Negro',
    subtitle: 'Revendedores informais que triplicam o preço da botija na rua',
    durationSec: 13,
    narrationText: 'Cena dois: A especulação abusiva. Quando o gás acaba nos postos, aproveitadores compram em lotes para revender nos bairros por seis mil a oito mil e quinhentos Kwanzas. Uma sobretaxa desumana de mais de duzentos por cento, além do perigo de botijas adulteradas com água ou com válvulas danificadas.',
    themeColor: 'from-amber-950 via-red-950 to-slate-950',
    accentColor: '#ea580c',
    icon: <DollarSign className="w-6 h-6 text-amber-400" />,
    content: {
      badge: 'Cena 02 • Especulação Abusiva',
      headline: 'O Custo Extorsivo do Mercado Informal',
      bulletPoints: [
        {
          title: 'Preço Triplicado na Rua',
          desc: 'A botija oficial é vendida clandestinamente por 6.500 Kz a 8.500 Kz, sangrando o orçamento dos mais vulneráveis.',
          icon: '💸'
        },
        {
          title: 'Fraude de Peso e Vasilhames',
          desc: 'Risco de adquirir botijas com água no interior, lacres violados ou ferrugem profunda sem inspeção técnica.',
          icon: '⚠️'
        },
        {
          title: 'Falta de Recibo e Garantia',
          desc: 'Nenhuma responsabilidade civil se a botija apresentar defeito de vedação ou risco de explosão.',
          icon: '❌'
        }
      ],
      statBox: {
        number: '+200%',
        label: 'Sobrepreço na Rua',
        sub: 'Especuladores cobram até 8.500 Kz pela botija de 2.800 Kz'
      },
      highlightTag: 'Combate Direto à Exploração Informal',
      comparison: {
        problemLabel: 'Mercado Negro / Informal:',
        problemValue: '6.500 Kz a 8.500 Kz sem qualquer garantia',
        solutionLabel: 'GásFácil Angola:',
        solutionValue: '2.800 Kz Tabelado Oficial Sonangol'
      }
    }
  },
  {
    id: 3,
    chapterNumber: '03',
    title: 'A Aplicação & Preço Tabelado por Lei',
    subtitle: 'Garantia inegociável de 2.800 Kz para a botija Sonangás 12kg',
    durationSec: 13,
    narrationText: 'Cena três: A aplicação GásFácil e a sua garantia inegociável de preço tabelado. A plataforma cumpre com rigor a tabela oficial do Governo e da Sonangol: apenas dois mil e oitocentos Kwanzas pela recarga de doze quilos. Toda a transação é emitida com fatura fiscal eletrónica, assegurando economia de mais de cinco mil Kwanzas a cada pedido.',
    themeColor: 'from-emerald-950 via-teal-950 to-slate-950',
    accentColor: '#10b981',
    icon: <Scale className="w-6 h-6 text-emerald-400" />,
    content: {
      badge: 'Cena 03 • Preço Oficial Garantido',
      headline: 'A Tecnologia em Defesa do Bolso do Cidadão',
      bulletPoints: [
        {
          title: '2.800 Kz Tabelado por Lei',
          desc: 'Preço protegido contra qualquer especulação, calibrado com a tabela oficial Sonangol e Governo.',
          icon: '⚖️'
        },
        {
          title: 'Transparência de Ponta a Ponta',
          desc: 'Taxa fixa de entrega de 1.000 Kz discriminada claramente sem surpresas ou taxas ocultas.',
          icon: '🔍'
        },
        {
          title: 'Fatura-Recibo Fiscal Eletrónica',
          desc: 'Comprovativo legal com NIF da empresa e identificação do posto emissor para sua segurança contábil.',
          icon: '🧾'
        }
      ],
      statBox: {
        number: '2.800 Kz',
        label: 'Preço Oficial Tabelado 12kg',
        sub: 'Economia imediata de até 5.700 Kz por troca de botija'
      },
      highlightTag: 'Respeito à Legislação Angolana',
      comparison: {
        problemLabel: 'Preço nas Esquinas:',
        problemValue: '7.500 Kz a 8.500 Kz',
        solutionLabel: 'GásFácil Tabelado:',
        solutionValue: '2.800 Kz fixo + 1.000 Kz de entrega'
      }
    }
  },
  {
    id: 4,
    chapterNumber: '04',
    title: 'Importância Social & Dignidade Humana',
    subtitle: 'Inclusão de idosos, mães com bebés e famílias sem viatura',
    durationSec: 13,
    narrationText: 'Cena quatro: A profunda importância social da solução. A GásFácil devolve a dignidade ao cidadão angolano. Idosos, mães com recém-nascidos no colo e famílias que não têm carro particular não precisam mais arrastar botijas pesadas de ferro. O estafeta sobe as escadas, coloca a botija no lugar e deixa a cozinha pronta a funcionar.',
    themeColor: 'from-amber-950 via-orange-950 to-slate-950',
    accentColor: '#f59e0b',
    icon: <HeartHandshake className="w-6 h-6 text-amber-400" />,
    content: {
      badge: 'Cena 04 • Impacto Social & Humano',
      headline: 'Dignidade, Inclusão e Alívio para as Mães de Angola',
      bulletPoints: [
        {
          title: 'Fim do Esforço Físico Pesado',
          desc: 'Elimina lesões na coluna e exaustão física ao transportar 25kg de aço e gás pelas ruas de Luanda.',
          icon: '💪'
        },
        {
          title: 'Acessibilidade Plena para Idosos',
          desc: 'Pessoas da terceira idade recebem a botija na cozinha com total cordialidade e respeito.',
          icon: '👵'
        },
        {
          title: 'Segurança Alimentar Garantida',
          desc: 'Nenhuma família fica sem almoço ou jantar por falta de tempo ou meio de transporte para buscar gás.',
          icon: '🍲'
        }
      ],
      statBox: {
        number: '100%',
        label: 'Entrega na Porta & Cozinha',
        sub: 'Assistência completa para colocar a botija no fogão'
      },
      highlightTag: 'Inclusão para Todas as Classes Sociais'
    }
  },
  {
    id: 5,
    chapterNumber: '05',
    title: 'Localizador GPS de Bombas Sonangol & Pumangol',
    subtitle: 'Estoque de botijas em tempo real em todos os postos de Luanda',
    durationSec: 13,
    narrationText: 'Cena cinco: Localizador inteligente de bombas Sonangol e Pumangol. Através de sensores e sincronização de estoque, o aplicativo mostra exatamente em que posto existem botijas de seis, doze ou cinquenta quilos disponíveis no momento. Morro Bento, Talatona, Maianga, Kilamba, Cazenga ou Viana. O cliente nunca mais dá viagens perdidas.',
    themeColor: 'from-blue-950 via-indigo-950 to-slate-950',
    accentColor: '#3b82f6',
    icon: <Building2 className="w-6 h-6 text-blue-400" />,
    content: {
      badge: 'Cena 05 • Localizador Oficial',
      headline: 'Fim das Viagens Perdidas às Bombas Vazia',
      bulletPoints: [
        {
          title: 'Estoque Auditado em Tempo Real',
          desc: 'Saiba o número exato de botijas de 12kg, 6kg e 50kg disponíveis em cada bomba antes de fazer o pedido.',
          icon: '📊'
        },
        {
          title: 'Postos Sonangol & Pumangol',
          desc: 'Filtro detalhado por bandeiras oficiais e postos com funcionamento vinte e quatro horas.',
          icon: '⛽'
        },
        {
          title: 'Cálculo de Distância Satélite',
          desc: 'O sistema aloca automaticamente a bomba mais próxima para entregar a botija em tempo recorde.',
          icon: '📡'
        }
      ],
      statBox: {
        number: '0 Viagens',
        label: 'Perdidas à Procura de Gás',
        sub: 'Estoque garantido antes do despacho do estafeta'
      },
      highlightTag: 'Rede Conectada em Tempo Real'
    }
  },
  {
    id: 6,
    chapterNumber: '06',
    title: 'Pagamento Seguro por QR Code Multicaixa Express',
    subtitle: 'Transação sem dinheiro físico, protegida contra furtos e notas falsas',
    durationSec: 13,
    narrationText: 'Cena seis: Pagamento seguro por QR Code Multicaixa Express e GPO. O cliente não precisa correr a um caixa automático nem carregar dinheiro vivo na rua. Basta apontar a câmara do telemóvel para o código QR na tela e em três segundos a transação é confirmada pelo Banco Nacional de Angola e pela EMIS.',
    themeColor: 'from-orange-950 via-amber-950 to-slate-950',
    accentColor: '#ea580c',
    icon: <QrCode className="w-6 h-6 text-orange-400" />,
    content: {
      badge: 'Cena 06 • Pagamento Digital EMIS',
      headline: 'Agilidade e Proteção com Multicaixa Express',
      bulletPoints: [
        {
          title: 'Confirmação em 3 Segundos',
          desc: 'Código QR dinâmico padrão EMV com validação imediata e liquidação bancária automática.',
          icon: '⚡'
        },
        {
          title: 'Proteção Total Contra Furtos',
          desc: 'Nem o cliente nem o motociclista precisam manusear grandes quantias de notas nas vias públicas.',
          icon: '🛡️'
        },
        {
          title: 'Zero Risco de Notas Falsas',
          desc: 'Transação cem por cento digital e transparente entre a conta bancária do cliente e o posto oficial.',
          icon: '🔒'
        }
      ],
      statBox: {
        number: '3 Segundos',
        label: 'Para Validar o Pagamento',
        sub: 'Pelo aplicativo Multicaixa Express'
      },
      highlightTag: 'Segurança Financeira para os Dois Lados'
    }
  },
  {
    id: 7,
    chapterNumber: '07',
    title: 'Segurança Doméstica & Teste de Fuga Grátis',
    subtitle: 'Verificação técnica na cozinha para prevenir incêndios e explosões',
    durationSec: 13,
    narrationText: 'Cena sete: Segurança doméstica e teste de fuga na cozinha. Vazamentos de gás são causas frequentes de incêndios fatais em Luanda. Todos os estafetas da GásFácil realizam obrigatoriamente o teste de espuma e água e inspecionam o manómetro e a borracha reguladora sem qualquer custo adicional para a família.',
    themeColor: 'from-emerald-950 via-green-950 to-slate-950',
    accentColor: '#22c55e',
    icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
    content: {
      badge: 'Cena 07 • Proteção da Família',
      headline: 'Zero Acidentes: Instalação e Teste Gratuito',
      bulletPoints: [
        {
          title: 'Teste de Espuma na Válvula',
          desc: 'O estafeta aplica a solução de sabão na vedação da botija para comprovar a estanquicidade total.',
          icon: '🧼'
        },
        {
          title: 'Inspeção do Regulador & Abraçadeiras',
          desc: 'Avaliação técnica do prazo de validade da mangueira e integridade das conexões metálicas.',
          icon: '🔧'
        },
        {
          title: 'Orientações em Caso de Emergência',
          desc: 'Instrução verbal ao cliente para ventilação e corte imediato do fluxo se houver qualquer anomalia.',
          icon: '🚨'
        }
      ],
      statBox: {
        number: '0 Sinistros',
        label: 'Meta de Fuga Zero',
        sub: 'Com o teste de instalação certificado na entrega'
      },
      highlightTag: 'Compromisso com a Vida e o Lar'
    }
  },
  {
    id: 8,
    chapterNumber: '08',
    title: 'Emprego Digno para Jovens & Bombas Descongestionadas',
    subtitle: 'Renda formal para os estafetas e pátios das bombas organizados',
    durationSec: 14,
    narrationText: 'Cena oito: Geração de emprego digno e parceria com os postos. A GásFácil formaliza o trabalho dos jovens motociclistas de Angola com remuneração justa por corrida e cem por cento das gorjetas do app. Ao mesmo tempo, os postos Sonangol e Pumangol eliminam tumultos no pátio e aumentam as suas vendas de botijas com prestação de contas auditada. GásFácil Angola: a revolução que o nosso país precisava!',
    themeColor: 'from-amber-950 via-slate-900 to-slate-950',
    accentColor: '#f59e0b',
    icon: <Award className="w-6 h-6 text-amber-400" />,
    content: {
      badge: 'Cena 08 • Impacto Econômico & Futuro',
      headline: 'Emprego, Sustentabilidade e Organização Nacional',
      bulletPoints: [
        {
          title: 'Renda Digna para a Juventude',
          desc: 'Centenas de postos de trabalho gerados para motociclistas angolanos com seguro e equipamento profissional.',
          icon: '🛵'
        },
        {
          title: 'Postos de Combustível Tranquilos',
          desc: 'Fim das brigas, invasões de pátio e reclamações de clientes nas bombas Sonangol e Pumangol.',
          icon: '⛽'
        },
        {
          title: 'Gorjetas 100% Repassadas',
          desc: 'O reconhecimento do cliente pela pontualidade cai diretamente na conta bancária do entregador.',
          icon: '⭐'
        }
      ],
      statBox: {
        number: '+1.400',
        label: 'Entregas Realizadas com Sucesso',
        sub: 'Avaliação média de 4.95 estrelas em Luanda'
      },
      highlightTag: 'Transformando Angola com Tecnologia e Amor à Pátria'
    }
  }
];

export const VideoPresentationModal: React.FC<VideoPresentationModalProps> = ({
  isOpen,
  onClose
}) => {
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showChaptersMenu, setShowChaptersMenu] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const scenes = CINEMA_8_SCENES;
  const currentScene = scenes[currentSceneIdx];

  // Auto progression & narration
  useEffect(() => {
    if (!isOpen) {
      soundManager.stopSpeech();
      return;
    }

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
  }, [isOpen, currentSceneIdx, isPlaying, isAudioMuted]);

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
    setShowChaptersMenu(false);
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className={`bg-slate-950 text-white rounded-3xl border border-amber-500/30 shadow-2xl overflow-hidden flex flex-col relative transition-all duration-300 ${
          isFullscreen 
            ? 'w-full h-full max-w-none max-h-none rounded-none' 
            : 'max-w-5xl w-full max-h-[96vh]'
        }`}
      >
        {/* Top Cinema Player Bar */}
        <div className="p-3.5 sm:p-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between z-20">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/25">
              <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-extrabold tracking-wider text-amber-400">
                  Player Cinematográfico • 8 Demonstrações do Serviço
                </span>
                <span className="px-1.5 py-0.2 bg-red-500/20 text-red-400 border border-red-500/30 rounded text-[10px] font-bold">
                  DOCUMENTÁRIO HD
                </span>
              </div>
              <h3 className="font-extrabold text-sm sm:text-base text-white truncate max-w-sm sm:max-w-xl">
                Cena {currentScene.chapterNumber}: {currentScene.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Chapters Drawer Trigger */}
            <button
              onClick={() => setShowChaptersMenu(!showChaptersMenu)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs border border-slate-700 transition-all cursor-pointer flex items-center space-x-1"
            >
              <span>Capítulos (1-8)</span>
            </button>

            {/* Audio Toggle */}
            <button
              onClick={() => setIsAudioMuted(!isAudioMuted)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isAudioMuted
                  ? 'bg-slate-800 text-slate-400 border-slate-700'
                  : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
              }`}
              title={isAudioMuted ? 'Ativar Narração por Voz' : 'Silenciar Narração'}
            >
              {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer hidden sm:block"
              title={isFullscreen ? 'Sair de Ecrã Completo' : 'Ecrã Completo'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close Button */}
            <button
              onClick={() => {
                soundManager.stopSpeech();
                onClose();
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Chapters Dropdown Drawer */}
        {showChaptersMenu && (
          <div className="absolute top-16 right-4 z-40 bg-slate-900/98 backdrop-blur-xl border border-slate-700 rounded-2xl p-3 shadow-2xl w-80 max-h-96 overflow-y-auto space-y-1.5 text-xs animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 font-bold text-amber-400">
              <span>Selecione uma Demonstração (8 Cenas):</span>
              <button onClick={() => setShowChaptersMenu(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            {scenes.map((sc, i) => (
              <div
                key={sc.id}
                onClick={() => handleSelectScene(i)}
                className={`p-2.5 rounded-xl cursor-pointer transition-all flex items-center space-x-2.5 ${
                  i === currentSceneIdx
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'hover:bg-slate-800 text-slate-300'
                }`}
              >
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black ${i === currentSceneIdx ? 'bg-slate-950 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>
                  {sc.chapterNumber}
                </span>
                <span className="truncate flex-1">{sc.title}</span>
              </div>
            ))}
          </div>
        )}

        {/* Cinematic Main Screen Area */}
        <div className={`p-5 sm:p-8 flex-1 overflow-y-auto bg-gradient-to-b ${currentScene.themeColor} relative transition-all duration-700`}>
          {/* Subtle Dynamic Ambient Lighting */}
          <div 
            className="absolute top-10 right-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20 transition-all duration-700"
            style={{ backgroundColor: currentScene.accentColor }}
          />

          {/* Top Badge & Chapter Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 relative z-10">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold text-amber-300 border border-white/15">
              {currentScene.icon}
              <span>{currentScene.content.badge}</span>
            </div>

            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded-md bg-black/40 border border-white/10 text-amber-400 font-bold">
                Capítulo {currentScene.chapterNumber} de 08
              </span>
              <span className="text-slate-400 hidden sm:inline">
                {currentScene.durationSec}s por cena
              </span>
            </div>
          </div>

          {/* Headline & Subtitle */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight relative z-10">
            {currentScene.content.headline}
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-3xl leading-relaxed relative z-10">
            {currentScene.subtitle}
          </p>

          {/* Dynamic Scene Cards (3 Pillars) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 my-6 relative z-10">
            {currentScene.content.bulletPoints.map((point, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-amber-500/50 transition-all flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="text-2xl mb-2">{point.icon}</div>
                  <h4 className="font-bold text-white text-sm">
                    {point.title}
                  </h4>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {point.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Comparison Bar (Crucial for demonstrating Before vs After, Fila vs Preço Tabelado) */}
          {currentScene.content.comparison && (
            <div className="mb-5 p-4 rounded-2xl bg-black/40 border border-amber-500/30 backdrop-blur-md grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-800/40">
                <span className="text-[10px] uppercase font-bold text-red-400 block">
                  {currentScene.content.comparison.problemLabel}
                </span>
                <span className="text-sm font-extrabold text-red-200 mt-0.5 block">
                  ❌ {currentScene.content.comparison.problemValue}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/40">
                <span className="text-[10px] uppercase font-bold text-emerald-400 block">
                  {currentScene.content.comparison.solutionLabel}
                </span>
                <span className="text-sm font-extrabold text-emerald-200 mt-0.5 block">
                  ✅ {currentScene.content.comparison.solutionValue}
                </span>
              </div>
            </div>
          )}

          {/* Key Metric Stat Box & Tag */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10 shadow-xl">
            <div className="flex items-center space-x-4">
              <div className="text-3xl sm:text-4xl font-black text-amber-400 font-mono">
                {currentScene.content.statBox.number}
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-white">
                  {currentScene.content.statBox.label}
                </div>
                <div className="text-[11px] text-slate-400">
                  {currentScene.content.statBox.sub}
                </div>
              </div>
            </div>

            <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{currentScene.content.highlightTag}</span>
            </div>
          </div>

          {/* Subtitles Box (Cinema Style with Narrator prompt) */}
          <div className="mt-4 p-3 bg-black/70 rounded-xl border border-white/10 text-xs sm:text-sm text-amber-200/95 leading-relaxed text-center font-medium shadow-inner relative z-10">
            🎙️ <span className="italic">"{currentScene.narrationText}"</span>
          </div>
        </div>

        {/* Video Scrubber & Playback Controls */}
        <div className="p-4 sm:p-5 bg-slate-900 border-t border-slate-800 space-y-3 z-20">
          {/* Progress Bar with Scene Chapters (All 8 Scenes) */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 h-2.5">
              {scenes.map((sc, idx) => (
                <div
                  key={sc.id}
                  onClick={() => handleSelectScene(idx)}
                  className="flex-1 h-full bg-slate-800 rounded-full overflow-hidden cursor-pointer relative group transition-all"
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
                  {/* Hover tooltip */}
                  <span className="hidden group-hover:block absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-lg whitespace-nowrap z-30 border border-slate-700">
                    {sc.chapterNumber}. {sc.title}
                  </span>
                </div>
              ))}
            </div>

            {/* Labels below scrubber */}
            <div className="flex justify-between items-center text-[11px] text-slate-400 px-0.5">
              <span className="font-semibold text-slate-300">
                Cena {currentScene.chapterNumber}/08: <strong className="text-amber-400">{currentScene.title}</strong>
              </span>
              <span className="font-mono text-slate-400">
                {Math.round((progress / 100) * currentScene.durationSec)}s / {currentScene.durationSec}s
              </span>
            </div>
          </div>

          {/* Interactive Playback Control Buttons */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrevScene}
                disabled={currentSceneIdx === 0}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white transition-all cursor-pointer"
                title="Cena Anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-xs flex items-center space-x-1.5 shadow-md shadow-amber-500/25 transition-all cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950" />}
                <span>{isPlaying ? 'Pausar' : 'Reproduzir'}</span>
              </button>

              <button
                onClick={handleNextScene}
                disabled={currentSceneIdx === scenes.length - 1}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white transition-all cursor-pointer"
                title="Próxima Cena"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={handleRestart}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                title="Reiniciar Apresentação (Cena 1)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Scene Buttons */}
            <div className="hidden lg:flex items-center space-x-1">
              {scenes.map((sc, i) => (
                <button
                  key={sc.id}
                  onClick={() => handleSelectScene(i)}
                  className={`w-7 h-7 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                    i === currentSceneIdx
                      ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-500/30'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                  }`}
                  title={sc.title}
                >
                  {sc.chapterNumber}
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Sonangol • Pumangol Oficial</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
