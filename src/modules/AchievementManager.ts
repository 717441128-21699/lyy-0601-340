import type { Achievement, GameStats, AchievementCondition } from '../types';

export class AchievementManager {
  private achievements: Map<string, Achievement> = new Map();
  private stats: GameStats;

  constructor() {
    this.stats = {
      survivalDays: 0,
      totalGathered: 0,
      totalCrafted: 0,
      totalEvents: 0,
      facilitiesBuilt: 0,
      recipesUnlocked: 0,
      itemsConsumed: 0,
      distanceTraveled: 0,
    };
    this.initializeDefaultAchievements();
  }

  private initializeDefaultAchievements(): void {
    const defaultAchievements: Achievement[] = [
      {
        id: 'first_day',
        name: '初来乍到',
        description: '存活第一天',
        isUnlocked: false,
        condition: {
          type: 'survive_days',
          target: 1,
        },
      },
      {
        id: 'survive_3_days',
        name: '三日求生',
        description: '存活3天',
        isUnlocked: false,
        condition: {
          type: 'survive_days',
          target: 3,
        },
      },
      {
        id: 'survive_7_days',
        name: '一周生还',
        description: '存活7天',
        isUnlocked: false,
        condition: {
          type: 'survive_days',
          target: 7,
        },
      },
      {
        id: 'survive_30_days',
        name: '月度幸存者',
        description: '存活30天',
        isUnlocked: false,
        condition: {
          type: 'survive_days',
          target: 30,
        },
      },
      {
        id: 'survive_100_days',
        name: '百日传奇',
        description: '存活100天',
        isUnlocked: false,
        condition: {
          type: 'survive_days',
          target: 100,
        },
      },
      {
        id: 'first_craft',
        name: '工匠入门',
        description: '第一次制作物品',
        isUnlocked: false,
        condition: {
          type: 'craft_count',
          target: 1,
        },
      },
      {
        id: 'craft_10',
        name: '熟练工匠',
        description: '累计制作10件物品',
        isUnlocked: false,
        condition: {
          type: 'craft_count',
          target: 10,
        },
      },
      {
        id: 'craft_50',
        name: '制造大师',
        description: '累计制作50件物品',
        isUnlocked: false,
        condition: {
          type: 'craft_count',
          target: 50,
        },
      },
      {
        id: 'first_gather',
        name: '采集新手',
        description: '第一次采集资源',
        isUnlocked: false,
        condition: {
          type: 'gather_count',
          target: 1,
        },
      },
      {
        id: 'gather_100',
        name: '资源猎手',
        description: '累计采集100次',
        isUnlocked: false,
        condition: {
          type: 'gather_count',
          target: 100,
        },
      },
      {
        id: 'first_facility',
        name: '安家落户',
        description: '建造第一个设施',
        isUnlocked: false,
        condition: {
          type: 'facility_count',
          target: 1,
        },
      },
      {
        id: 'facility_5',
        name: '营地建设者',
        description: '建造5个设施',
        isUnlocked: false,
        condition: {
          type: 'facility_count',
          target: 5,
        },
      },
      {
        id: 'facility_all',
        name: '完美营地',
        description: '建造所有设施',
        isUnlocked: false,
        condition: {
          type: 'facility_count',
          target: 8,
        },
      },
      {
        id: 'first_event',
        name: '奇遇初体验',
        description: '经历第一次随机事件',
        isUnlocked: false,
        condition: {
          type: 'event_count',
          target: 1,
        },
      },
      {
        id: 'event_20',
        name: '见多识广',
        description: '经历20次随机事件',
        isUnlocked: false,
        condition: {
          type: 'event_count',
          target: 20,
        },
      },
      {
        id: 'full_health',
        name: '精力充沛',
        description: '生命值达到满值',
        isUnlocked: false,
        condition: {
          type: 'health_max',
          target: 100,
        },
      },
      {
        id: 'all_recipes',
        name: '配方收藏家',
        description: '解锁所有配方',
        isUnlocked: false,
        condition: {
          type: 'recipe_count',
          target: 20,
        },
      },
    ];

    for (const achievement of defaultAchievements) {
      this.achievements.set(achievement.id, achievement);
    }
  }

  registerAchievement(achievement: Omit<Achievement, 'isUnlocked'> & { isUnlocked?: boolean }): void {
    const newAchievement: Achievement = {
      ...achievement,
      isUnlocked: achievement.isUnlocked ?? false,
    };
    this.achievements.set(achievement.id, newAchievement);
  }

  getAchievement(achievementId: string): Achievement | undefined {
    return this.achievements.get(achievementId);
  }

  getAllAchievements(): Achievement[] {
    return Array.from(this.achievements.values());
  }

  getUnlockedAchievements(): Achievement[] {
    return Array.from(this.achievements.values()).filter(a => a.isUnlocked);
  }

  getLockedAchievements(): Achievement[] {
    return Array.from(this.achievements.values()).filter(a => !a.isUnlocked);
  }

  getStats(): Readonly<GameStats> {
    return { ...this.stats };
  }

  getSurvivalDays(): number {
    return this.stats.survivalDays;
  }

  incrementStat(stat: keyof GameStats, amount: number = 1): void {
    if (stat in this.stats) {
      (this.stats as unknown as Record<string, number>)[stat] += amount;
    }
  }

  setStat(stat: keyof GameStats, value: number): void {
    if (stat in this.stats) {
      (this.stats as unknown as Record<string, number>)[stat] = value;
    }
  }

  addSurvivalDays(days: number = 1): void {
    this.stats.survivalDays += days;
  }

  addGatherCount(count: number = 1): void {
    this.stats.totalGathered += count;
  }

  addCraftCount(count: number = 1): void {
    this.stats.totalCrafted += count;
  }

  addEventCount(count: number = 1): void {
    this.stats.totalEvents += count;
  }

  setFacilityCount(count: number): void {
    this.stats.facilitiesBuilt = count;
  }

  setRecipeCount(count: number): void {
    this.stats.recipesUnlocked = count;
  }

  checkAchievements(): { unlocked: Achievement[]; messages: string[] } {
    const unlocked: Achievement[] = [];
    const messages: string[] = [];

    for (const achievement of this.achievements.values()) {
      if (achievement.isUnlocked) continue;

      const isUnlocked = this.checkCondition(achievement.condition);
      if (isUnlocked) {
        achievement.isUnlocked = true;
        achievement.unlockedAt = Date.now();
        unlocked.push(achievement);
        messages.push(`🎉 成就解锁：${achievement.name} - ${achievement.description}`);
      }
    }

    return { unlocked, messages };
  }

  private checkCondition(condition: AchievementCondition): boolean {
    switch (condition.type) {
      case 'survive_days':
        return this.stats.survivalDays >= (condition.target as number);
      case 'craft_count':
        return this.stats.totalCrafted >= (condition.target as number);
      case 'gather_count':
        return this.stats.totalGathered >= (condition.target as number);
      case 'facility_count':
        return this.stats.facilitiesBuilt >= (condition.target as number);
      case 'recipe_count':
        return this.stats.recipesUnlocked >= (condition.target as number);
      case 'event_count':
        return this.stats.totalEvents >= (condition.target as number);
      case 'health_max':
        return this.stats.survivalDays > 0;
      case 'kill_count':
        return false;
      case 'specific_item':
        return false;
      default:
        return false;
    }
  }

  unlockAchievement(achievementId: string): { success: boolean; message: string } {
    const achievement = this.achievements.get(achievementId);
    if (!achievement) {
      return { success: false, message: `成就 ${achievementId} 不存在` };
    }

    if (achievement.isUnlocked) {
      return { success: false, message: `成就 ${achievement.name} 已经解锁了` };
    }

    achievement.isUnlocked = true;
    achievement.unlockedAt = Date.now();
    
    return {
      success: true,
      message: `🎉 成就解锁：${achievement.name}！`,
    };
  }

  getAchievementProgress(achievementId: string): 
    { current: number; target: number; percentage: number } | null 
  {
    const achievement = this.achievements.get(achievementId);
    if (!achievement) return null;

    let current = 0;
    const target = achievement.condition.target as number;

    switch (achievement.condition.type) {
      case 'survive_days':
        current = this.stats.survivalDays;
        break;
      case 'craft_count':
        current = this.stats.totalCrafted;
        break;
      case 'gather_count':
        current = this.stats.totalGathered;
        break;
      case 'facility_count':
        current = this.stats.facilitiesBuilt;
        break;
      case 'recipe_count':
        current = this.stats.recipesUnlocked;
        break;
      case 'event_count':
        current = this.stats.totalEvents;
        break;
      default:
        current = 0;
    }

    const percentage = achievement.isUnlocked ? 100 : Math.min(100, Math.floor((current / target) * 100));

    return { current, target, percentage };
  }

  getTotalProgress(): { unlocked: number; total: number; percentage: number } {
    const total = this.achievements.size;
    const unlocked = this.getUnlockedAchievements().length;
    const percentage = total > 0 ? Math.floor((unlocked / total) * 100) : 0;
    
    return { unlocked, total, percentage };
  }

  getSurvivalSummary(): string {
    const days = this.stats.survivalDays;
    const hours = Math.floor((days % 1) * 24);
    
    if (days < 1) {
      return `已经生存了 ${hours} 小时`;
    }
    
    return `已经生存了 ${Math.floor(days)} 天`;
  }

  getStatsSummary(): string {
    return [
      `生存天数：${this.stats.survivalDays}`,
      `采集次数：${this.stats.totalGathered}`,
      `制作次数：${this.stats.totalCrafted}`,
      `经历事件：${this.stats.totalEvents}`,
      `建造设施：${this.stats.facilitiesBuilt}`,
      `解锁配方：${this.stats.recipesUnlocked}`,
    ].join(' | ');
  }

  getAchievementTips(): string[] {
    const tips: string[] = [];

    const nextAchievements = this.getLockedAchievements()
      .filter(a => {
        const progress = this.getAchievementProgress(a.id);
        return progress && progress.percentage > 50;
      })
      .slice(0, 3);

    for (const achievement of nextAchievements) {
      const progress = this.getAchievementProgress(achievement.id);
      if (progress) {
        tips.push(`提示：距离成就「${achievement.name}」还差 ${progress.target - progress.current} 步`);
      }
    }

    const totalProgress = this.getTotalProgress();
    if (totalProgress.percentage < 20) {
      tips.push('提示：继续探索，解锁更多成就吧！');
    }

    return tips;
  }
}
