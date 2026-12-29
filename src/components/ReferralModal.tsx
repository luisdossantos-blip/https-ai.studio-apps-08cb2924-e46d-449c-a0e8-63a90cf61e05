import React, { useState } from 'react';
import { 
  ReferralProgram, 
  ReferredNeighbor 
} from '../types/gas';
import { 
  Gift, 
  Copy, 
  Check, 
  Share2, 
  Users, 
  Sparkles, 
  Flame, 
  CheckCircle2, 
  Clock, 
  X, 
  Tag, 
  ArrowRight,
  MessageCircle,
  Smartphone
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface ReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
  referralData: ReferralProgram;
  onSimulateNeighborCompletion: () => void;
  onApplyCouponToCart?: (couponCode: string) => void;
}

export const ReferralModal: React.FC<ReferralModalProps> = ({
  isOpen,
  onClose,
  referralData,
  onSimulateNeighborCompletion,
  onApplyCouponToCart
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [messageVariant, setMessageVariant] = useState<'individual' | 'group'>('individual');

  if (!isOpen) return null;

  const defaultShareUrl = typeof window !== 'undefined' ? window.location.origin : 'https://gasfacil.ao';

  const individualMessage = `Olá vizinho! ⛽ Já não precisas de ficar 3 horas ao sol nas bombas Sonangol/Puma nem carregar a botija pesada às costas! 

O GásFácil Angola entrega a tua botija de gás 12kg à porta ao preço oficial tabelado de 2.800 Kz com teste de vazamento gratuito na cozinha.

Usa o meu código de vizinho 👉 *${referralData.userCode}* e ganhas *1.000 Kz de DESCONTO* no teu primeiro pedido!
Pede agora aqui: ${defaultShareUrl}`;

  const groupMessage = `Vizinhos do nosso bairro/condomínio! 📢
Para quem precisa de trocar a botija de gás doméstico sem enfrentar filas caóticas sob o sol, usem a app GásFácil Angola. Eles entregam na hora e o preço é estritamente tabelado (2.800 Kz Sonangás 12kg).

Com o meu código de vizinho *${referralData.userCode}* todos ganham 1.000 Kz de desconto na primeira entrega: ${defaultShareUrl}`;

  const activeMessage = messageVariant === 'individual' ? individualMessage : groupMessage;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralData.userCode);
    setCopiedCode(true);
    soundManager.playNotificationSound();
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`${defaultShareUrl}?ref=${referralData.userCode}`);
    setCopiedLink(true);
    soundManager.playNotificationSound();
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const openWhatsApp = () => {
    const encodedText = encodeURIComponent(activeMessage);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
    soundManager.playSuccessChime();
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center font-black">
              <Gift className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-200 block">
                Programa Vizinho Amigo GásFácil
              </span>
              <h3 className="font-black text-base sm:text-lg">
                Indique um Vizinho & Ganhem Ambos 1.000 Kz no Gás!
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Explanation Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent dark:from-emerald-950/40 dark:to-slate-900 border border-emerald-300 dark:border-emerald-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                Como Funciona a Bonificação Dupla:
              </h4>
              <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                1. Você partilha o seu código com um vizinho ou no grupo do condomínio/bairro.<br />
                2. O vizinho ganha <strong>1.000 Kz de desconto</strong> no seu primeiro pedido de botija.<br />
                3. Assim que a entrega do vizinho for concluída, você ganha automaticamente um <strong>Cupão de 1.000 Kz de desconto</strong> para a sua próxima recarga!
              </p>
            </div>
            <div className="text-center sm:text-right flex-shrink-0 bg-white dark:bg-slate-800 p-3 rounded-2xl border border-emerald-200 dark:border-emerald-700/60 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Seu Saldo em Cupões</span>
              <span className="font-mono font-black text-lg text-emerald-600 dark:text-emerald-400 block">
                {referralData.totalCouponsEarnedKz.toLocaleString('pt-AO')} Kz
              </span>
              <span className="text-[10px] text-slate-500">
                {referralData.availableCoupons.length} cupão(ões) disponíveis
              </span>
            </div>
          </div>

          {/* User's Unique Referral Code Box */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-500 text-[11px]">
                Seu Código de Indicação Exclusivo
              </span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Válido em toda Luanda</span>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="flex-1 w-full bg-white dark:bg-slate-900 border-2 border-dashed border-amber-500/60 rounded-xl px-4 py-2.5 flex items-center justify-between">
                <span className="font-mono font-black text-base sm:text-lg text-slate-900 dark:text-white tracking-wider">
                  {referralData.userCode}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="p-1.5 text-amber-600 dark:text-amber-400 hover:text-amber-700 font-bold flex items-center space-x-1 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCode ? 'Copiado!' : 'Copiar Código'}</span>
                </button>
              </div>

              <button
                onClick={handleCopyLink}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
                <span>{copiedLink ? 'Link Copiado!' : 'Copiar Link'}</span>
              </button>
            </div>
          </div>

          {/* WhatsApp Direct Share Section (Prominent) */}
          <div className="p-5 bg-emerald-50/70 dark:bg-emerald-950/20 rounded-2xl border-2 border-emerald-500/40 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                  💬
                </div>
                <div>
                  <h4 className="font-black text-slate-900 dark:text-white text-xs sm:text-sm">
                    Partilhar Mensagem Direta no WhatsApp
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Clique para abrir o WhatsApp com a mensagem pronta a enviar
                  </p>
                </div>
              </div>

              {/* Message format selector */}
              <div className="flex items-center space-x-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-[10px]">
                <button
                  type="button"
                  onClick={() => setMessageVariant('individual')}
                  className={`px-2 py-1 rounded-lg font-bold transition-all ${
                    messageVariant === 'individual'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Para 1 Vizinho
                </button>
                <button
                  type="button"
                  onClick={() => setMessageVariant('group')}
                  className={`px-2 py-1 rounded-lg font-bold transition-all ${
                    messageVariant === 'group'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Grupo de Vizinhos
                </button>
              </div>
            </div>

            {/* Preview of the message */}
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-800 text-slate-700 dark:text-slate-300 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
              {activeMessage}
            </div>

            {/* Big Green WhatsApp Share Action Button */}
            <button
              onClick={openWhatsApp}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 hover:from-emerald-500 hover:to-green-500 text-white font-black rounded-xl text-sm shadow-xl shadow-emerald-600/30 transition-all cursor-pointer transform active:scale-98 flex items-center justify-center space-x-2"
            >
              <Smartphone className="w-4 h-4 stroke-[2.5]" />
              <span>Enviar Agora para Vizinhos no WhatsApp</span>
            </button>
          </div>

          {/* Referred Neighbors List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-amber-500" />
                <span>Histórico de Vizinhos Indicados ({referralData.referredNeighbors.length})</span>
              </h4>
              <button
                type="button"
                onClick={onSimulateNeighborCompletion}
                className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer flex items-center space-x-1"
                title="Simular vizinho a usar o código para ver cupão creditado"
              >
                <span>+ Simular Vizinho Concluindo Pedido</span>
              </button>
            </div>

            <div className="space-y-2">
              {referralData.referredNeighbors.map((neighbor) => (
                <div
                  key={neighbor.id}
                  className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                        neighbor.status === 'completed'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {neighbor.neighborName.charAt(0)}
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 dark:text-white">
                        {neighbor.neighborName}
                      </h5>
                      <p className="text-[11px] text-slate-400">
                        {neighbor.neighborhood} • {neighbor.date}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    {neighbor.status === 'completed' ? (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span>+1.000 Kz Ganho!</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                        <Clock className="w-3 h-3 text-amber-500" />
                        <span>Aguardando 1º Pedido</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Apply to Cart if Coupons Available */}
          {referralData.availableCoupons.length > 0 && onApplyCouponToCart && (
            <div className="p-3.5 bg-amber-500/10 rounded-2xl border border-amber-300 dark:border-amber-700 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  Você tem cupões disponíveis!
                </span>
                <span className="text-[11px] text-slate-500">
                  Deseja aplicar 1.000 Kz de desconto no seu carrinho agora?
                </span>
              </div>
              <button
                onClick={() => {
                  onApplyCouponToCart(referralData.availableCoupons[0]);
                  onClose();
                }}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1 shadow-sm cursor-pointer"
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Aplicar Cupão</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
