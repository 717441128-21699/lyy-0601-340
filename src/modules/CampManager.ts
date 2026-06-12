import type { Facility } from '../types';

export class CampManager {
  private facilities: Map<string, Facility> = new Map();
  private campName: string = '营地';
  private baseSafety: number = 30;
  private baseWarmth: number = 0;

  constructor() {
    this.initializeDefaultFacilities();
  }

  private initializeDefaultFacilities(): void {
    const defaults: Facility[] = [
      {
        id: 'tent',
        name: '简易帐篷',
        description: '最基本的住所，可以遮风挡雨',
        level: 0,
        maxLevel: 3,
        safetyBonus: 5,
        warmthBonus: 3,
        storageBonus: 10,
        craftingBonus: 0,
        buildCost: [{ itemId: 'wood_stick', quantity: 5 }, { itemId: 'animal_hide', quantity: 2 }],
        upgradeCost: [{ itemId: 'wood_stick', quantity: 8 }, { itemId: 'animal_hide', quantity: 4 }],
        isBuilt: false,
      },
      {
        id: 'campfire',
        name: '篝火',
        description: '提供温暖和照明，还可以烹饪食物',
        level: 0,
        maxLevel: 2,
        safetyBonus: 10,
        warmthBonus: 10,
        storageBonus: 0,
        craftingBonus: 5,
        buildCost: [{ itemId: 'wood_stick', quantity: 3 }, { itemId: 'stone', quantity: 5 }],
        upgradeCost: [{ itemId: 'wood_stick', quantity: 5 }, { itemId: 'stone', quantity: 8 }],
        isBuilt: false,
      },
      {
        id: 'storage',
        name: '储物箱',
        description: '存放更多物品',
        level: 0,
        maxLevel: 3,
        safetyBonus: 0,
        warmthBonus: 0,
        storageBonus: 30,
        craftingBonus: 0,
        buildCost: [{ itemId: 'wood_stick', quantity: 8 }, { itemId: 'stone', quantity: 3 }],
        upgradeCost: [{ itemId: 'wood_stick', quantity: 12 }, { itemId: 'stone', quantity: 6 }],
        isBuilt: false,
      },
      {
        id: 'workbench',
        name: '工作台',
        description: '可以制作更复杂的物品',
        level: 0,
        maxLevel: 3,
        safetyBonus: 0,
        warmthBonus: 0,
        storageBonus: 0,
        craftingBonus: 15,
        buildCost: [{ itemId: 'wood_stick', quantity: 10 }, { itemId: 'stone', quantity: 5 }],
        upgradeCost: [{ itemId: 'wood_stick', quantity: 15 }, { itemId: 'stone', quantity: 10 }],
        isBuilt: false,
      },
      {
        id: 'wall',
        name: '防御墙',
        description: '提高营地防御力',
        level: 0,
        maxLevel: 5,
        safetyBonus: 20,
        warmthBonus: 2,
        storageBonus: 0,
        craftingBonus: 0,
        buildCost: [{ itemId: 'wood_stick', quantity: 15 }, { itemId: 'stone', quantity: 20 }],
        upgradeCost: [{ itemId: 'wood_stick', quantity: 20 }, { itemId: 'stone', quantity: 30 }],
        isBuilt: false,
      },
      {
        id: 'water_collector',
        name: '集水器',
        description: '收集雨水和露水',
        level: 0,
        maxLevel: 2,
        safetyBonus: 0,
        warmthBonus: 0,
        storageBonus: 0,
        craftingBonus: 0,
        buildCost: [{ itemId: 'wood_stick', quantity: 6 }, { itemId: 'animal_hide', quantity: 3 }],
        upgradeCost: [{ itemId: 'wood_stick', quantity: 10 }, { itemId: 'animal_hide', quantity: 6 }],
        isBuilt: false,
      },
      {
        id: 'herb_garden',
        name: '草药园',
        description: '种植药草和食物',
        level: 0,
        maxLevel: 3,
        safetyBonus: 0,
        warmthBonus: 0,
        storageBonus: 0,
        craftingBonus: 5,
        buildCost: [{ itemId: 'wood_stick', quantity: 8 }, { itemId: 'herb', quantity: 3 }],
        upgradeCost: [{ itemId: 'wood_stick', quantity: 12 }, { itemId: 'herb', quantity: 6 }],
        isBuilt: false,
      },
      {
        id: 'watchtower',
        name: '瞭望塔',
        description: '提前发现危险',
        level: 0,
        maxLevel: 2,
        safetyBonus: 15,
        warmthBonus: 0,
        storageBonus: 0,
        craftingBonus: 0,
        buildCost: [{ itemId: 'wood_stick', quantity: 20 }, { itemId: 'stone', quantity: 10 }],
        upgradeCost: [{ itemId: 'wood_stick', quantity: 30 }, { itemId: 'stone', quantity: 20 }],
        isBuilt: false,
      },
    ];

    for (const facility of defaults) {
      this.facilities.set(facility.id, facility);
    }
  }

  registerFacility(facility: Facility): void {
    this.facilities.set(facility.id, facility);
  }

  getFacility(facilityId: string): Facility | undefined {
    return this.facilities.get(facilityId);
  }

  getAllFacilities(): Facility[] {
    return Array.from(this.facilities.values());
  }

  getBuiltFacilities(): Facility[] {
    return Array.from(this.facilities.values()).filter(f => f.isBuilt);
  }

  getUnbuiltFacilities(): Facility[] {
    return Array.from(this.facilities.values()).filter(f => !f.isBuilt);
  }

  canBuild(facilityId: string, inventory: Map<string, number>): 
    { canBuild: boolean; reason: string; missingItems: string[] } 
  {
    const facility = this.facilities.get(facilityId);
    if (!facility) {
      return { canBuild: false, reason: '设施不存在', missingItems: [] };
    }

    if (facility.isBuilt && facility.level >= facility.maxLevel) {
      return { canBuild: false, reason: '设施已达最高等级', missingItems: [] };
    }

    const cost = facility.isBuilt ? facility.upgradeCost : facility.buildCost;
    const missingItems: string[] = [];

    for (const item of cost) {
      const have = inventory.get(item.itemId) ?? 0;
      if (have < item.quantity) {
        missingItems.push(item.itemId);
      }
    }

    if (missingItems.length > 0) {
      return { canBuild: false, reason: '材料不足', missingItems };
    }

    return { canBuild: true, reason: '可以建造', missingItems: [] };
  }

  build(
    facilityId: string,
    inventory: Map<string, number>
  ): { 
    success: boolean; 
    message: string; 
    isUpgrade: boolean;
    newLevel: number;
    itemsConsumed: { itemId: string; quantity: number }[];
  } {
    const facility = this.facilities.get(facilityId);
    if (!facility) {
      return { 
        success: false, 
        message: '设施不存在', 
        isUpgrade: false, 
        newLevel: 0,
        itemsConsumed: [] 
      };
    }

    const checkResult = this.canBuild(facilityId, inventory);
    if (!checkResult.canBuild) {
      return { 
        success: false, 
        message: checkResult.reason, 
        isUpgrade: false, 
        newLevel: facility.level,
        itemsConsumed: [] 
      };
    }

    const isUpgrade = facility.isBuilt;
    const cost = isUpgrade ? facility.upgradeCost : facility.buildCost;
    
    const itemsConsumed: { itemId: string; quantity: number }[] = [];
    for (const item of cost) {
      const current = inventory.get(item.itemId) ?? 0;
      inventory.set(item.itemId, current - item.quantity);
      itemsConsumed.push({ itemId: item.itemId, quantity: item.quantity });
    }

    if (!facility.isBuilt) {
      facility.isBuilt = true;
      facility.level = 1;
    } else {
      facility.level++;
    }

    const action = isUpgrade ? '升级' : '建造';
    const message = `${action}了 ${facility.name} 成功！当前等级：${facility.level}/${facility.maxLevel}`;

    return {
      success: true,
      message,
      isUpgrade,
      newLevel: facility.level,
      itemsConsumed,
    };
  }

  getTotalSafety(): number {
    let total = this.baseSafety;
    for (const facility of this.facilities.values()) {
      if (facility.isBuilt) {
        total += facility.safetyBonus * facility.level;
      }
    }
    return Math.min(100, total);
  }

  getTotalWarmth(): number {
    let total = this.baseWarmth;
    for (const facility of this.facilities.values()) {
      if (facility.isBuilt) {
        total += facility.warmthBonus * facility.level;
      }
    }
    return total;
  }

  getTotalStorage(): number {
    let total = 50;
    for (const facility of this.facilities.values()) {
      if (facility.isBuilt) {
        total += facility.storageBonus * facility.level;
      }
    }
    return total;
  }

  getTotalCraftingBonus(): number {
    let total = 0;
    for (const facility of this.facilities.values()) {
      if (facility.isBuilt) {
        total += facility.craftingBonus * facility.level;
      }
    }
    return total;
  }

  evaluateShelterSafety(weather: string, isNight: boolean): {
    safetyScore: number;
    dangerLevel: 'safe' | 'low' | 'medium' | 'high' | 'critical';
    description: string;
    recommendations: string[];
  } {
    let score = this.getTotalSafety();
    const recommendations: string[] = [];

    if (isNight) {
      score -= 15;
      recommendations.push('夜间危险增加');
    }

    const weatherModifiers: Record<string, number> = {
      sunny: 0,
      cloudy: -2,
      rain: -5,
      storm: -15,
      snow: -10,
      heatwave: -8,
      coldwave: -12,
    };

    const weatherModifier = weatherModifiers[weather] ?? 0;
    score += weatherModifier;

    if (weatherModifier < -5) {
      recommendations.push('恶劣天气降低了营地安全性');
    }

    const hasCampfire = this.facilities.get('campfire')?.isBuilt;
    const hasWall = this.facilities.get('wall')?.isBuilt;
    const hasTent = this.facilities.get('tent')?.isBuilt;
    const hasWatchtower = this.facilities.get('watchtower')?.isBuilt;

    if (!hasTent) {
      score -= 10;
      recommendations.push('建议先建造一个住所');
    }

    if (!hasCampfire && weather === 'snow' || (weather as string)?.includes?.('cold') ) {
      score -= 5;
      recommendations.push('寒冷天气需要篝火取暖');
    }

    if (!hasWall && isNight) {
      score -= 10;
      recommendations.push('夜间有防御墙会更安全');
    }

    if (hasWatchtower) {
      score += 5;
    }

    score = Math.max(0, Math.min(100, score));

    let dangerLevel: 'safe' | 'low' | 'medium' | 'high' | 'critical';
    let description: string;

    if (score >= 80) {
      dangerLevel = 'safe';
      description = '营地非常安全，你可以安心休息';
    } else if (score >= 60) {
      dangerLevel = 'low';
      description = '营地比较安全，但仍需保持警惕';
    } else if (score >= 40) {
      dangerLevel = 'medium';
      description = '营地安全性一般，可能会有一些风险';
    } else if (score >= 20) {
      dangerLevel = 'high';
      description = '营地很不安全，建议加强防御';
    } else {
      dangerLevel = 'critical';
      description = '营地极度危险，随时可能遭到袭击！';
      recommendations.push('立即加固防御！');
    }

    return {
      safetyScore: Math.round(score),
      dangerLevel,
      description,
      recommendations,
    };
  }

  getCampSummary(): string {
    const builtCount = this.getBuiltFacilities().length;
    const totalCount = this.facilities.size;
    const safety = this.getTotalSafety();
    
    return `营地：${this.campName} | 建筑：${builtCount}/${totalCount} | 安全度：${safety.toFixed(0)}/100`;
  }

  setCampName(name: string): void {
    this.campName = name;
  }

  getCampName(): string {
    return this.campName;
  }

  getOwnedFacilityIds(): string[] {
    return this.getBuiltFacilities().map(f => f.id);
  }

  getCampTips(
    inventory: Map<string, number>
  ): string[] {
    const tips: string[] = [];

    const builtCount = this.getBuiltFacilities().length;
    
    if (builtCount === 0) {
      tips.push('提示：你还没有建造任何设施，建议先搭建一个帐篷');
    }

    for (const facility of this.facilities.values()) {
      if (!facility.isBuilt) {
        const check = this.canBuild(facility.id, inventory);
        if (check.canBuild) {
          tips.push(`提示：你有足够的材料建造 ${facility.name}`);
          break;
        }
      }
    }

    const safety = this.getTotalSafety();
    if (safety < 40) {
      tips.push('提示：营地安全度较低，建议建造防御设施');
    }

    const warmth = this.getTotalWarmth();
    if (warmth < 5) {
      tips.push('提示：营地保暖不足，建造篝火可以取暖');
    }

    return tips;
  }
}
