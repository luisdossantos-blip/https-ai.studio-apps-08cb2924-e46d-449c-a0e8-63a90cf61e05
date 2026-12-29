import React, { useState } from 'react';
import { StationBrand, PartnerRegistration } from '../types/gas';
import { 
  Building2, 
  Check, 
  X, 
  ShieldCheck, 
  TrendingUp, 
  Truck, 
  Flame, 
  Phone, 
  Mail, 
  MapPin, 
  FileText,
  Sparkles,
  Users
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface PartnerPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterPartner: (partner: PartnerRegistration) => void;
}

export const PartnerPortalModal: React.FC<PartnerPortalModalProps> = ({
  isOpen,
  onClose,
  onRegisterPartner
}) => {
  const [commercialName, setCommercialName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [nif, setNif] = useState('');
  const [stationType, setStationType] = useState<StationBrand>('sonangol');
  const [neighborhood, setNeighborhood] = useState('');
  const [address, setAddress] = useState('');
  const [managerName, setManagerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [dailyCapacity, setDailyCapacity] = useState('150');
  const [hasOwnCouriers, setHasOwnCouriers] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPartner: PartnerRegistration = {
      id: `partner-${Date.now()}`,
      commercialName: commercialName || 'Posto Parceiro Luanda',
      companyName: companyName || 'Distribuidora de Combustíveis Lda',
      nif: nif || '5409182310',
      stationType,
      neighborhood: neighborhood || 'Luanda',
      address: address || 'Avenida Principal',
      managerName: managerName || 'Gerente Responsável',
      phone: phone || '+244 923 000 000',
      email: email || 'parceiro@gasfacil.ao',
      dailyCapacity: parseInt(dailyCapacity) || 100,
      hasOwnCouriers,
      submittedAt: 'Hoje',
      status: 'approved'
    };

    soundManager.playSuccessChime();
    onRegisterPartner(newPartner);
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center font-black">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-amber-200 block">
                Portal de Credenciamento Oficial
              </span>
              <h3 className="font-extrabold text-base sm:text-lg">
                Seja uma Bomba ou Agência Parceira GásFácil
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

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30 animate-bounce">
              <Check className="w-9 h-9 stroke-[3]" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Candidatura de Parceria Aprovada!
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
              O seu estabelecimento foi adicionado à rede oficial do <strong>GásFácil Angola</strong>. As botijas do seu posto passarão a aparecer no localizador GPS para clientes do seu bairro.
            </p>
            <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-800 max-w-md mx-auto text-xs text-amber-900 dark:text-amber-200">
              🔑 <strong>Chave de Acesso do Posto:</strong> GF-POSTO-{Math.floor(1000 + Math.random() * 9000)}
              <br />
              Nossa equipa de operações entrará em contacto para entrega do kit de banners e crachás para os seus estafetas.
              <div className="mt-2 pt-2 border-t border-amber-200/60 dark:border-amber-800/60 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                Contacto da Direção de Parcerias: <strong className="text-amber-600 dark:text-amber-400">+244 924 212 707</strong> • <strong className="text-amber-600 dark:text-amber-400">kashgrown12@mail.com</strong>
              </div>
            </div>
            <button
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
            >
              Concluir & Voltar ao Aplicativo
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
            {/* Direct Contact Card for Partnerships */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 dark:from-slate-800 dark:to-slate-850 border border-amber-300 dark:border-amber-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400 block">
                  Contacto Direto da Direção de Parcerias
                </span>
                <h4 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm mt-0.5">
                  Fale com o Responsável de Expansão & Bombas
                </h4>
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs">
                  <a
                    href="tel:+244924212707"
                    className="flex items-center space-x-1.5 font-bold text-amber-700 dark:text-amber-300 hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5 text-amber-500" />
                    <span>+244 924 212 707</span>
                  </a>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <a
                    href="mailto:kashgrown12@mail.com"
                    className="flex items-center space-x-1.5 font-bold text-amber-700 dark:text-amber-300 hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5 text-amber-500" />
                    <span>kashgrown12@mail.com</span>
                  </a>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <a
                  href="https://wa.me/244924212707"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center space-x-1 shadow-sm transition-all"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>WhatsApp Direto</span>
                </a>
              </div>
            </div>

            {/* Value propositions pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
                <TrendingUp className="w-4 h-4 text-amber-600 mb-1" />
                <h5 className="font-bold text-slate-900 dark:text-white text-xs">Aumento de Vendas</h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Escoe 100% do seu lote de botijas sem aglomerações no pátio.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mb-1" />
                <h5 className="font-bold text-slate-900 dark:text-white text-xs">Pagamento Multicaixa</h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Recebimento direto na conta da empresa com conciliação diária.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50">
                <Truck className="w-4 h-4 text-blue-600 mb-1" />
                <h5 className="font-bold text-slate-900 dark:text-white text-xs">Rede Logística</h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Utilize seus próprios estafetas ou a frota parceira GásFácil.
                </p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nome Comercial do Posto / Agência:
                  </label>
                  <input
                    type="text"
                    required
                    value={commercialName}
                    onChange={(e) => setCommercialName(e.target.value)}
                    placeholder="Ex: Posto Sonangol Morro Bento ou Depósito Bom Gás"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bandeira / Tipo de Estabelecimento:
                  </label>
                  <select
                    value={stationType}
                    onChange={(e) => setStationType(e.target.value as StationBrand)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white font-medium"
                  >
                    <option value="sonangol">Bomba Sonangol (Oficial)</option>
                    <option value="pumangol">Bomba Pumangol (Oficial)</option>
                    <option value="agencia">Agência / Depósito de Gás Autorizado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Razão Social / Denominação Social:
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ex: Combustíveis e Lubrificantes de Luanda Lda"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    NIF (Número de Identificação Fiscal):
                  </label>
                  <input
                    type="text"
                    required
                    value={nif}
                    onChange={(e) => setNif(e.target.value)}
                    placeholder="Ex: 5419827311"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bairro / Município:
                  </label>
                  <input
                    type="text"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ex: Talatona, Viana, Cazenga, Maianga"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Endereço Completo:
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Ex: Estrada de Catete, Km 14"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nome do Gerente / Responsável:
                  </label>
                  <input
                    type="text"
                    required
                    value={managerName}
                    onChange={(e) => setManagerName(e.target.value)}
                    placeholder="Ex: Eng. Alberto Kiala"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Telefone WhatsApp:
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+244 923 000 000"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Capacidade Diária (Botijas):
                  </label>
                  <input
                    type="number"
                    value={dailyCapacity}
                    onChange={(e) => setDailyCapacity(e.target.value)}
                    placeholder="Ex: 150"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none dark:text-white"
                  />
                </div>
              </div>

              {/* Logistics option */}
              <label className="flex items-start space-x-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasOwnCouriers}
                  onChange={(e) => setHasOwnCouriers(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500 mt-0.5"
                />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Nosso posto possui estafetas / motoristas próprios
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] block">
                    Se desmarcado, o GásFácil alocará estafetas credenciados da rede para fazer a recolha das botijas na sua bomba.
                  </span>
                </div>
              </label>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-sm shadow-lg shadow-amber-500/25 transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Submeter Candidatura de Parceria Gratuita</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
