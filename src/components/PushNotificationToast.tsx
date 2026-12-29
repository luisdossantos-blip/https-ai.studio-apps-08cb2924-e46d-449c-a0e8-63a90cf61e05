import React from 'react';
import { PushNotification } from '../types/gas';
import { Bell, X, ArrowRight, ShieldCheck, Truck, CheckCircle2 } from 'lucide-react';

interface PushNotificationToastProps {
  notification: PushNotification | null;
  onDismiss: () => void;
  onViewOrder: (orderId?: string) => void;
}

export const PushNotificationToast: React.FC<PushNotificationToastProps> = ({
  notification,
  onDismiss,
  onViewOrder
}) => {
  if (!notification) return null;

  return (
    <div className="fixed top-20 right-4 z-50 max-w-sm w-full bg-slate-900 text-white rounded-2xl border border-amber-500/40 shadow-2xl p-4 animate-in slide-in-from-top-4 duration-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start space-x-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
            {notification.type === 'order' ? (
              <Truck className="w-5 h-5" />
            ) : notification.type === 'safety' ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <Bell className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                Notificação Push GásFácil
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <h5 className="font-extrabold text-sm text-white mt-0.5">
              {notification.title}
            </h5>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {notification.body}
            </p>
            {notification.orderId && (
              <button
                onClick={() => onViewOrder(notification.orderId)}
                className="mt-2 text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center space-x-1 cursor-pointer"
              >
                <span>Acompanhar Entrega no Mapa</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
