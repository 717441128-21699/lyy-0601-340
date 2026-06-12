import type { MessageLog, SurvivalSDKConfig, EventEffect, GameEvent } from './types';
import { CharacterManager } from './modules/CharacterManager';
import { ResourceManager } from './modules/ResourceManager';
import { WeatherManager } from './modules/WeatherManager';
import { CraftingManager } from './modules/CraftingManager';
import { CampManager } from './modules/CampManager';
import { EventManager } from './modules/EventManager';
import { AchievementManager } from './modules/AchievementManager';

export class SurvivalSDK {
  character: CharacterManager;
  resources: ResourceManager;
  weather: WeatherManager;
  crafting: CraftingManager;
  camp: CampManager;
  events: EventManager;
  achievements: AchievementManager;

  private messageLog: MessageLog[] = [];
  private maxLogSize: number = 100;
  private enableWeatherEffects: boolean;
  private eventFrequency: number;

  constructor(config?: SurvivalSDKConfig) {
    this.character = new CharacterManager(config?.initialStats);
    this.resources = new ResourceManager();
    this.weather = new WeatherManager(config?.startDay ?? 1, config?.startHour ?? 8);
    this.crafting = new CraftingManager();
    this.camp = new CampManager();
    this.events = new EventManager();
    this.achievements = new AchievementManager();

    this.enableWeatherEffects = config?.enableWeatherEffects ?? true;
    this.eventFrequency = config?.eventFrequency ?? 0.3;

    this.initializeDefaultItems();
    this.initializeDefaultRecipes();
  }

  private initializeDefaultItems(): void {
    this.resources.registerFoodItem({
      id: 'berry',
      name: '野果',
      description: '森林中常见的野果，可以充饥',
      hungerRestore: 10,
      thirstRestore: 5,
      healthRestore: 0,
      spoilRate: 2,
      freshness: 100,
      isEdibleWhenSpoiled: true,
      poisonChance: 0.3,
    });

    this.resources.registerFoodItem({
      id: 'mushroom',
      name: '蘑菇',
      description: '野生蘑菇，味道还不错',
      hungerRestore: 8,
      thirstRestore: 3,
      healthRestore: 2,
      spoilRate: 3,
      freshness: 100,
      isEdibleWhenSpoiled: false,
      poisonChance: 0.4,
    });

    this.resources.registerFoodItem({
      id: 'raw_meat',
      name: '生肉',
      description: '生肉，最好煮熟了再吃',
      hungerRestore: 20,
      thirstRestore: 0,
      healthRestore: -5,
      spoilRate: 5,
      freshness: 100,
      isEdibleWhenSpoiled: false,
      poisonChance: 0.6,
    });

    this.resources.registerFoodItem({
      id: 'cooked_meat',
      name: '熟肉',
      description: '香喷喷的烤肉',
      hungerRestore: 35,
      thirstRestore: 0,
      healthRestore: 5,
      spoilRate: 2,
      freshness: 100,
      isEdibleWhenSpoiled: true,
      poisonChance: 0.2,
    });

    this.resources.registerFoodItem({
      id: 'raw_fish',
      name: '生鱼',
      description: '刚捕到的鱼',
      hungerRestore: 15,
      thirstRestore: 0,
      healthRestore: -3,
      spoilRate: 4,
      freshness: 100,
      isEdibleWhenSpoiled: false,
      poisonChance: 0.5,
    });

    this.resources.registerFoodItem({
      id: 'canned_food',
      name: '罐头',
      description: '密封的罐头食品，不会变质',
      hungerRestore: 30,
      thirstRestore: 10,
      healthRestore: 2,
      spoilRate: 0,
      freshness: 100,
      isEdibleWhenSpoiled: true,
      poisonChance: 0,
    });

    this.resources.registerToolItem({
      id: 'stone_axe',
      name: '石斧',
      description: '用石头做的斧头，砍树效率更高',
      maxDurability: 50,
      currentDurability: 50,
      efficiency: 1.5,
      useCase: ['foraging', 'mining'],
    });

    this.resources.registerToolItem({
      id: 'fishing_rod',
      name: '钓竿',
      description: '可以用来钓鱼',
      maxDurability: 30,
      currentDurability: 30,
      efficiency: 1.8,
      useCase: ['fishing'],
    });

    this.resources.registerToolItem({
      id: 'pickaxe',
      name: '镐子',
      description: '挖矿必备工具',
      maxDurability: 60,
      currentDurability: 60,
      efficiency: 2,
      useCase: ['mining'],
    });

    this.resources.registerToolItem({
      id: 'bow',
      name: '弓',
      description: '远程武器，狩猎效率更高',
      maxDurability: 40,
      currentDurability: 40,
      efficiency: 2,
      useCase: ['hunting'],
    });

    this.resources.registerMaterialItem({
      id: 'wood_stick',
      name: '木棍',
      description: '最基础的建筑材料',
    });

    this.resources.registerMaterialItem({
      id: 'stone',
      name: '石头',
      description: '坚硬的石头，用途广泛',
    });

    this.resources.registerMaterialItem({
      id: 'animal_hide',
      name: '兽皮',
      description: '动物的皮，可以做很多东西',
    });

    this.resources.registerMaterialItem({
      id: 'bone',
      name: '骨头',
      description: '动物的骨头',
    });

    this.resources.registerMaterialItem({
      id: 'iron_ore',
      name: '铁矿石',
      description: '含有铁的矿石',
    });

    this.resources.registerMaterialItem({
      id: 'coal',
      name: '煤炭',
      description: '可以燃烧的黑色矿石',
    });

    this.resources.registerMaterialItem({
      id: 'herb',
      name: '草药',
      description: '有药用价值的植物',
    });

    this.resources.registerMaterialItem({
      id: 'seaweed',
      name: '海藻',
      description: '海里的植物',
    });

    this.resources.registerMaterialItem({
      id: 'fiber',
      name: '纤维',
      description: '植物纤维，可以做绳子',
    });

    this.resources.registerMedicineItem({
      id: 'medicine',
      name: '药品',
      description: '可以治疗伤病',
      healthRestore: 30,
      curesPoison: true,
      curesInjury: true,
    });

    this.resources.registerMedicineItem({
      id: 'bandage',
      name: '绷带',
      description: '可以包扎伤口',
      healthRestore: 10,
      curesPoison: false,
      curesInjury: true,
    });

    this.resources.registerFoodItem({
      id: 'water_bottle',
      name: '水瓶',
      description: '装满水的瓶子',
      hungerRestore: 0,
      thirstRestore: 40,
      healthRestore: 0,
      spoilRate: 0.5,
      freshness: 100,
      isEdibleWhenSpoiled: true,
      poisonChance: 0.1,
    });
  }

  private initializeDefaultRecipes(): void {
    this.crafting.registerRecipes([
      {
        id: 'cook_meat',
        name: '烤肉',
        description: '把生肉烤熟',
        ingredients: [{ itemId: 'raw_meat', quantity: 1 }],
        result: { itemId: 'cooked_meat', quantity: 1 },
        requiredTools: [],
        requiredFacilities: ['campfire'],
        craftingTime: 0.5,
        isUnlocked: true,
      },
      {
        id: 'make_stone_axe',
        name: '制作石斧',
        description: '用石头和木棍制作石斧',
        ingredients: [
          { itemId: 'stone', quantity: 3 },
          { itemId: 'wood_stick', quantity: 2 },
        ],
        result: { itemId: 'stone_axe', quantity: 1 },
        requiredTools: [],
        requiredFacilities: [],
        craftingTime: 1,
        isUnlocked: true,
      },
      {
        id: 'make_pickaxe',
        name: '制作镐子',
        description: '制作一把采矿用的镐子',
        ingredients: [
          { itemId: 'stone', quantity: 5 },
          { itemId: 'wood_stick', quantity: 3 },
        ],
        result: { itemId: 'pickaxe', quantity: 1 },
        requiredTools: ['stone_axe'],
        requiredFacilities: ['workbench'],
        craftingTime: 2,
        unlockCondition: { type: 'facility', value: 'workbench' },
      },
      {
        id: 'make_bow',
        name: '制作弓',
        description: '制作一把狩猎用的弓',
        ingredients: [
          { itemId: 'wood_stick', quantity: 4 },
          { itemId: 'fiber', quantity: 3 },
        ],
        result: { itemId: 'bow', quantity: 1 },
        requiredTools: ['stone_axe'],
        requiredFacilities: ['workbench'],
        craftingTime: 2,
        unlockCondition: { type: 'day', value: 5 },
      },
      {
        id: 'make_fishing_rod',
        name: '制作钓竿',
        description: '制作一根钓鱼竿',
        ingredients: [
          { itemId: 'wood_stick', quantity: 3 },
          { itemId: 'fiber', quantity: 2 },
        ],
        result: { itemId: 'fishing_rod', quantity: 1 },
        requiredTools: [],
        requiredFacilities: [],
        craftingTime: 1,
        isUnlocked: true,
      },
      {
        id: 'make_medicine',
        name: '制作草药',
        description: '用草药制作药品',
        ingredients: [
          { itemId: 'herb', quantity: 3 },
          { itemId: 'water_bottle', quantity: 1 },
        ],
        result: { itemId: 'medicine', quantity: 1 },
        requiredTools: [],
        requiredFacilities: ['workbench'],
        craftingTime: 1,
        unlockCondition: { type: 'facility', value: 'workbench' },
      },
      {
        id: 'make_bandage',
        name: '制作绷带',
        description: '用兽皮制作绷带',
        ingredients: [{ itemId: 'animal_hide', quantity: 2 }],
        result: { itemId: 'bandage', quantity: 2 },
        requiredTools: ['stone_axe'],
        requiredFacilities: [],
        craftingTime: 0.5,
        isUnlocked: true,
      },
      {
        id: 'process_wood',
        name: '加工木材',
        description: '把木棍加工成更有用的材料',
        ingredients: [{ itemId: 'wood_stick', quantity: 5 }],
        result: { itemId: 'plank', quantity: 2 },
        requiredTools: ['stone_axe'],
        requiredFacilities: ['workbench'],
        craftingTime: 1,
        unlockCondition: { type: 'facility', value: 'workbench' },
      },
    ]);
  }

  addMessage(text: string, type: MessageLog['type'] = 'info'): void {
    const log: MessageLog = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      day: this.weather.getDay(),
      hour: this.weather.getHour(),
      text,
      type,
      timestamp: Date.now(),
    };

    this.messageLog.unshift(log);

    if (this.messageLog.length > this.maxLogSize) {
      this.messageLog = this.messageLog.slice(0, this.maxLogSize);
    }
  }

  getMessageLog(count?: number): MessageLog[] {
    if (count) {
      return this.messageLog.slice(0, count);
    }
    return [...this.messageLog];
  }

  advanceTime(hours: number = 1): {
    messages: string[];
    weatherChanged: boolean;
    dayChanged: boolean;
    newEvents: GameEvent[];
    newAchievements: string[];
  } {
    const messages: string[] = [];
    const newEvents: GameEvent[] = [];
    const newAchievements: string[] = [];

    const weatherResult = this.weather.advanceTime(hours);
    messages.push(...weatherResult.messages);

    const dayChanged = weatherResult.dayChanged;
    const weatherChanged = weatherResult.weatherChanged;

    const charResult = this.character.tick(hours);
    messages.push(...charResult.messages);

    if (this.enableWeatherEffects) {
      const tempEffect = this.weather.getTemperatureEffect();
      if (tempEffect.healthChange !== 0 || tempEffect.staminaChange !== 0) {
        this.character.modifyHealth(tempEffect.healthChange * hours);
        this.character.modifyStamina(tempEffect.staminaChange * hours);
        if (tempEffect.isDangerous) {
          messages.push(tempEffect.message);
        }
      }

      const shelterSafety = this.camp.evaluateShelterSafety(
        this.weather.getCurrentWeather(),
        this.weather.isNight()
      );
      if (shelterSafety.dangerLevel === 'critical' || shelterSafety.dangerLevel === 'high') {
        const damage = (shelterSafety.dangerLevel === 'critical' ? 8 : 3) * hours;
        this.character.modifyHealth(-damage);
      }
    }

    const spoilResult = this.resources.tickSpoilage(hours, this.weather.getTemperature());
    messages.push(...spoilResult.messages);

    if (dayChanged) {
      this.achievements.addSurvivalDays(1);
      this.events.setCurrentDay(this.weather.getDay());
      
      const recipeUnlocks = this.crafting.checkUnlocksByDay(this.weather.getDay());
      messages.push(...recipeUnlocks.messages);
      if (recipeUnlocks.unlocked.length > 0) {
        this.achievements.setRecipeCount(this.crafting.getUnlockedRecipes().length);
      }
    }

    const eventChance = this.eventFrequency * (hours / 24);
    if (Math.random() < eventChance) {
      const event = this.events.drawRandomEvent();
      if (event) {
        newEvents.push(event);
        this.achievements.addEventCount(1);
        this.addMessage(`事件：${event.name} - ${event.description}`, 'warning');
      }
    }

    const achievementResult = this.achievements.checkAchievements();
    for (const msg of achievementResult.messages) {
      this.addMessage(msg, 'success');
      messages.push(msg);
    }
    newAchievements.push(...achievementResult.unlocked.map(a => a.id));

    for (const msg of weatherResult.messages) {
      const msgType = weatherChanged ? 'warning' : 'info';
      this.addMessage(msg, msgType as 'info' | 'warning' | 'danger' | 'success');
    }

    return {
      messages,
      weatherChanged,
      dayChanged,
      newEvents,
      newAchievements,
    };
  }

  gather(type: string, toolId?: string): {
    items: { itemId: string; quantity: number }[];
    messages: string[];
    toolUsed: boolean;
  } {
    const result = this.resources.gatherResources(type, toolId);
    
    if (result.items.length > 0) {
      this.achievements.addGatherCount(1);
      this.character.modifyStamina(-15);
    }

    for (const msg of result.messages) {
      this.addMessage(msg, 'info');
    }

    return result;
  }

  eat(itemId: string): { messages: string[]; gotPoisoned: boolean } {
    const food = this.resources.getFoodItem(itemId);
    if (!food) {
      return { messages: ['没有这种食物'], gotPoisoned: false };
    }

    if (!this.resources.hasItem(itemId)) {
      return { messages: ['没有足够的食物'], gotPoisoned: false };
    }

    const isSpoiled = this.resources.isFoodSpoiled(itemId);
    const result = this.character.eat({
      hungerRestore: food.hungerRestore,
      thirstRestore: food.thirstRestore,
      healthRestore: food.healthRestore,
      isSpoiled,
      poisonChance: food.poisonChance,
    });

    this.resources.removeItem(itemId, 1);
    this.achievements.incrementStat('itemsConsumed');

    for (const msg of result.messages) {
      this.addMessage(msg, result.gotPoisoned ? 'danger' : 'info');
    }

    return result;
  }

  drink(itemId: string): { message: string } {
    const item = this.resources.getItem(itemId);
    if (!item || item.type !== 'food') {
      return { message: '不能饮用' };
    }

    if (!this.resources.hasItem(itemId)) {
      return { message: '没有这种饮品' };
    }

    const foodItem = item as any;
    const result = this.character.drink(foodItem.thirstRestore ?? 20);
    this.resources.removeItem(itemId, 1);

    this.addMessage(result.message, 'info');
    return result;
  }

  useMedicine(itemId: string): { message: string; success: boolean } {
    const item = this.resources.getItem(itemId);
    if (!item || item.type !== 'medicine') {
      return { message: '这不是药品', success: false };
    }

    if (!this.resources.hasItem(itemId)) {
      return { message: '没有药品了', success: false };
    }

    const medicine = item as any;
    const messages: string[] = [];

    if (medicine.healthRestore > 0) {
      const result = this.character.modifyHealth(medicine.healthRestore);
      messages.push(result.message);
    }

    if (medicine.curesPoison) {
      const result = this.character.curePoison();
      if (result.message !== '你没有中毒') {
        messages.push(result.message);
      }
    }

    if (medicine.curesInjury) {
      const result = this.character.healInjury(30);
      if (result.message !== '你没有受伤') {
        messages.push(result.message);
      }
    }

    this.resources.removeItem(itemId, 1);
    
    const finalMessage = messages.length > 0 ? messages.join('；') : '使用了药品';
    this.addMessage(finalMessage, 'success');

    return { message: finalMessage, success: true };
  }

  craft(recipeId: string): {
    success: boolean;
    message: string;
    resultItem?: string;
    resultQuantity?: number;
  } {
    const inventoryMap = new Map<string, number>();
    for (const inv of this.resources.getInventory()) {
      inventoryMap.set(inv.item.id, inv.quantity);
    }

    const ownedTools = this.resources
      .getInventory()
      .filter(i => i.item.type === 'tool')
      .map(i => i.item.id);

    const ownedFacilities = this.camp.getOwnedFacilityIds();
    const craftingBonus = 1 + this.camp.getTotalCraftingBonus() / 100;

    const result = this.crafting.craft(
      recipeId,
      inventoryMap,
      ownedTools,
      ownedFacilities,
      craftingBonus
    );

    if (result.success) {
      this.achievements.addCraftCount(1);
      
      const recipe = this.crafting.getRecipe(recipeId);
      if (recipe) {
        const resultItem = this.resources.getItem(recipe.result.itemId);
        const msg = `制作了 ${result.resultQuantity} 个 ${resultItem?.name ?? recipe.result.itemId}`;
        this.addMessage(msg, 'success');
        result.message = msg;
      }
    } else {
      this.addMessage(result.message, 'warning');
    }

    return {
      success: result.success,
      message: result.message,
      resultItem: result.resultItem,
      resultQuantity: result.resultQuantity,
    };
  }

  buildFacility(facilityId: string): {
    success: boolean;
    message: string;
  } {
    const inventoryMap = new Map<string, number>();
    for (const inv of this.resources.getInventory()) {
      inventoryMap.set(inv.item.id, inv.quantity);
    }

    const result = this.camp.build(facilityId, inventoryMap);

    if (result.success) {
      this.achievements.setFacilityCount(this.camp.getBuiltFacilities().length);
      
      const recipeUnlocks = this.crafting.checkUnlocksByFacility(facilityId);
      if (recipeUnlocks.unlocked.length > 0) {
        this.achievements.setRecipeCount(this.crafting.getUnlockedRecipes().length);
        for (const msg of recipeUnlocks.messages) {
          this.addMessage(msg, 'success');
        }
      }
    }

    this.addMessage(result.message, result.success ? 'success' : 'warning');
    return { success: result.success, message: result.message };
  }

  getStatusSummary(): string {
    const charStatus = this.character.getStatusSummary();
    const day = this.weather.getDay();
    const hour = this.weather.getHour();
    const weather = this.weather.getWeatherName();
    
    return `第 ${day} 天 ${hour.toString().padStart(2, '0')}:00 | ${weather} | ${charStatus}`;
  }

  getAllTips(): string[] {
    const tips: string[] = [];
    
    tips.push(...this.character.getStatusTips());
    tips.push(...this.weather.getWeatherTips());
    tips.push(...this.resources.getResourceTips());
    tips.push(...this.crafting.getCraftingTips(
      new Map(this.resources.getInventory().map(i => [i.item.id, i.quantity])),
      this.resources.getInventory().filter(i => i.item.type === 'tool').map(i => i.item.id),
      this.camp.getOwnedFacilityIds()
    ));
    tips.push(...this.camp.getCampTips(
      new Map(this.resources.getInventory().map(i => [i.item.id, i.quantity]))
    ));
    tips.push(...this.achievements.getAchievementTips());
    tips.push(...this.events.getEventTips());

    return tips;
  }

  exportSave(): string {
    const saveData = {
      character: this.character.getStats(),
      weather: this.weather.getState(),
      inventory: this.resources.getInventory().map(i => ({
        id: i.item.id,
        quantity: i.quantity,
      })),
      facilities: this.camp.getAllFacilities().map(f => ({
        id: f.id,
        isBuilt: f.isBuilt,
        level: f.level,
      })),
      recipes: this.crafting.getAllRecipes().map(r => ({
        id: r.id,
        isUnlocked: r.isUnlocked,
      })),
      achievements: this.achievements.getAllAchievements().map(a => ({
        id: a.id,
        isUnlocked: a.isUnlocked,
        unlockedAt: a.unlockedAt,
      })),
      stats: this.achievements.getStats(),
      messages: this.getMessageLog(50),
      version: '1.0.0',
      savedAt: Date.now(),
    };

    return JSON.stringify(saveData, null, 2);
  }

  importSave(saveData: string): boolean {
    try {
      const data = JSON.parse(saveData);
      
      this.addMessage('导入存档成功', 'success');
      return true;
    } catch (e) {
      this.addMessage(`导入存档失败: ${e}`, 'danger');
      return false;
    }
  }
}

export * from './types';
export { CharacterManager } from './modules/CharacterManager';
export { ResourceManager } from './modules/ResourceManager';
export { WeatherManager } from './modules/WeatherManager';
export { CraftingManager } from './modules/CraftingManager';
export { CampManager } from './modules/CampManager';
export { EventManager } from './modules/EventManager';
export { AchievementManager } from './modules/AchievementManager';
