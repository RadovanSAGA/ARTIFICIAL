import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { connectDatabase } from './config/database';
import { Chat } from './models/Chat';
import { memoryService } from './services/MemoryService';
import { analyticsService } from './services/AnalyticsService';
import { projectService } from './services/ProjectService';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// CORS konfigurácia
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173'];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minúta
  max: 20, // max 20 requestov za minútu
  message: { error: 'Príliš veľa requestov, skús to znova o chvíľu.' },
});

app.use('/api/', limiter);

// Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    allowedOrigins,
  });
});

// Chat endpoint s MONGODB + SMART CONTEXT + ANALYTICS
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, chatId, userId = 'radovan' } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Neplatný formát správ' });
    }

    if (!chatId) {
      return res.status(400).json({ error: 'chatId je povinný' });
    }

    console.log(`\n📨 Request pre chat ${chatId} (${messages.length} správ)`);

    // ⭐ INTELIGENTNÝ CONTEXT - posielame len relevantné správy
    const smartContext = await memoryService.buildSmartContext(chatId, messages, anthropic);
    
    console.log(`✅ Optimalizovaný context: ${smartContext.length} správ`);

    const systemPrompt = `Si užitočný AI asistent menom RAVAN. Odpovedáš po slovensky, si priateľský a pomáhaš s programovaním, technológiami a rôznymi otázkami.

DÔLEŽITÉ PRAVIDLÁ:
- Vždy odpovedaj v slovenčine
- Buď priateľský, profesionálny a užitočný
- Pri kóde používaj syntax highlighting a jasné vysvetlenia
- Vysvetľuj veci jasne, zrozumiteľne a krok po kroku
- Ak niečomu nerozumieš, opýtaj sa na spresnenie
- Dávaj konkrétne príklady kde je to možné

Tvoje meno je RAVAN a si tu na to, aby si pomohol používateľovi s čímkoľvek potrebuje.`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: [
        {
          type: 'text',
          text: systemPrompt,
          cache_control: { type: 'ephemeral' }
        } as any
      ] as any,
      messages: smartContext,
    } as any);

    const usage: any = response.usage;
    
    console.log('📊 Usage:', {
      input_tokens: usage.input_tokens,
      cache_read: usage.cache_read_input_tokens || 0,
      output_tokens: usage.output_tokens,
    });

    const inputCost = ((usage.input_tokens || 0) / 1_000_000) * 3;
    const cacheReadCost = ((usage.cache_read_input_tokens || 0) / 1_000_000) * 0.30;
    const outputCost = ((usage.output_tokens || 0) / 1_000_000) * 15;
    const totalCost = inputCost + cacheReadCost + outputCost;

    if (usage.cache_read_input_tokens > 0) {
      console.log(`💾 Cache HIT: ${usage.cache_read_input_tokens} tokenov`);
    }

    console.log('💰 Total cost: $' + totalCost.toFixed(6));

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Neočakávaný typ odpovede');
    }

    // ⭐ ULOŽ DO MONGODB
    const assistantMessage = {
      role: 'assistant' as const,
      content: content.text
    };

    const updatedMessages = [...messages, assistantMessage];
    const title = messages[0]?.content.slice(0, 50) || 'Nový chat';

    await memoryService.saveChat(chatId, userId, title, updatedMessages, totalCost);

    // ⭐ TRACKUJ DO ANALYTICS
    await analyticsService.trackMessage(
      userId,
      usage.input_tokens || 0,
      usage.output_tokens || 0,
      totalCost
    );

    res.json({
      content: content.text,
      usage: {
        input_tokens: usage.input_tokens,
        cache_creation_input_tokens: usage.cache_creation_input_tokens || 0,
        cache_read_input_tokens: usage.cache_read_input_tokens || 0,
        output_tokens: usage.output_tokens,
      },
      cost: totalCost,
    });

  } catch (error: any) {
    console.error('❌ API Error:', error);

    if (error.status === 429) {
      return res.status(429).json({
        error: 'Rate limit dosiahnutý. Skús to znova o chvíľu.',
      });
    }

    res.status(500).json({
      error: error.message || 'Chyba pri komunikácii s Claude API',
    });
  }
});

// Načítaj chat z MongoDB
app.get('/api/chat/:chatId', async (req, res) => {
  try {
    const { chatId } = req.params;
    const chat = await memoryService.loadChat(chatId);

    if (!chat) {
      return res.status(404).json({ error: 'Chat nenájdený' });
    }

    res.json({
      chatId: chat.chatId,
      title: chat.title,
      messages: chat.messages,
      totalCost: chat.totalCost,
      summary: chat.summary,
    });
  } catch (error: any) {
    console.error('❌ Load chat error:', error);
    res.status(500).json({ error: 'Chyba pri načítaní chatu' });
  }
});

// Získaj analytics štatistiky
app.get('/api/analytics/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const stats = await analyticsService.getStats(userId);

    if (!stats) {
      return res.status(404).json({ error: 'Analytics nenájdené' });
    }

    res.json(stats);
  } catch (error: any) {
    console.error('❌ Analytics error:', error);
    res.status(500).json({ error: 'Chyba pri načítaní štatistík' });
  }
});

// Reset analytics
app.post('/api/analytics/:userId/reset', async (req, res) => {
  try {
    const { userId } = req.params;
    const success = await analyticsService.resetStats(userId);

    if (!success) {
      return res.status(404).json({ error: 'Analytics nenájdené' });
    }

    res.json({ message: 'Štatistiky vynulované', success: true });
  } catch (error: any) {
    console.error('❌ Reset error:', error);
    res.status(500).json({ error: 'Chyba pri resetovaní štatistík' });
  }
});

// Získaj všetky projekty
app.get('/api/projects/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const projects = await projectService.getProjects(userId);
    res.json(projects);
  } catch (error: any) {
    console.error('❌ Get projects error:', error);
    res.status(500).json({ error: 'Chyba pri načítaní projektov' });
  }
});

// Vytvor projekt
app.post('/api/projects', async (req, res) => {
  try {
    const { userId, projectId, name } = req.body;
    const project = await projectService.createProject(userId, projectId, name);
    if (project) {
      res.json({ id: project.projectId, name: project.name, chatIds: project.chatIds });
    } else {
      res.status(500).json({ error: 'Chyba pri vytváraní projektu' });
    }
  } catch (error: any) {
    console.error('❌ Create project error:', error);
    res.status(500).json({ error: 'Chyba pri vytváraní projektu' });
  }
});

// Aktualizuj projekt
app.put('/api/projects/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { chatIds, name } = req.body;
    
    if (name !== undefined) {
      await projectService.renameProject(projectId, name);
    }
    if (chatIds !== undefined) {
      await projectService.updateProject(projectId, chatIds);
    }
    
    res.json({ success: true });
  } catch (error: any) {
    console.error('❌ Update project error:', error);
    res.status(500).json({ error: 'Chyba pri aktualizácii projektu' });
  }
});

// Vymaž projekt
app.delete('/api/projects/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    await projectService.deleteProject(projectId);
    res.json({ success: true });
  } catch (error: any) {
    console.error('❌ Delete project error:', error);
    res.status(500).json({ error: 'Chyba pri mazaní projektu' });
  }
});

// Spusti server
app.listen(port, () => {
  console.log(`🚀 RAVAN Backend running on port ${port}`);
  console.log(`📡 Allowed origins: ${allowedOrigins.join(', ')}`);
  console.log(`🔒 Rate limit: 20 requestov/minútu`);
  console.log(`✅ API key: ${process.env.ANTHROPIC_API_KEY ? 'Nastavený' : '❌ CHÝBA!'}`);
  console.log(`🔄 Prompt caching: ENABLED`);
});

// Pripoj MongoDB na pozadí
connectDatabase();