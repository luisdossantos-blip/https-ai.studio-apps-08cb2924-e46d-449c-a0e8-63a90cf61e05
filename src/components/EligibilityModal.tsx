import React, { useState } from 'react';
import { UserEligibilityProfile } from '../types/gas';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles, 
  Award, 
  CreditCard, 
  Truck, 
  Flame, 
  Clock, 
  Volume2, 
  Copy, 
  Check, 
  X, 
  ExternalLink,
  QrCode,
  Building2,
  Phone,
  Mail,
  UserCheck,
  Zap,
  Lock
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface EligibilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  eligibility: UserEligibilityProfile;
  onToggleEligibility: () => void;
  onOrderWithBenefits: () => void;
}

export const EligibilityModal: React.FC<EligibilityModalProps> = ({
  isOpen,
  onClose,
  eligibility,
  onToggleEligibility,
  onOrderWithBenefits
}) => {
  const [copiedKey, setCopiedKey] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!isOpen) return null;

  const handleCopyKey = () => {
    navigator.clipboard.writeText(eligibility.cardId);
    setCopiedKey(true);
    soundManager.playNotificationSound();
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const speakEligibilityStatus = () => {
    setIsSpeaking(true);
    const text = eligibility.isEligible
      ? `Atenção: Luís dos Santos, confirmamos que você está 100% elegível no GásFácil Angola! Benefícios ativos: taxa de entrega totalmente gratuita, preço com tarifa social subsidiada na botija Sonangás, crédito pré-aprovado de 25.000 Kwanzas e despacho prioritário express.`
      : `Seu status atual está como não-elegível. Clique no botão de ativação para homologar o seu perfil imediatamente.`;

    soundManager.speakNarration(text);
    setTimeout(() => setIsSpeaking(false), 8000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border border-amber-300 dark:border-amber-700/60 shadow-2xl overflow-hidden max-h-[94vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-5 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-slate-950 flex items-center justify-between shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-slate-950 text-amber-400 flex items-center justify-center shadow-lg font-black">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] uppercase font-black tracking-wider bg-slate-950/20 text-slate-950 px-2 py-0.5 rounded-full border border-slate-950/20">
                  Homologação Nacional
                </span>
                <span className="text-[10px] font-bold text-amber-950">Gás Doméstico & Parcerias</span>
              </div>
              <h3 className="font-black text-base sm:text-lg text-slate-950 leading-tight">
                Certificado & Cartão Digital de Cidadão / Parceiro Elegível
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-950/10 hover:bg-slate-950/20 text-slate-950 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Status Announcement Banner */}
          <div className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            eligibility.isEligible
              ? 'bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-amber-500/10 border-emerald-400 dark:border-emerald-600/60'
              : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
          }`}>
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold ${
                eligibility.isEligible
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                  : 'bg-rose-500 text-white'
              }`}>
                {eligibility.isEligible ? <CheckCircle2 className="w-6 h-6 stroke-[2.5]" /> : <Lock className="w-6 h-6" />}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    {eligibility.isEligible
                      ? 'Parabéns! Você está 100% ELEGÍVEL & HOMOLOGADO'
                      : 'Perfil Temporariamente Não-Elegível'}
                  </h4>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    eligibility.isEligible
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {eligibility.isEligible ? 'ATIVO' : 'PENDENTE'}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-xs mt-1 leading-relaxed">
                  {eligibility.isEligible
                    ? 'O seu registo foi validado pelo sistema central. Os 6 benefícios de preço social, taxa de entrega gratuita e crédito pré-aprovado estão desbloqueados.'
                    : 'Ative a sua elegibilidade para desbloquear frete grátis, descontos subsidiados e crédito de gás.'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 flex-shrink-0">
              <button
                onClick={speakEligibilityStatus}
                className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
                title="Ouvir certificação por voz"
              >
                <Volume2 className={`w-4 h-4 text-amber-500 ${isSpeaking ? 'animate-pulse' : ''}`} />
                <span>Ouvir</span>
              </button>
              <button
                onClick={onToggleEligibility}
                className={`px-3.5 py-2 font-bold rounded-xl text-xs transition-all cursor-pointer shadow-sm ${
                  eligibility.isEligible
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-black'
                }`}
              >
                {eligibility.isEligible ? 'Alternar Estado' : 'Tornar-me Elegível Agora'}
              </button>
            </div>
          </div>

          {/* Holographic Digital Credential Card */}
          <div className="relative rounded-3xl p-6 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950 text-white border-2 border-amber-500/50 shadow-2xl shadow-amber-500/10">
            {/* Shimmer Ambient Glow */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />

            {/* Card Top Branding */}
            <div className="flex items-center justify-between pb-4 border-b border-amber-500/30">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
                  <Flame className="w-5 h-5 fill-slate-950" />
                </div>
                <div>
                  <span className="text-base font-black tracking-tight text-white flex items-center space-x-1">
                    <span>GásFácil<span className="text-amber-400">.ao</span></span>
                    <span className="text-[10px] font-bold text-amber-400 border border-amber-400/40 px-1 py-0.2 rounded">
                      VIP CARD
                    </span>
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-amber-300/80 block">
                    República de Angola • Cartão Oficial de Elegibilidade
                  </span>
                </div>
              </div>

              {/* Status Pill */}
              <div className="flex items-center space-x-1.5 bg-emerald-500/20 border border-emerald-400/50 px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="font-black text-[10px] uppercase text-emerald-300 tracking-wider">
                  {eligibility.isEligible ? 'Elegível & Homologado' : 'Aguardando Ativação'}
                </span>
              </div>
            </div>

            {/* Beneficiary Details */}
            <div className="py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Beneficiário / Titular
                </span>
                <span className="text-base sm:text-lg font-black text-white block mt-0.5">
                  {eligibility.beneficiaryName}
                </span>
                <div className="flex items-center space-x-2 text-slate-300 text-[11px] mt-1">
                  <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>{eligibility.idNumber}</span>
                </div>
                <div className="flex items-center space-x-2 text-amber-300 font-semibold text-[11px] mt-1">
                  <Building2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>{eligibility.affiliation}</span>
                </div>
              </div>

              <div className="sm:text-right flex flex-col sm:items-end justify-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Chave do Beneficiário
                </span>
                <div className="flex items-center sm:justify-end space-x-1.5 mt-0.5">
                  <span className="font-mono font-black text-amber-400 text-sm tracking-wider">
                    {eligibility.cardId}
                  </span>
                  <button
                    onClick={handleCopyKey}
                    className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
                    title="Copiar Chave Oficial"
                  >
                    {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Emitido: {eligibility.activatedAt}
                </span>
                <span className="text-[10px] text-emerald-400 font-medium">
                  {eligibility.validUntil}
                </span>
              </div>
            </div>

            {/* Bottom Card Strip with QR Code Stamp */}
            <div className="pt-4 border-t border-amber-500/30 flex items-center justify-between text-[11px]">
              <div className="flex items-center space-x-3">
                {/* SVG Mini QR Code */}
                <div className="w-12 h-12 bg-white p-1 rounded-xl shadow-inner flex items-center justify-center">
                  <svg className="w-full h-full text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="2" y="2" width="6" height="6" rx="1" fill="#0f172a" />
                    <rect x="4" y="4" width="2" height="2" fill="#ffffff" />
                    <rect x="16" y="2" width="6" height="6" rx="1" fill="#0f172a" />
                    <rect x="18" y="4" width="2" height="2" fill="#ffffff" />
                    <rect x="2" y="16" width="6" height="6" rx="1" fill="#0f172a" />
                    <rect x="4" y="18" width="2" height="2" fill="#ffffff" />
                    <rect x="10" y="2" width="2" height="4" fill="#0f172a" />
                    <rect x="10" y="8" width="4" height="2" fill="#0f172a" />
                    <rect x="2" y="10" width="4" height="2" fill="#0f172a" />
                    <rect x="16" y="10" width="6" height="2" fill="#0f172a" />
                    <rect x="10" y="14" width="2" height="4" fill="#0f172a" />
                    <rect x="14" y="14" width="4" height="2" fill="#0f172a" />
                    <rect x="10" y="20" width="4" height="2" fill="#0f172a" />
                    <rect x="18" y="18" width="4" height="4" rx="1" fill="#0f172a" />
                  </svg>
                </div>
                <div>
                  <span className="font-bold text-white block">Validação Ótica Oficial</span>
                  <span className="text-[10px] text-slate-400">
                    Compatível com terminais Sonangol, Pumangol & Multicaixa
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-amber-400 block">Crédito Aprovado</span>
                <span className="font-mono font-black text-emerald-400 text-sm">
                  {eligibility.creditLineApprovedKz.toLocaleString('pt-AO')} Kz
                </span>
              </div>
            </div>
          </div>

          {/* The 6 Active Perks Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Os 6 Benefícios Exclusivos da sua Elegibilidade</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Perk 1: Free Delivery */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-start space-x-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-black text-slate-900 dark:text-white">Taxa de Entrega ZERO</span>
                    <span className="text-[9px] font-black bg-emerald-500 text-white px-1.5 py-0.2 rounded">GRÁTIS</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                    Poupança de 1.000 Kz em cada encomenda. Entregas grátis em toda Luanda sem valor mínimo.
                  </p>
                </div>
              </div>

              {/* Perk 2: Social Tariff */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-start space-x-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0 font-bold">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-black text-slate-900 dark:text-white">Tarifa Social Subsidiada</span>
                    <span className="text-[9px] font-black bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded">-500 Kz</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                    Recarga Sonangás 12kg sai a apenas 2.300 Kz (desconto direto na botija tabelada).
                  </p>
                </div>
              </div>

              {/* Perk 3: Credit Line */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-start space-x-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-black text-slate-900 dark:text-white">Crédito "Gás Já, Paga Depois"</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                    Até 25.000 Kz de crédito para emergências. Peça a botija agora e pague a 30 dias via Multicaixa sem juros.
                  </p>
                </div>
              </div>

              {/* Perk 4: Priority Dispatch */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-start space-x-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-black text-slate-900 dark:text-white">Despacho Expresso Prioritário</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                    Fura-filas algorítmico: o estafeta motorizado mais próximo é alocado com entrega garantida em 15-25 min.
                  </p>
                </div>
              </div>

              {/* Perk 5: Official Partnership */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-start space-x-3">
                <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center flex-shrink-0 font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-black text-slate-900 dark:text-white">Homologação de Parceria G4S</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                    Contacto direto com a Direção de Parcerias (+244 924 212 707) para fornecimento empresarial e frotas.
                  </p>
                </div>
              </div>

              {/* Perk 6: Safety Insurance */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-start space-x-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-black text-slate-900 dark:text-white">Seguro Residencial & Vistoria Grátis</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                    Teste de vazamento profissional em cada entrega e garantia de substituição imediata em caso de defeito.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Validação de Elegibilidade Permanente • GásFácil Angola</span>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs transition-all cursor-pointer"
            >
              Fechar
            </button>
            <button
              onClick={() => {
                onClose();
                onOrderWithBenefits();
              }}
              className="flex-1 sm:flex-none px-5 py-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Flame className="w-4 h-4 fill-slate-950" />
              <span>Fazer Pedido com Benefícios Elegíveis</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
