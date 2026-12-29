import React, { useState } from 'react';
import { GasOrder } from '../types/gas';
import { 
  Package, 
  Clock, 
  MapPin, 
  Star, 
  CheckCircle2, 
  RotateCcw, 
  Receipt, 
  ChevronRight, 
  Truck,
  Flame,
  ShieldCheck,
  QrCode
} from 'lucide-react';
import { HistoryConsumptionDashboard } from './HistoryConsumptionDashboard';

interface OrderHistoryViewProps {
  orders: GasOrder[];
  onSelectOrderForTracking: (order: GasOrder) => void;
  onOpenRatingModal: (order: GasOrder) => void;
  onRepeatOrder: (order: GasOrder) => void;
  onOpenQRCodeModal: (order: GasOrder) => void;
}

export const OrderHistoryView: React.FC<OrderHistoryViewProps> = ({
  orders,
  onSelectOrderForTracking,
  onOpenRatingModal,
  onRepeatOrder,
  onOpenQRCodeModal
}) => {
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<GasOrder | null>(null);

  const getStatusBadge = (order: GasOrder) => {
    switch (order.status) {
      case 'delivered':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Entregue</span>
          </span>
        );
      case 'in_transit':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 animate-pulse">
            <Truck className="w-3.5 h-3.5 text-amber-500" />
            <span>Em Trânsito (GPS)</span>
          </span>
        );
      case 'preparing':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-700">
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            <span>Separando na Bomba</span>
          </span>
        );
      case 'arriving':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-300 border border-orange-300 dark:border-orange-700 animate-pulse">
            <MapPin className="w-3.5 h-3.5 text-orange-500" />
            <span>À Porta</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <span>A Confirmar</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Histórico de Pedidos & Recibos
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Acompanhe o status das suas botijas, repita pedidos com 1 clique e avalie a pontualidade dos estafetas.
          </p>
        </div>
        <div className="text-xs text-slate-400 font-medium">
          Total: <strong className="text-slate-700 dark:text-slate-200">{orders.length} pedidos realizados</strong>
        </div>
      </div>

      {/* Recharts Consumption & Spend Dashboard */}
      <HistoryConsumptionDashboard orders={orders} />

      {/* Orders List */}
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all"
          >
            {/* Top row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                      {order.code}
                    </span>
                    {getStatusBadge(order)}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Realizado em {order.createdAt} • Posto: <strong className="text-slate-700 dark:text-slate-300">{order.station.name}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono">
                  {order.totalAmount.toLocaleString('pt-AO')} Kz
                </span>
              </div>
            </div>

            {/* Middle: Items summary */}
            <div className="py-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Produtos Selecionados
                </span>
                <div className="space-y-1">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      <span>
                        {it.quantity}x {it.product.name} ({it.type === 'refill' ? 'Recarga de Vasilhame' : 'Garrafa Completa Nova'})
                      </span>
                    </div>
                  ))}
                  {order.accessories.map((acc, idx) => (
                    <div key={`acc-${idx}`} className="text-slate-600 dark:text-slate-400 flex items-center space-x-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                      <span>{acc.quantity}x {acc.accessory.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Local de Entrega
                </span>
                <p className="text-slate-700 dark:text-slate-300 truncate">
                  {order.deliveryAddress.street}, {order.deliveryAddress.neighborhood}
                </p>
                {order.courier && (
                  <p className="text-slate-500 dark:text-slate-400 mt-1">
                    Estafeta: <strong className="text-slate-800 dark:text-slate-200">{order.courier.name}</strong> ({order.courier.plate})
                  </p>
                )}
              </div>
            </div>

            {/* Review pill if already reviewed */}
            {order.review && (
              <div className="p-3 bg-amber-50/70 dark:bg-amber-950/20 rounded-xl border border-amber-200/60 dark:border-amber-900/40 text-xs my-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-amber-500">
                    {[...Array(order.review.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                    ))}
                    <span className="font-bold text-slate-800 dark:text-slate-200 ml-1">
                      Sua Avaliação do Entregador
                    </span>
                  </div>
                  {order.review.tipAmountKz > 0 && (
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                      Gorjeta enviada: +{order.review.tipAmountKz.toLocaleString('pt-AO')} Kz
                    </span>
                  )}
                </div>
                {order.review.comment && (
                  <p className="text-slate-600 dark:text-slate-300 mt-1 italic">
                    "{order.review.comment}"
                  </p>
                )}
              </div>
            )}

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setSelectedReceiptOrder(order)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center space-x-1.5 cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5 text-slate-400" />
                  <span>Ver Recibo Fiscal</span>
                </button>
                {order.paymentStatus === 'pending' && (
                  <button
                    onClick={() => onOpenQRCodeModal(order)}
                    className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Pagar QR Code</span>
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-2">
                {order.status !== 'delivered' ? (
                  <button
                    onClick={() => onSelectOrderForTracking(order)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-sm cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Acompanhar GPS Ao Vivo</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => onOpenRatingModal(order)}
                      className="px-3 py-1.5 rounded-lg border border-amber-500 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-500" />
                      <span>{order.review ? 'Editar Avaliação' : 'Avaliar Entregador'}</span>
                    </button>
                    <button
                      onClick={() => onRepeatOrder(order)}
                      className="px-3.5 py-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-lg text-xs flex items-center space-x-1 shadow-sm hover:opacity-90 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Pedir Novamente</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Digital Receipt Modal */}
      {selectedReceiptOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative">
            <div className="text-center pb-4 border-b border-dashed border-slate-200 dark:border-slate-700">
              <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-2">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-lg">
                GásFácil Angola Lda.
              </h3>
              <p className="text-xs text-slate-400">
                NIF: 5418290314 • Luanda, República de Angola
              </p>
              <div className="inline-block mt-2 px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold rounded-full border border-emerald-200 dark:border-emerald-800">
                Fatura-Recibo Digital Liquidada
              </div>
            </div>

            <div className="py-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Código do Pedido:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{selectedReceiptOrder.code}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Data e Hora:</span>
                <span className="text-slate-800 dark:text-slate-200">{selectedReceiptOrder.createdAt}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Posto de Abastecimento:</span>
                <span className="text-slate-800 dark:text-slate-200 font-medium">{selectedReceiptOrder.station.name}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Método de Pagamento:</span>
                <span className="text-slate-800 dark:text-slate-200 font-medium">Multicaixa Express QR Code</span>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                {selectedReceiptOrder.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>{it.quantity}x {it.product.name}</span>
                    <span className="font-mono">{(it.unitPrice * it.quantity).toLocaleString('pt-AO')} Kz</span>
                  </div>
                ))}
                {selectedReceiptOrder.accessories.map((acc, i) => (
                  <div key={i} className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>{acc.quantity}x {acc.accessory.name}</span>
                    <span className="font-mono">{(acc.accessory.price * acc.quantity).toLocaleString('pt-AO')} Kz</span>
                  </div>
                ))}
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>Taxa de Entrega Segura</span>
                  <span className="font-mono">{selectedReceiptOrder.deliveryFee.toLocaleString('pt-AO')} Kz</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-extrabold text-slate-900 dark:text-white">
                <span>Total Liquidado:</span>
                <span className="font-mono text-amber-600 dark:text-amber-400">
                  {selectedReceiptOrder.totalAmount.toLocaleString('pt-AO')} Kz
                </span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-[11px] text-slate-500 dark:text-slate-400 text-center">
              Garantia de conformidade INAPEM e conformidade de peso regulada pela ARSEG e Sonangol E.P.
            </div>

            <div className="mt-5 flex space-x-2">
              <button
                onClick={() => setSelectedReceiptOrder(null)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Fechar
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center space-x-1"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Imprimir / PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
