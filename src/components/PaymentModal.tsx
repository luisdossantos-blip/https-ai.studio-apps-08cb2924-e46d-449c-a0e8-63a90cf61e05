import React from 'react';
import { GasOrder } from '../types/gas';
import { QRCodeComponent } from './QRCodeComponent';
import { X, QrCode, Receipt } from 'lucide-react';

interface PaymentModalProps {
  order: GasOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (orderId: string) => void;
  isPreviewMode?: boolean;
  onConfirmPreviewOrder?: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  order,
  isOpen,
  onClose,
  onPaymentSuccess,
  isPreviewMode = false,
  onConfirmPreviewOrder
}) => {
  if (!isOpen || !order) return null;

  const itemSummary = order.items
    .map((it) => `${it.quantity}× ${it.product.name}`)
    .join(', ');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-md my-auto space-y-2.5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de pagamento"
          className="absolute -top-3 -right-3 z-20 p-2 bg-slate-900 border border-slate-700 text-white rounded-full shadow-lg hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Live Order Total Preview Strip */}
        <div className="bg-slate-900/95 border border-slate-700/80 text-white rounded-2xl px-4 py-3 shadow-lg flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center flex-shrink-0">
              {isPreviewMode ? <QrCode className="w-4 h-4" /> : <Receipt className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                  {isPreviewMode ? 'Pré-visualização Dinâmica' : 'Pagamento do Pedido'}
                </span>
                <span className="text-[10px] font-mono text-slate-400">• {order.code}</span>
              </div>
              <p className="text-xs text-slate-200 font-medium truncate">
                {itemSummary || 'Botija de Gás'}
              </p>
            </div>
          </div>

          <div className="text-right flex-shrink-0">
            <span className="text-[10px] uppercase text-slate-400 block">Total Atual</span>
            <span className="text-sm font-black font-mono text-amber-400">
              {order.totalAmount.toLocaleString('pt-AO')} Kz
            </span>
          </div>
        </div>

        <QRCodeComponent
          amountKz={order.totalAmount}
          orderCode={order.code}
          entity={order.qrCodeInfo?.entity || '00109'}
          reference={order.qrCodeInfo?.reference}
          isPaid={order.paymentStatus === 'paid'}
          isPreviewMode={isPreviewMode}
          onPaymentSuccess={() => {
            if (isPreviewMode && onConfirmPreviewOrder) {
              onConfirmPreviewOrder();
              setTimeout(() => {
                onClose();
              }, 1400);
            } else {
              onPaymentSuccess(order.id);
              setTimeout(() => {
                onClose();
              }, 1800);
            }
          }}
        />
      </div>
    </div>
  );
};
