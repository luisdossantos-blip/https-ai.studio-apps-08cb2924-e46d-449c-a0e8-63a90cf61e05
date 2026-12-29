import React, { useState } from 'react';
import { GasOrder, CourierReview } from '../types/gas';
import { Star, X, Check, Heart, ShieldCheck, ThumbsUp } from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface CourierRatingModalProps {
  order: GasOrder;
  isOpen: boolean;
  onClose: () => void;
  onSubmitReview: (orderId: string, review: CourierReview) => void;
}

export const CourierRatingModal: React.FC<CourierRatingModalProps> = ({
  order,
  isOpen,
  onClose,
  onSubmitReview
}) => {
  const existingReview = order.review;
  const [rating, setRating] = useState<number>(existingReview?.rating || 5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    existingReview?.tags || ['Pontualidade Impecável', 'Testou a Válvula']
  );
  const [comment, setComment] = useState<string>(existingReview?.comment || '');
  const [tipAmount, setTipAmount] = useState<number>(existingReview?.tipAmountKz || 0);

  if (!isOpen) return null;

  const availableTags = [
    'Pontualidade Impecável',
    'Testou a Válvula com Sabão',
    'Educado e Respeitoso',
    'Cuidado com o Piso/Cozinha',
    'Usava Uniforme e Crachá',
    'Ajudou a Carregar o Vazio',
    'Explicou Medidas de Segurança'
  ];

  const tipOptions = [0, 200, 500, 1000, 2000];

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReview: CourierReview = {
      rating,
      tags: selectedTags,
      comment,
      tipAmountKz: tipAmount,
      createdAt: 'Agora mesmo'
    };
    soundManager.playSuccessChime();
    onSubmitReview(order.id, newReview);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Star className="w-4 h-4 fill-amber-500" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Avaliação do Entregador
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Courier Banner */}
          {order.courier && (
            <div className="flex items-center space-x-3.5 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
              <img
                src={order.courier.photoUrl}
                alt={order.courier.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-amber-500 shadow-sm"
              />
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  {order.courier.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Entregou seu pedido <span className="font-mono">{order.code}</span>
                </p>
                <div className="flex items-center space-x-1 text-xs text-amber-500 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Estafeta credenciado Sonangol & Pumangol
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Star Rating Selector */}
          <div className="text-center py-2">
            <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400 block mb-2">
              Como foi a sua experiência?
            </span>
            <div className="flex items-center justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1.5 focus:outline-none transition-transform hover:scale-125 cursor-pointer"
                >
                  <Star
                    className={`w-9 h-9 transition-colors ${
                      (hoverRating || rating) >= star
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="text-xs font-bold text-amber-600 dark:text-amber-400 mt-2">
              {rating === 5 && '🌟 Excepcional! Rápido, seguro e atencioso'}
              {rating === 4 && '👍 Muito Bom! Entrega correta e profissional'}
              {rating === 3 && '👌 Regular! Cumpre o básico'}
              {rating === 2 && '⚠️ Razoável, pode melhorar'}
              {rating === 1 && '❌ Insatisfeito'}
            </div>
          </div>

          {/* Praise Tags */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              Pontos Fortes do Atendimento:
            </label>
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Written feedback */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Comentário ou Sugestão:
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ex: O Mateus foi muito pontual, ajudou a encaixar o regulador e fez o teste de sabão para garantir que não havia vazamento..."
              rows={3}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 dark:text-white"
            />
          </div>

          {/* Optional Tip for the Courier */}
          <div className="p-4 bg-orange-50/60 dark:bg-orange-950/20 rounded-2xl border border-orange-200/60 dark:border-orange-800/50">
            <div className="flex items-center space-x-2 text-xs font-bold text-orange-900 dark:text-orange-300 mb-2">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
              <span>Deseja adicionar uma gorjeta para o estafeta? (Opcional)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {tipOptions.map((tip) => (
                <button
                  type="button"
                  key={tip}
                  onClick={() => setTipAmount(tip)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    tipAmount === tip
                      ? 'bg-orange-600 text-white shadow-md'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {tip === 0 ? 'Sem gorjeta' : `+${tip.toLocaleString('pt-AO')} Kz`}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              100% da gorjeta vai diretamente para o motociclista através do Multicaixa Express.
            </p>
          </div>

          {/* Submit button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold rounded-xl text-sm shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
            >
              Confirmar Avaliação
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
