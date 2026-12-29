import QRCode from 'qrcode';

export interface MulticaixaQRParams {
  amountKz: number;
  orderCode: string;
  entity?: string;
  reference?: string;
  merchantName?: string;
  city?: string;
}

export interface GeneratedMulticaixaQR {
  payload: string;
  crc: string;
  entity: string;
  reference: string;
  amountKz: number;
  orderCode: string;
  matrixSize: number;
  modules: boolean[][];
  dataUrl: string;
}

/**
 * Computes CRC-16/CCITT-FALSE checksum required by EMVCo QR Code Specification.
 */
export function computeCRC16(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(tag: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${tag}${len}${value}`;
}

/**
 * Builds a deterministic 9-digit Multicaixa payment reference from an order code and total.
 */
export function deriveMulticaixaReference(orderCode: string, amountKz: number): string {
  let hash = 5381;
  const seed = `${orderCode}:${Math.round(amountKz)}`;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) + hash + seed.charCodeAt(i)) >>> 0;
  }
  const num = (900000000 + (hash % 99999999)).toString().padStart(9, '0');
  return `${num.slice(0, 3)} ${num.slice(3, 6)} ${num.slice(6, 9)}`;
}

/**
 * Constructs an EMVCo-compliant Multicaixa Express (EMIS Angola) dynamic payment payload.
 * ISO 4217 currency code 973 = AOA (Kwanza Angolano).
 */
export function buildMulticaixaEMVPayload({
  amountKz,
  orderCode,
  entity = '00109',
  reference,
  merchantName = 'GASFACIL ANGOLA',
  city = 'LUANDA'
}: MulticaixaQRParams): { payload: string; crc: string; entity: string; reference: string } {
  const resolvedRef = reference || deriveMulticaixaReference(orderCode, amountKz);
  const cleanRef = resolvedRef.replace(/\s+/g, '');
  const formattedAmount = Math.max(0, Math.round(amountKz)).toFixed(2);

  const merchantAccountInfo = [
    tlv('00', 'ao.emis.multicaixa'),
    tlv('01', entity),
    tlv('02', cleanRef)
  ].join('');

  const additionalData = [
    tlv('01', orderCode.slice(0, 20)),
    tlv('05', `GF-${cleanRef.slice(-6)}`)
  ].join('');

  const unsignedPayload = [
    tlv('00', '01'), // Payload Format Indicator
    tlv('01', '12'), // Dynamic QR Point of Initiation Method
    tlv('26', merchantAccountInfo), // Merchant Account Information (EMIS Angola)
    tlv('52', '4900'), // Merchant Category Code (Utilities / LPG)
    tlv('53', '973'), // Transaction Currency (AOA - Kwanza)
    tlv('54', formattedAmount), // Dynamic Transaction Amount
    tlv('58', 'AO'), // Country Code
    tlv('59', merchantName.slice(0, 25)),
    tlv('60', city.slice(0, 15)),
    tlv('62', additionalData),
    '6304' // CRC tag & length placeholder
  ].join('');

  const crc = computeCRC16(unsignedPayload);
  return {
    payload: `${unsignedPayload}${crc}`,
    crc,
    entity,
    reference: resolvedRef
  };
}

/**
 * Generates a real scannable QR code matrix + SVG-ready grid + PNG Data URL
 * using the `qrcode` library from the current order total and metadata.
 */
export async function generateMulticaixaQR(params: MulticaixaQRParams): Promise<GeneratedMulticaixaQR> {
  const { payload, crc, entity, reference } = buildMulticaixaEMVPayload(params);

  const qr = QRCode.create(payload, {
    errorCorrectionLevel: 'H'
  });

  const matrixSize = qr.modules.size;
  const modules: boolean[][] = [];
  for (let r = 0; r < matrixSize; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < matrixSize; c++) {
      row.push(Boolean(qr.modules.get(r, c)));
    }
    modules.push(row);
  }

  const dataUrl = await QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 280,
    color: {
      dark: '#0f172a',
      light: '#ffffff'
    }
  });

  return {
    payload,
    crc,
    entity,
    reference,
    amountKz: Math.max(0, Math.round(params.amountKz)),
    orderCode: params.orderCode,
    matrixSize,
    modules,
    dataUrl
  };
}

/**
 * Synchronous QR matrix generator for immediate zero-flicker preview rendering.
 */
export function generateMulticaixaQRSync(params: MulticaixaQRParams): Omit<GeneratedMulticaixaQR, 'dataUrl'> {
  const { payload, crc, entity, reference } = buildMulticaixaEMVPayload(params);
  const qr = QRCode.create(payload, {
    errorCorrectionLevel: 'H'
  });

  const matrixSize = qr.modules.size;
  const modules: boolean[][] = [];
  for (let r = 0; r < matrixSize; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < matrixSize; c++) {
      row.push(Boolean(qr.modules.get(r, c)));
    }
    modules.push(row);
  }

  return {
    payload,
    crc,
    entity,
    reference,
    amountKz: Math.max(0, Math.round(params.amountKz)),
    orderCode: params.orderCode,
    matrixSize,
    modules
  };
}
