import React, { useState, useEffect, useMemo } from 'react';
import {
  Copy,
  Check,
  ShieldCheck,
  Clock,
  Smartphone,
  AlertCircle,
  ScanLine,
  Fingerprint,
  Download,
  Code2,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';
import {
  generateMulticaixaQRSync,
  generateMulticaixaQR
} from '../utils/qrCodeGenerator';

interface QRCodeComponentProps {
  amountKz: number;
  orderCode: string;
  onPaymentSuccess: () => void;
  isPaid?: boolean;
  entity?: string;
  reference?: string;
  isPreviewMode?: boolean;
}

type ScanStage = 'idle' | 'scanning' | 'authorizing';

export const QRCodeComponent: React.FC<QRCodeComponentProps> = ({
  amountKz,
  orderCode,
  onPaymentSuccess,
  isPaid = false,
  entity = '00109',
  reference,
  isPreviewMode = false
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(899); // 14m 59s
  const [scanStage, setScanStage] = useState<ScanStage>('idle');
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatusText, setScanStatusText] = useState('A alinhar câmara Multicaixa...');
  const [showPayloadDrawer, setShowPayloadDrawer] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  // Synchronous real QR code matrix generation tied directly to current order total
  const qrData = useMemo(
    () =>
      generateMulticaixaQRSync({
        amountKz,
        orderCode,
        entity,
        reference
      }),
    [amountKz, orderCode, entity, reference]
  );

  // Generate downloadable PNG Data URL asynchronously whenever payload changes
  useEffect(() => {
    let active = true;
    generateMulticaixaQR({
      amountKz,
      orderCode,
      entity,
      reference
    })
      .then((res) => {
        if (active) setQrDataUrl(res.dataUrl);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [amountKz, orderCode, entity, reference]);

  // Reset timer if order total or code changes dynamically
  useEffect(() => {
    setSecondsRemaining(899);
    setScanStage('idle');
    setScanProgress(0);
  }, [amountKz, orderCode]);

  useEffect(() => {
    if (isPaid) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPaid]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    soundManager.playNotificationSound();
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `MCX-QR-${orderCode}-${Math.round(amountKz)}Kz.png`;
    link.click();
    soundManager.playNotificationSound();
  };

  // Mimic real Multicaixa Express optical camera scan -> EMVCo decode -> PIN/Biometric screen
  const handleStartScan = () => {
    setScanStage('scanning');
    setScanProgress(18);
    setScanStatusText('A focar QR Code EMVCo...');
    soundManager.playNotificationSound();

    setTimeout(() => {
      setScanProgress(55);
      setScanStatusText(`CRC-16 (${qrData.crc}) validado • Entidade ${qrData.entity}`);
    }, 500);

    setTimeout(() => {
      setScanProgress(92);
      setScanStatusText(`Valor extraído: ${qrData.amountKz.toLocaleString('pt-AO')} Kz`);
    }, 1050);

    setTimeout(() => {
      setScanProgress(100);
      setScanStage('authorizing');
      soundManager.playNotificationSound();
    }, 1500);
  };

  const handleConfirmMulticaixaAuth = () => {
    setIsAuthorizing(true);
    setTimeout(() => {
      setIsAuthorizing(false);
      soundManager.playSuccessChime();
      onPaymentSuccess();
    }, 850);
  };

  const emicAuthCode = `EMIS-${qrData.crc}-${orderCode.slice(-4)}`;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xl w-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-600 to-amber-500 flex items-center justify-center font-black text-white shadow-md shadow-orange-500/20 text-xs">
            MCX
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
              Multicaixa Express & GPO
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isPreviewMode
                ? 'Pré-visualização dinâmica do código QR pelo total atual'
                : 'Pagamento instantâneo e seguro por QR Code EMVCo'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold rounded-full border border-emerald-200 dark:border-emerald-800/60">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Verificado EMIS</span>
        </div>
      </div>

      {/* Dynamic Amount Banner */}
      <div className="my-4 text-center bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent dark:from-orange-500/20 dark:to-transparent p-3.5 rounded-xl border border-orange-200/60 dark:border-orange-500/30">
        <div className="flex items-center justify-center space-x-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Valor Dinâmico Codificado no QR
          </span>
          <span className="px-1.5 py-0.5 bg-orange-600/15 text-orange-600 dark:text-orange-400 font-mono text-[10px] font-bold rounded">
            CRC: {qrData.crc}
          </span>
        </div>
        <div className="text-3xl font-extrabold text-orange-600 dark:text-orange-400 mt-1 font-mono">
          {amountKz.toLocaleString('pt-AO')} <span className="text-lg font-semibold">Kz</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Pedido: <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{orderCode}</span>
        </p>
      </div>

      {isPaid ? (
        <div className="text-center py-6 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 p-5">
          <div className="w-14 h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-500/30 animate-bounce">
            <Check className="w-8 h-8 stroke-[3]" />
          </div>
          <h4 className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
            Pagamento Multicaixa Confirmado!
          </h4>
          <p className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 mt-1">
            Transação validada pela EMIS. A botija foi libertada no posto e o estafeta já iniciou a rota de entrega.
          </p>
          <div className="mt-3 inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-800 text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
            <span>Comprovativo: <strong>{emicAuthCode}</strong></span>
          </div>
        </div>
      ) : scanStage === 'authorizing' ? (
        /* Stage 3: Multicaixa Express App Authorization Screen Mimic */
        <div className="rounded-2xl border-2 border-orange-500/60 bg-gradient-to-b from-slate-900 to-slate-950 text-white p-5 space-y-4 shadow-inner">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-orange-600 flex items-center justify-center font-black text-[10px]">
                MCX
              </div>
              <div>
                <span className="text-xs font-bold block leading-tight">Multicaixa Express</span>
                <span className="text-[10px] text-emerald-400 font-semibold">QR Code Lido com Sucesso</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setScanStage('idle')}
              className="text-[11px] text-slate-400 hover:text-white flex items-center space-x-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Voltar</span>
            </button>
          </div>

          <div className="bg-slate-800/80 rounded-xl p-3.5 border border-slate-700 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Comerciante</span>
              <span className="font-bold text-white">GásFácil Angola Lda.</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Entidade / Ref.</span>
              <span className="font-mono text-slate-200">{qrData.entity} • {qrData.reference}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Referência Pedido</span>
              <span className="font-mono text-slate-200">{orderCode}</span>
            </div>
            <div className="pt-2 border-t border-slate-700 flex justify-between items-baseline">
              <span className="text-slate-300 font-semibold">Montante a Debitar</span>
              <span className="text-xl font-black text-amber-400 font-mono">
                {amountKz.toLocaleString('pt-AO')} Kz
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirmMulticaixaAuth}
            disabled={isAuthorizing}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black rounded-xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center space-x-2 text-sm cursor-pointer disabled:opacity-60"
          >
            {isAuthorizing ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>A liquidar via EMIS...</span>
              </>
            ) : (
              <>
                <Fingerprint className="w-5 h-5" />
                <span>
                  {isPreviewMode
                    ? 'Autorizar & Concluir Pedido Agora'
                    : 'Confirmar c/ Biometria / PIN MCX'}
                </span>
              </>
            )}
          </button>
        </div>
      ) : (
        <>
          {/* Real Scannable QR Code Container + Camera Scan Viewfinder */}
          <div className="relative mx-auto w-60 h-60 bg-white p-3.5 rounded-2xl shadow-inner border border-slate-200 flex flex-col items-center justify-center overflow-hidden">
            {/* Corner Viewfinder Brackets */}
            <span className="absolute top-2 left-2 w-5 h-5 border-t-4 border-l-4 border-orange-500 rounded-tl-md pointer-events-none" />
            <span className="absolute top-2 right-2 w-5 h-5 border-t-4 border-r-4 border-orange-500 rounded-tr-md pointer-events-none" />
            <span className="absolute bottom-2 left-2 w-5 h-5 border-b-4 border-l-4 border-orange-500 rounded-bl-md pointer-events-none" />
            <span className="absolute bottom-2 right-2 w-5 h-5 border-b-4 border-r-4 border-orange-500 rounded-br-md pointer-events-none" />

            <svg
              viewBox={`0 0 ${qrData.matrixSize} ${qrData.matrixSize}`}
              className="w-full h-full text-slate-900"
              shapeRendering="crispEdges"
              role="img"
              aria-label={`QR Code Multicaixa Express para ${amountKz.toLocaleString('pt-AO')} Kz`}
            >
              {qrData.modules.map((row, r) =>
                row.map((cell, c) =>
                  cell ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c}
                      y={r}
                      width="1"
                      height="1"
                      fill="currentColor"
                    />
                  ) : null
                )
              )}
            </svg>

            {/* Central Multicaixa badge (safe with Error Correction Level H) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-orange-600 text-white text-[10px] font-black px-2 py-0.5 rounded shadow-md border-2 border-white">
                MCX
              </div>
            </div>

            {/* Scanning Laser Overlay when simulating Multicaixa camera scan */}
            {scanStage === 'scanning' && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[1px] flex flex-col items-center justify-between p-3 animate-in fade-in duration-150">
                <div className="w-full flex items-center justify-between text-[10px] font-mono text-emerald-300">
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>SCANNER MCX</span>
                  </span>
                  <span>{scanProgress}%</span>
                </div>

                {/* Animated Laser Line */}
                <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_14px_3px_rgba(52,211,153,0.9)] animate-bounce" />

                <div className="w-full bg-slate-900/90 text-white text-[10px] font-semibold px-2.5 py-1.5 rounded-lg text-center border border-emerald-500/40">
                  {scanStatusText}
                </div>
              </div>
            )}
          </div>

          {/* Countdown timer & Download */}
          <div className="flex items-center justify-center space-x-3 mt-3.5 text-xs font-medium text-slate-600 dark:text-slate-400">
            <div className="flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>Válido por:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                {formatTime(secondsRemaining)}
              </span>
            </div>
            {qrDataUrl && (
              <button
                type="button"
                onClick={handleDownloadQR}
                className="inline-flex items-center space-x-1 text-[11px] font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                title="Descarregar QR Code PNG"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Guardar PNG</span>
              </button>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-3.5 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-2 text-xs text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
            <div className="flex items-start space-x-2">
              <Smartphone className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
              <span>
                Abra a sua aplicação <strong>Multicaixa Express</strong>, toque em <strong>Pagar com QR Code</strong> e aponte a câmara para a tela.
              </span>
            </div>
          </div>

          {/* Fallback Reference info */}
          <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between p-2.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Entidade</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-100">{qrData.entity}</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(qrData.entity, 'entity')}
                className="text-orange-600 dark:text-orange-400 hover:text-orange-700 p-1 cursor-pointer"
                title="Copiar Entidade"
              >
                {copiedField === 'entity' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Referência</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-100">{qrData.reference}</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(qrData.reference.replace(/\s/g, ''), 'reference')}
                className="text-orange-600 dark:text-orange-400 hover:text-orange-700 p-1 cursor-pointer"
                title="Copiar Referência"
              >
                {copiedField === 'reference' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Dynamic EMVCo Payload Inspector */}
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowPayloadDrawer((prev) => !prev)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400 border border-slate-200/70 dark:border-slate-700/60 transition-colors cursor-pointer"
            >
              <span className="flex items-center space-x-1.5">
                <Code2 className="w-3.5 h-3.5 text-orange-500" />
                <span>Pré-visualizar Payload EMVCo Dinâmico ({qrData.matrixSize}×{qrData.matrixSize})</span>
              </span>
              {showPayloadDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showPayloadDrawer && (
              <div className="mt-2 p-2.5 rounded-lg bg-slate-950 text-emerald-400 font-mono text-[10px] break-all border border-slate-800 space-y-2">
                <div>{qrData.payload}</div>
                <div className="flex items-center justify-between pt-1.5 border-t border-slate-800 text-slate-400">
                  <span>ISO-4217: 973 (AOA) • Valor: {amountKz.toFixed(2)}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(qrData.payload, 'payload')}
                    className="text-amber-400 hover:text-amber-300 font-bold flex items-center space-x-1 cursor-pointer"
                  >
                    {copiedField === 'payload' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedField === 'payload' ? 'Copiado' : 'Copiar EMV'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Scan Interaction CTA */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleStartScan}
              disabled={scanStage === 'scanning'}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-bold rounded-xl shadow-lg shadow-orange-500/25 transition-all transform active:scale-[0.98] flex items-center justify-center space-x-2 text-sm disabled:opacity-60 cursor-pointer"
            >
              {scanStage === 'scanning' ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>A ler código QR no Multicaixa...</span>
                </>
              ) : (
                <>
                  <ScanLine className="w-4 h-4" />
                  <span>Simular Leitura com Multicaixa Express</span>
                </>
              )}
            </button>
            <div className="flex items-center justify-center space-x-1 text-[11px] text-slate-400 mt-2">
              <AlertCircle className="w-3 h-3" />
              <span>Garante segurança: O estafeta só é despachado após validação EMIS</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
