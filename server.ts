import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const ALLOWED_CATEGORIES = [
  'Tops',
  'Bottoms',
  'Outerwear',
  'Footwear',
  'Dresses & Sets',
  'Accessories',
] as const;

const ALLOWED_SEASONS = [
  'All-Season',
  'Spring / Fall',
  'Summer',
  'Winter',
] as const;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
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

function mapGeminiError(error: unknown): { status: number; message: string; code: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  if (rawMessage.includes('GEMINI_API_KEY_MISSING')) {
    return {
      status: 500,
      code: 'GEMINI_API_KEY_MISSING',
      message: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('403') || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'AI styling requests are temporarily rate-limited. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    code: 'AI_GENERATION_FAILED',
    message: 'Could not generate styling suggestions right now. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/wardrobe/analyze-image', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || typeof mimeType !== 'string') {
        return res.status(400).json({ error: 'Invalid image payload.' });
      }
      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedMimeTypes.includes(mimeType)) {
        return res.status(400).json({ error: 'Unsupported image format. Please upload JPEG, PNG, or WebP.' });
      }
      if (imageBase64.length > 6_000_000) {
        return res.status(400).json({ error: 'Image is too large. Please upload a photo under 4 MB.' });
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text:
                'Identify the primary visible clothing item or footwear/accessory in this photo for a personal wardrobe catalog. ' +
                'Only describe details that are clearly visible. Do not guess hidden details or make claims about a person or body. ' +
                'Provide a concise item name (2-5 words), best matching category, primary visible color, most suitable season, and brief optional styling note.',
            },
          ],
        },
        config: {
          systemInstruction:
            'You are StyleSync wardrobe cataloging assistant. Treat your output as helpful editable suggestions. ' +
            'Only describe the garment clearly visible in the image. Never judge a person or body.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: 'Concise descriptive item name, e.g., Beige Cotton Chore Jacket' },
              category: {
                type: Type.STRING,
                enum: [...ALLOWED_CATEGORIES],
                description: 'Wardrobe category',
              },
              color: { type: Type.STRING, description: 'Primary visible color, e.g., Black, Ivory, Navy, Camel' },
              season: {
                type: Type.STRING,
                enum: [...ALLOWED_SEASONS],
                description: 'Best matching season',
              },
              notes: { type: Type.STRING, description: 'Brief 1-sentence fabric or cut observation if clearly visible' },
            },
            required: ['name', 'category', 'color', 'season'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Empty response from AI image analyzer.' });
      }
      const parsed = JSON.parse(rawText);
      const category = ALLOWED_CATEGORIES.includes(parsed.category) ? parsed.category : 'Tops';
      const season = ALLOWED_SEASONS.includes(parsed.season) ? parsed.season : 'All-Season';

      return res.json({
        suggestion: {
          name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim().slice(0, 80) : 'Garment Item',
          category,
          color: typeof parsed.color === 'string' && parsed.color.trim() ? parsed.color.trim().slice(0, 32) : 'Neutral',
          season,
          notes: typeof parsed.notes === 'string' ? parsed.notes.trim().slice(0, 160) : '',
        },
      });
    } catch (error) {
      console.error('Image analysis error:', error);
      const mapped = mapGeminiError(error);
      return res.status(mapped.status).json({ error: mapped.message, code: mapped.code });
    }
  });

  app.post('/api/outfits/generate', async (req: Request, res: Response) => {
    try {
      const {
        wardrobeItems,
        occasion,
        stylePreference,
        season,
        anchorItemId,
        constraints,
        excludedColors,
        previousTitles,
      } = req.body ?? {};

      if (!Array.isArray(wardrobeItems) || wardrobeItems.length < 2) {
        return res.status(400).json({
          error: 'Please add at least 2 wardrobe items so StyleSync can assemble an outfit.',
        });
      }

      if (typeof occasion !== 'string' || !occasion.trim()) {
        return res.status(400).json({ error: 'Please select or enter an occasion.' });
      }

      const validItemIds = new Set<string>();
      const sanitizedWardrobe = wardrobeItems
        .filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string')
        .slice(0, 60)
        .map((item) => {
          validItemIds.add(item.id);
          return {
            id: item.id,
            name: String(item.name).slice(0, 80),
            category: String(item.category || 'Tops').slice(0, 32),
            color: String(item.color || 'Neutral').slice(0, 32),
            season: String(item.season || 'All-Season').slice(0, 24),
            notes: item.notes ? String(item.notes).slice(0, 140) : undefined,
          };
        });

      if (sanitizedWardrobe.length < 2) {
        return res.status(400).json({
          error: 'At least 2 valid wardrobe items are required to generate outfits.',
        });
      }

      const anchorItem = anchorItemId && validItemIds.has(anchorItemId)
        ? sanitizedWardrobe.find((i) => i.id === anchorItemId)
        : undefined;

      const ai = getGeminiClient();

      const promptPayload = {
        wardrobe: sanitizedWardrobe,
        request: {
          occasion: occasion.trim(),
          stylePreference: typeof stylePreference === 'string' && stylePreference.trim() ? stylePreference.trim() : 'Minimal',
          season: typeof season === 'string' && season.trim() ? season.trim() : 'Mild Weather',
          mustIncludeItem: anchorItem ? { id: anchorItem.id, name: anchorItem.name } : null,
          constraints: typeof constraints === 'string' ? constraints.trim().slice(0, 280) : '',
          excludedColors: Array.isArray(excludedColors) ? excludedColors.slice(0, 10) : [],
          avoidRepeatingTitles: Array.isArray(previousTitles) ? previousTitles.slice(0, 8) : [],
        },
      };

      const systemInstruction =
        "You are StyleSync's practical fashion assistant. Suggest 3 wearable outfit combinations (or 1-2 if the wardrobe is very small) " +
        'using ONLY the wardrobe items supplied by the application. Never invent item IDs or claim the user owns an item that is not in the supplied list. ' +
        'Respect the selected occasion, season, style preference, and constraints. ' +
        'If an anchor item (mustIncludeItem) is specified, include its exact ID in every outfit suggestion. ' +
        'If the wardrobe is missing a typical category (for example, no footwear or no outerwear for winter), do not invent an item—explain the gap clearly in the assumptions array and suggest how to wear what is available. ' +
        'Give a short, constructive explanation focusing on color coordination, layering, and occasion suitability. ' +
        'Do not rate, judge, or make claims about the user\'s body or appearance. Avoid pressuring users to buy products. ' +
        'Return valid JSON matching the application\'s schema.';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: JSON.stringify(promptPayload),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              outfits: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: 'Editorial outfit name (2-5 words)' },
                    itemIds: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Exact IDs from the supplied wardrobe list only',
                    },
                    reason: {
                      type: Type.STRING,
                      description: 'Concise 1-2 sentence explanation of why these pieces work together',
                    },
                    assumptions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Any assumptions made or missing wardrobe categories noted honestly',
                    },
                    stylingTips: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: '2-3 practical styling tips (e.g., cuffing sleeves, tucking, layering)',
                    },
                  },
                  required: ['title', 'itemIds', 'reason', 'stylingTips'],
                },
              },
              wardrobeGapNote: {
                type: Type.STRING,
                description: 'Optional helpful note if the wardrobe lacks items needed for the requested occasion or weather',
              },
            },
            required: ['outfits'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'The styling service returned an empty response. Please try again.' });
      }

      let parsed: {
        outfits?: Array<{
          title?: string;
          itemIds?: string[];
          reason?: string;
          assumptions?: string[];
          stylingTips?: string[];
        }>;
        wardrobeGapNote?: string;
      };

      try {
        parsed = JSON.parse(rawText);
      } catch {
        return res.status(502).json({ error: 'The styling response could not be parsed cleanly. Please try again.' });
      }

      if (!parsed || !Array.isArray(parsed.outfits)) {
        return res.status(502).json({ error: 'Invalid outfit structure returned by AI service. Please try again.' });
      }

      // Strictly validate all itemIds against supplied wardrobe inventory
      const validatedOutfits = parsed.outfits
        .map((outfit, index) => {
          const filteredIds = Array.isArray(outfit.itemIds)
            ? Array.from(new Set(outfit.itemIds.filter((id) => typeof id === 'string' && validItemIds.has(id))))
            : [];

          if (anchorItem && !filteredIds.includes(anchorItem.id)) {
            filteredIds.unshift(anchorItem.id);
          }

          return {
            id: `gen_${Date.now()}_${index}`,
            title: typeof outfit.title === 'string' && outfit.title.trim() ? outfit.title.trim() : `Curated Look ${index + 1}`,
            itemIds: filteredIds,
            reason:
              typeof outfit.reason === 'string' && outfit.reason.trim()
                ? outfit.reason.trim()
                : 'Selected pieces balance proportion, tone, and comfort for the occasion.',
            assumptions: Array.isArray(outfit.assumptions)
              ? outfit.assumptions.filter((a) => typeof a === 'string' && a.trim()).map((a) => a.trim())
              : [],
            stylingTips: Array.isArray(outfit.stylingTips)
              ? outfit.stylingTips.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim()).slice(0, 4)
              : [],
          };
        })
        .filter((outfit) => outfit.itemIds.length >= 1);

      if (validatedOutfits.length === 0) {
        return res.status(422).json({
          error:
            'Could not match a valid outfit from your current wardrobe items for those constraints. Try adding more categories or relaxing your filters.',
        });
      }

      return res.json({
        outfits: validatedOutfits,
        wardrobeGapNote:
          typeof parsed.wardrobeGapNote === 'string' && parsed.wardrobeGapNote.trim()
            ? parsed.wardrobeGapNote.trim()
            : undefined,
      });
    } catch (error) {
      console.error('Outfit generation error:', error);
      const mapped = mapGeminiError(error);
      return res.status(mapped.status).json({ error: mapped.message, code: mapped.code });
    }
  });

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
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StyleSync server running at http://localhost:${PORT}`);
  });
}

startServer();
