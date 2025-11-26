import { Chat } from '../models/Chat';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export class MemoryService {
  
  // 1. ULOŽÍ alebo AKTUALIZUJE chat v MongoDB
  async saveChat(
    chatId: string,
    userId: string,
    title: string,
    messages: Message[],
    cost: number
  ) {
    try {
      let chat = await Chat.findOne({ chatId });

      if (chat) {
        // Aktualizuj existujúci chat
        chat.messages = messages.map(m => ({
          ...m,
          timestamp: new Date()
        }));
        chat.totalCost += cost;
        chat.title = title;
        await chat.save();
        console.log(`💾 Chat ${chatId} aktualizovaný v MongoDB`);
      } else {
        // Vytvor nový chat
        chat = new Chat({
          chatId,
          userId,
          title,
          messages: messages.map(m => ({
            ...m,
            timestamp: new Date()
          })),
          totalCost: cost
        });
        await chat.save();
        console.log(`💾 Nový chat ${chatId} uložený do MongoDB`);
      }

      return chat;
    } catch (error) {
      console.error('❌ MongoDB save error:', error);
      return null;
    }
  }

  // 2. NAČÍTA chat z MongoDB
  async loadChat(chatId: string) {
    try {
      const chat = await Chat.findOne({ chatId });
      if (chat) {
        console.log(`📂 Chat ${chatId} načítaný z MongoDB (${chat.messages.length} správ)`);
      }
      return chat;
    } catch (error) {
      console.error('❌ MongoDB load error:', error);
      return null;
    }
  }

  // 3. VYTVORÍ SUMARIZÁCIU starších správ
  async createSummary(messages: Message[], anthropicClient: any): Promise<string> {
    const conversationText = messages
      .map(m => `${m.role === 'user' ? 'Používateľ' : 'RAVAN'}: ${m.content}`)
      .join('\n\n');

    try {
      console.log('📝 Vytváram sumarizáciu...');
      
      const response = await anthropicClient.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: `Zhrň túto konverzáciu do 5-7 viet. Zachovaj hlavné témy, problémy a riešenia:

${conversationText}

Sumarizácia (5-7 viet):`
        }]
      });

      const content = response.content[0];
      if (content.type === 'text') {
        console.log(`✅ Sumarizácia vytvorená (~${Math.ceil(content.text.length / 4)} tokenov)`);
        return content.text.trim();
      }
    } catch (error) {
      console.error('❌ Summary error:', error);
    }

    return '';
  }

  // 4. INTELIGENTNÝ CONTEXT BUILDER
  async buildSmartContext(
    chatId: string,
    allMessages: Message[],
    anthropicClient?: any
  ): Promise<Message[]> {
    const messageCount = allMessages.length;
    
    console.log(`🧠 Stavím context z ${messageCount} správ...`);

    // STRATÉGIA 1: Ak je málo správ (<= 10), pošli všetko
    if (messageCount <= 10) {
      console.log(`✅ Posielam všetkých ${messageCount} správ`);
      return allMessages;
    }

    // STRATÉGIA 2: Vezmi posledných 10 správ a skráť ASSISTANT odpovede
    const recentMessages = allMessages.slice(-10).map(msg => {
      // Skráť LEN assistant odpovede (nie user správy)
      if (msg.role === 'assistant' && msg.content.length > 1000) {
        return {
          ...msg,
          content: msg.content.slice(0, 1000) + '\n\n...[odpoveď skrátená pre úsporu tokenov]'
        };
      }
      return msg;
    });

    const totalTokens = recentMessages.reduce((sum, m) => sum + Math.ceil(m.content.length / 4), 0);
    console.log(`📌 Posielam posledných 10 správ (~${totalTokens} tokenov, ${recentMessages.filter(m => m.role === 'assistant').length} assistant odpovedí skrátených)`);

    // STRATÉGIA 3: Ak má chat 50+ správ, vytvor/načítaj summary
    if (messageCount >= 50) {
      const chat = await Chat.findOne({ chatId });
      
      // Ak neexistuje summary, vytvor ho
      if (!chat?.summary && anthropicClient) {
        const oldMessages = allMessages.slice(0, -10); // Všetko okrem posledných 10
        const summary = await this.createSummary(oldMessages, anthropicClient);
        
        // Ulož summary do MongoDB
        if (chat && summary) {
          chat.summary = summary;
          chat.summaryTimestamp = new Date();
          await chat.save();
          console.log(`💾 Summary uložený do MongoDB`);
        }
        
        if (summary) {
          // Vlož summary na začiatok
          return [
            {
              role: 'user',
              content: `[Kontext predchádzajúcej diskusie: ${summary}]`
            },
            ...recentMessages
          ];
        }
      } else if (chat?.summary) {
        console.log(`📚 Používam existujúci summary`);
        
        // Vlož summary na začiatok
        return [
          {
            role: 'user',
            content: `[Kontext predchádzajúcej diskusie: ${chat.summary}]`
          },
          ...recentMessages
        ];
      }
    }

    // Default: len posledných 10 správ
    return recentMessages;
  }
}

export const memoryService = new MemoryService();