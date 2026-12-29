import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Wind, 
  Flame, 
  LightbulbOff, 
  PhoneCall, 
  CheckCircle2, 
  HelpCircle, 
  Droplets, 
  Sparkles, 
  FileCheck,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface SafetyTipsSectionProps {
  onOpenSupportChat?: () => void;
}

export const SafetyTipsSection: React.FC<SafetyTipsSectionProps> = ({ onOpenSupportChat }) => {
  const [activeTab, setActiveTab] = useState<'lacre' | 'cheiro' | 'instalacao'>('cheiro');
  const [expandedEmergency, setExpandedEmergency] = useState(true);

  return (
    <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shadow-sm">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-extrabold tracking-wider bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 px-2 py-0.5 rounded-full border border-rose-300 dark:border-rose-800">
                Prevenção de Acidentes
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">• Padrão Nacional ARSEG</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5 tracking-tight">
              Dicas de Segurança com Gás Doméstico
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Orientações essenciais para proteger a sua família contra fugas, incêndios e botijas adulteradas.
            </p>
          </div>
        </div>

        {/* Emergency Call Hotline Button */}
        <div className="flex items-center space-x-2">
          <a
            href="tel:115"
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-extrabold rounded-xl text-xs flex items-center space-x-1.5 shadow-md shadow-rose-600/20 transition-all cursor-pointer"
            title="Ligar para o Serviço de Protecção Civil e Bombeiros de Angola"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Bombeiros: 115</span>
          </a>
          {onOpenSupportChat && (
            <button
              onClick={onOpenSupportChat}
              className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold rounded-xl text-xs flex items-center space-x-1 transition-all cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
              <span>Dúvida Rápida</span>
            </button>
          )}
        </div>
      </div>

      {/* Segmented Tab Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700/60 text-xs font-bold">
        <button
          onClick={() => setActiveTab('cheiro')}
          className={`py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer ${
            activeTab === 'cheiro'
              ? 'bg-rose-600 text-white shadow-md font-extrabold'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Sentiu Cheiro a Gás? O que Fazer</span>
        </button>

        <button
          onClick={() => setActiveTab('lacre')}
          className={`py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer ${
            activeTab === 'lacre'
              ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Como Verificar o Lacre Oficial</span>
        </button>

        <button
          onClick={() => setActiveTab('instalacao')}
          className={`py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer ${
            activeTab === 'instalacao'
              ? 'bg-emerald-600 text-white shadow-md font-extrabold'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <Droplets className="w-4 h-4" />
          <span>Teste de Espuma com Sabão</span>
        </button>
      </div>

      {/* Tab 1 Content: Sentiu Cheiro a Gás (Procedimentos Imediatos) */}
      {activeTab === 'cheiro' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-4 bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-200 dark:border-rose-900/50 flex items-start space-x-3 text-xs text-rose-900 dark:text-rose-200">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-sm font-black block">
                ATENÇÃO: O gás butano/propano é mais pesado que o ar e acumula-se rente ao chão.
              </strong>
              <span>
                Se notar o odor característico (adicionado intencionalmente para alerta), execute de imediato os 4 passos de emergência abaixo:
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Step 1 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-black text-lg">
                1
              </div>
              <div className="flex items-center space-x-1.5 text-rose-600 dark:text-rose-400 text-xs font-black">
                <Flame className="w-4 h-4" />
                <span>NÃO Acenda Chamas</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Nunca acenda fósforos, isqueiros, velas, cigarros ou o próprio fogão. Qualquer pequena chama pode desencadear uma explosão.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-lg">
                2
              </div>
              <div className="flex items-center space-x-1.5 text-amber-600 dark:text-amber-400 text-xs font-black">
                <LightbulbOff className="w-4 h-4" />
                <span>NÃO Toque em Interruptores</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Não ligue nem desligue interruptores de luz, tomadas ou aparelhos elétricos. A faísca elétrica interna do interruptor é suficiente para ignição.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center font-black text-lg">
                3
              </div>
              <div className="flex items-center space-x-1.5 text-sky-600 dark:text-sky-400 text-xs font-black">
                <Wind className="w-4 h-4" />
                <span>Abra Portas e Janelas</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Crie ventilação cruzada imediata para que a corrente de ar expulse o gás acumulado do interior da casa para o exterior.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-lg">
                4
              </div>
              <div className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-black">
                <ShieldCheck className="w-4 h-4" />
                <span>Feche o Registro Geral</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Gire a alavanca do regulador de gás para a posição horizontal fechada e, se possível, retire a botija com cuidado para o quintal arejado.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2 Content: Verificação do Lacre e Botija Original */}
      {activeTab === 'lacre' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-900/50 flex items-start space-x-3 text-xs text-amber-900 dark:text-amber-200">
            <FileCheck className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-sm font-black block">
                Como Reconhecer uma Botija Oficial Sonangol ou Pumangol
              </strong>
              <span>
                Mercados informais e revendedores clandestinos costumam comercializar botijas sem lacre, com peso adulterado ou válvulas enferrujadas.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-black text-sm">
                🏷️
              </div>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                1. Lacre Plástico Termo-Encolhível
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                A válvula deve conter um lacre plástico intacto com o logotipo gravado da <strong>Sonangás</strong> ou <strong>Pumangol</strong>. Não aceite botijas com o lacre rompido, cortado ou colado com fita adesiva.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-black text-sm">
                ⚖️
              </div>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                2. Tara e Peso Oficial Gravado no Aço
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                No aro superior da botija deve constar a gravação profunda da tara (peso do vasilhame vazio em kg) e prazo de requalificação. O peso total deve ser a tara + exatamente 12kg de gás liquefeito.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center font-black text-sm">
                🔘
              </div>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                3. Anel de Borracha (O-Ring) da Válvula
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Ao retirar o lacre, observe o anel de borracha preto no interior da válvula. Ele deve estar macio, sem cortes e sem deformações. Se estiver danificado, o estafeta do GásFácil troca o anel na hora.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3 Content: Teste da Esponja com Água e Sabão */}
      {activeTab === 'instalacao' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 flex items-start space-x-3 text-xs text-emerald-900 dark:text-emerald-200">
            <Droplets className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-sm font-black block">
                O Único Teste Seguro e Recomendado pelo Corpo de Bombeiros
              </strong>
              <span>
                Nossos entregadores realizam este teste gratuitamente na sua cozinha em todas as entregas!
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-black text-sm">
                1
              </div>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                Prepare a Espuma de Sabão
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Num recipiente pequeno com um pouco de água e detergente líquido da loiça, faça bastante espuma densa com uma esponja macia.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-black text-sm">
                2
              </div>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                Aplique na Junção do Regulador
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Com o registro aberto, passe a espuma generosamente ao redor da conexão entre a botija e a válvula do regulador, bem como nas abraçadeiras da mangueira.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-black text-sm">
                3
              </div>
              <h5 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm">
                Interprete o Resultado
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                • <strong>Se a espuma ficar parada:</strong> Conexão perfeita e estanque! Pode cozinhar com total segurança.<br />
                • <strong>Se formarem bolhas que crescem:</strong> Há fuga de gás! Feche o registro imediatamente e aperte a conexão.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Free Inspection Guarantee Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent dark:from-slate-800 dark:to-slate-900 border border-amber-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span className="text-slate-700 dark:text-slate-300">
            <strong>Garantia GásFácil:</strong> Todos os estafetas levam solução de teste e realizam a verificação de fuga na sua cozinha sem cobrar nada a mais.
          </span>
        </div>
        <div className="flex items-center space-x-2 text-[11px] font-bold text-amber-700 dark:text-amber-400 flex-shrink-0">
          <span>Segurança 100% Auditada</span>
        </div>
      </div>
    </section>
  );
};
