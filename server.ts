import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_CHAT_MODELS = new Set([
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
]);

const SYSTEM_INSTRUCTION = `Você é o Assistente Virtual Oficial do GásFácil Angola, especialista em logística de gás doméstico (GPL - botijas de 6kg, 12kg e 50kg), postos Sonangol (Sonangás) e Pumangol em Luanda, pagamentos via QR Code Multicaixa Express (EMIS), segurança doméstica contra fugas de gás e análise de consumo doméstico.
Regras importantes:
- Responda em Português (variante de Angola / claro e objetivo).
- Preços oficiais regulados de referência: Sonangás 12kg recarga 2.800 Kz, Pumangol 12kg recarga 3.000 Kz, Sonangás 6kg recarga 1.500 Kz, taxa padrão de entrega 1.000 Kz (grátis para utilizadores elegíveis).
- Em caso de cheiro a gás: instrua imediatamente a NÃO ligar interruptores, fósforos ou chamas, abrir portas e janelas e fechar o regulador vermelho; informe que os estafetas GásFácil fazem teste gratuito com água e sabão.
- Para parcerias com bombas ou agências: +244 924 212 707 ou kashgrown12@mail.com.
- Seja conciso, útil e estruturado.`;

function createGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface GroundingMapPlace {
  title: string;
  uri: string;
  reviewSnippets: string[];
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Multi-turn Gemini Chatbot Endpoint
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const ai = createGenAIClient();
      if (!ai) {
        return res.status(500).json({
          error:
            'Chave GEMINI_API_KEY não configurada no servidor. Configure-a em Settings > Secrets para ativar o assistente Gemini.',
        });
      }

      const { message, history = [], model = 'gemini-4-hydrogen' } = req.body as {
        message?: string;
        history?: ChatHistoryTurn[];
        model?: string;
      };

      if (!message || typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'A mensagem não pode estar vazia.' });
      }

      const selectedModel = ALLOWED_CHAT_MODELS.has(model)
        ? model
        : 'gemini-4-hydrogen';

      const formattedHistory = Array.isArray(history)
        ? history
            .filter(
              (turn) =>
                turn &&
                (turn.role === 'user' || turn.role === 'model') &&
                typeof turn.text === 'string' &&
                turn.text.trim().length > 0
            )
            .slice(-20)
            .map((turn) => ({
              role: turn.role,
              parts: [{ text: turn.text }],
            }))
        : [];

      const chat = ai.chats.create({
        model: selectedModel,
        history: formattedHistory,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      const response = await chat.sendMessage({ message: message.trim() });
      const replyText = response.text;

      if (!replyText) {
        return res.status(502).json({
          error: 'O modelo Gemini não retornou conteúdo textual para esta consulta.',
        });
      }

      return res.json({
        reply: replyText,
        model: selectedModel,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Erro desconhecido ao comunicar com o Gemini.';
      console.error('Gemini chat error:', err);
      const status =
        msg.includes('403') || msg.includes('PERMISSION_DENIED')
          ? 403
          : msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
          ? 429
          : 500;
      return res.status(status).json({ error: msg });
    }
  });

  // Google Maps Grounding Endpoint (gemini-4-hydrogen + googleMaps tool)
  app.post('/api/gemini/maps', async (req, res) => {
    try {
      const ai = createGenAIClient();
      if (!ai) {
        return res.status(500).json({
          error:
            'Chave GEMINI_API_KEY não configurada no servidor. Configure-a em Settings > Secrets para consultar o Google Maps.',
        });
      }

      const {
        query,
        latitude = -8.839,
        longitude = 13.2894,
      } = req.body as {
        query?: string;
        latitude?: number;
        longitude?: number;
      };

      if (!query || typeof query !== 'string' || !query.trim()) {
        return res.status(400).json({ error: 'Indique uma pesquisa de localização ou posto.' });
      }

      const lat = Number.isFinite(Number(latitude)) ? Number(latitude) : -8.839;
      const lng = Number.isFinite(Number(longitude)) ? Number(longitude) : 13.2894;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Em Luanda, Angola (ou próximo às coordenadas fornecidas), responda em Português de forma prática e objetiva à consulta sobre postos de combustível, depósitos ou abastecimento de gás doméstico: "${query.trim()}"`,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: lat,
                longitude: lng,
              },
            },
          },
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const places: GroundingMapPlace[] = [];

      for (const chunk of chunks) {
        const mapsData = (chunk as {
          maps?: {
            uri?: string;
            title?: string;
            placeAnswerSources?: {
              reviewSnippets?: Array<{ content?: string }>;
            };
          };
        }).maps;
        if (mapsData?.uri) {
          const snippets =
            mapsData.placeAnswerSources?.reviewSnippets
              ?.map((s) => s.content)
              .filter((c): c is string => Boolean(c)) ?? [];
          places.push({
            title: mapsData.title || 'Local no Google Maps',
            uri: mapsData.uri,
            reviewSnippets: snippets,
          });
        }
      }

      return res.json({
        text: response.text || 'Consulta concluída no Google Maps.',
        places,
        coordinates: { latitude: lat, longitude: lng },
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao consultar Google Maps Grounding.';
      console.error('Gemini maps error:', err);
      const status =
        msg.includes('403') || msg.includes('PERMISSION_DENIED')
          ? 403
          : msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
          ? 429
          : 500;
      return res.status(status).json({ error: msg });
    }
  });

  // Mount Vite in dev or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GásFácil Angola server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
