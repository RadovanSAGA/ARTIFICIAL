import { Analytics } from '../models/Analytics';

export class AnalyticsService {
  
  // 1. AKTUALIZUJ analytics po každej správe
  async trackMessage(
    userId: string,
    inputTokens: number,
    outputTokens: number,
    cost: number
  ) {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

      let analytics = await Analytics.findOne({ userId });

      if (!analytics) {
        // Vytvor nový analytics dokument
        analytics = new Analytics({
          userId,
          totalCost: cost,
          totalInputTokens: inputTokens,
          totalOutputTokens: outputTokens,
          totalMessages: 1,
          dailyStats: [{
            date: today,
            cost,
            inputTokens,
            outputTokens,
            messages: 1,
          }]
        });
      } else {
        // Aktualizuj existujúci
        analytics.totalCost += cost;
        analytics.totalInputTokens += inputTokens;
        analytics.totalOutputTokens += outputTokens;
        analytics.totalMessages += 1;

        // Aktualizuj daily stats
        const todayStats = analytics.dailyStats.find(s => s.date === today);
        if (todayStats) {
          todayStats.cost += cost;
          todayStats.inputTokens += inputTokens;
          todayStats.outputTokens += outputTokens;
          todayStats.messages += 1;
        } else {
          analytics.dailyStats.push({
            date: today,
            cost,
            inputTokens,
            outputTokens,
            messages: 1,
          });
        }
      }

      await analytics.save();
      console.log(`📊 Analytics updated for user ${userId}`);
    } catch (error) {
      console.error('❌ Analytics error:', error);
    }
  }

  // 2. ZÍSKAJ štatistiky
  async getStats(userId: string) {
    try {
      const analytics = await Analytics.findOne({ userId });
      
      if (!analytics) {
        return {
          total: { cost: 0, inputTokens: 0, outputTokens: 0, messages: 0 },
          last3Days: { cost: 0, inputTokens: 0, outputTokens: 0, messages: 0 },
          thisWeek: { cost: 0, inputTokens: 0, outputTokens: 0, messages: 0 },
          thisMonth: { cost: 0, inputTokens: 0, outputTokens: 0, messages: 0 },
        };
      }

      const now = new Date();
      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      // Vypočítaj stats pre rôzneperiody
      const last3Days = this.calculatePeriodStats(analytics.dailyStats, threeDaysAgo);
      const thisWeek = this.calculatePeriodStats(analytics.dailyStats, weekAgo);
      const thisMonth = this.calculatePeriodStats(analytics.dailyStats, monthStart);

      return {
        total: {
          cost: analytics.totalCost,
          inputTokens: analytics.totalInputTokens,
          outputTokens: analytics.totalOutputTokens,
          messages: analytics.totalMessages,
        },
        last3Days,
        thisWeek,
        thisMonth,
      };
    } catch (error) {
      console.error('❌ Get stats error:', error);
      return null;
    }
  }

  // Helper: Vypočítaj stats pre obdobie
  private calculatePeriodStats(dailyStats: any[], startDate: Date) {
    const startDateStr = startDate.toISOString().split('T')[0];
    
    const filtered = dailyStats.filter(s => s.date >= startDateStr);
    
    return filtered.reduce((acc, stat) => ({
      cost: acc.cost + stat.cost,
      inputTokens: acc.inputTokens + stat.inputTokens,
      outputTokens: acc.outputTokens + stat.outputTokens,
      messages: acc.messages + stat.messages,
    }), { cost: 0, inputTokens: 0, outputTokens: 0, messages: 0 });
  }

  // 3. RESET štatistík
  async resetStats(userId: string) {
    try {
      const analytics = await Analytics.findOne({ userId });
      
      if (analytics) {
        analytics.totalCost = 0;
        analytics.totalInputTokens = 0;
        analytics.totalOutputTokens = 0;
        analytics.totalMessages = 0;
        analytics.dailyStats = [];
        analytics.lastResetAt = new Date();
        await analytics.save();
        console.log(`🔄 Analytics reset for user ${userId}`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Reset stats error:', error);
      return false;
    }
  }
}

export const analyticsService = new AnalyticsService();