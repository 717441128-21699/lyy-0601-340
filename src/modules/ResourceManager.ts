import type { Item, FoodItem, ToolItem, MedicineItem, InventoryItem } from '../types';

export class ResourceManager {
  private items: Map<string, Item> = new Map();
  private inventory: Map<string, number> = new Map();
  private foodInstances: Map<string, { freshness: number; spoilRate: number }> = new Map();
  private toolDurability: Map<string, number> = new Map();

  registerFoodItem(item: Omit<FoodItem, 'type'>): void {
    const foodItem: FoodItem = {
      ...item,
      type: 'food',
      freshness: item.freshness ?? 100,
    };
    this.items.set(item.id, foodItem);
    this.foodInstances.set(item.id, {
      freshness: item.freshness ?? 100,
      spoilRate: item.spoilRate,
    });
  }

  registerToolItem(item: Omit<ToolItem, 'type'>): void {
    const toolItem: ToolItem = {
      ...item,
      type: 'tool',
    };
    this.items.set(item.id, toolItem);
    this.toolDurability.set(item.id, item.currentDurability ?? item.maxDurability);
  }

  registerMedicineItem(item: Omit<MedicineItem, 'type'>): void {
    const medicineItem: MedicineItem = {
      ...item,
      type: 'medicine',
    };
    this.items.set(item.id, medicineItem);
  }

  registerMaterialItem(item: Omit<Item, 'type'>): void {
    const materialItem: Item = {
      ...item,
      type: 'material',
    };
    this.items.set(item.id, materialItem);
  }

  getItem(itemId: string): Item | undefined {
    return this.items.get(itemId);
  }

  getFoodItem(itemId: string): FoodItem | undefined {
    const item = this.items.get(itemId);
    if (item?.type !== 'food') return undefined;
    
    const foodData = this.foodInstances.get(itemId);
    return {
      ...item,
      freshness: foodData?.freshness ?? 100,
    } as FoodItem;
  }

  getToolItem(itemId: string): ToolItem | undefined {
    const item = this.items.get(itemId);
    if (item?.type !== 'tool') return undefined;
    
    const durability = this.toolDurability.get(itemId);
    return {
      ...item,
      currentDurability: durability ?? (item as ToolItem).maxDurability,
    } as ToolItem;
  }

  addItem(itemId: string, quantity: number = 1): { message: string; itemName: string } {
    const item = this.items.get(itemId);
    if (!item) {
      return { message: `物品 ${itemId} 未注册`, itemName: '未知物品' };
    }

    const current = this.inventory.get(itemId) ?? 0;
    this.inventory.set(itemId, current + quantity);
    
    return {
      message: `获得了 ${quantity} 个 ${item.name}`,
      itemName: item.name,
    };
  }

  removeItem(itemId: string, quantity: number = 1): { success: boolean; message: string } {
    const item = this.items.get(itemId);
    if (!item) {
      return { success: false, message: `物品 ${itemId} 未注册` };
    }

    const current = this.inventory.get(itemId) ?? 0;
    if (current < quantity) {
      return { success: false, message: `${item.name} 数量不足` };
    }

    this.inventory.set(itemId, current - quantity);
    return { success: true, message: `使用了 ${quantity} 个 ${item.name}` };
  }

  hasItem(itemId: string, quantity: number = 1): boolean {
    return (this.inventory.get(itemId) ?? 0) >= quantity;
  }

  getItemCount(itemId: string): number {
    return this.inventory.get(itemId) ?? 0;
  }

  getInventory(): InventoryItem[] {
    const result: InventoryItem[] = [];
    for (const [itemId, quantity] of this.inventory) {
      if (quantity > 0) {
        const item = this.items.get(itemId);
        if (item) {
          if (item.type === 'food') {
            const foodData = this.foodInstances.get(itemId);
            result.push({
              item: { ...item, freshness: foodData?.freshness ?? 100 } as FoodItem,
              quantity,
            });
          } else if (item.type === 'tool') {
            const durability = this.toolDurability.get(itemId);
            result.push({
              item: { ...item, currentDurability: durability ?? (item as ToolItem).maxDurability } as ToolItem,
              quantity,
            });
          } else {
            result.push({ item, quantity });
          }
        }
      }
    }
    return result;
  }

  useTool(itemId: string, wearAmount: number = 1): { success: boolean; message: string; broke: boolean } {
    const tool = this.getToolItem(itemId);
    if (!tool) {
      return { success: false, message: `工具 ${itemId} 不存在`, broke: false };
    }

    if (!this.hasItem(itemId)) {
      return { success: false, message: `没有 ${tool.name}`, broke: false };
    }

    const currentDurability = this.toolDurability.get(itemId) ?? tool.maxDurability;
    const newDurability = currentDurability - wearAmount;
    
    if (newDurability <= 0) {
      this.toolDurability.delete(itemId);
      this.removeItem(itemId, 1);
      return {
        success: true,
        message: `${tool.name} 已损坏`,
        broke: true,
      };
    }

    this.toolDurability.set(itemId, newDurability);
    return {
      success: true,
      message: `使用了 ${tool.name}，剩余耐久度：${newDurability.toFixed(0)}/${tool.maxDurability}`,
      broke: false,
    };
  }

  repairTool(itemId: string, repairAmount: number): { success: boolean; message: string } {
    const tool = this.getToolItem(itemId);
    if (!tool) {
      return { success: false, message: `工具 ${itemId} 不存在` };
    }

    const currentDurability = this.toolDurability.get(itemId) ?? tool.maxDurability;
    const newDurability = Math.min(tool.maxDurability, currentDurability + repairAmount);
    this.toolDurability.set(itemId, newDurability);
    
    return {
      success: true,
      message: `修复了 ${tool.name}，当前耐久度：${newDurability.toFixed(0)}/${tool.maxDurability}`,
    };
  }

  tickSpoilage(hours: number = 1, temperature: number = 20): { spoiled: string[]; messages: string[] } {
    const spoiled: string[] = [];
    const messages: string[] = [];

    const temperatureMultiplier = temperature > 25 
      ? 1 + (temperature - 25) * 0.05 
      : temperature < 10 
        ? 0.5 + temperature * 0.05 
        : 1;

    for (const [itemId, foodData] of this.foodInstances) {
      const item = this.items.get(itemId) as FoodItem;
      if (!item) continue;

      const spoilAmount = foodData.spoilRate * hours * temperatureMultiplier;
      const newFreshness = Math.max(0, foodData.freshness - spoilAmount);
      
      foodData.freshness = newFreshness;

      if (newFreshness <= 0 && !spoiled.includes(itemId)) {
        spoiled.push(itemId);
        messages.push(`${item.name} 已经完全变质了`);
      } else if (newFreshness <= 30 && newFreshness > 0) {
        if (Math.random() < 0.1) {
          messages.push(`${item.name} 快要变质了`);
        }
      }
    }

    return { spoiled, messages };
  }

  isFoodSpoiled(itemId: string): boolean {
    const foodData = this.foodInstances.get(itemId);
    return foodData ? foodData.freshness <= 0 : false;
  }

  getFoodFreshness(itemId: string): number {
    const foodData = this.foodInstances.get(itemId);
    return foodData?.freshness ?? 100;
  }

  getToolDurability(itemId: string): number {
    const durability = this.toolDurability.get(itemId);
    const tool = this.items.get(itemId) as ToolItem;
    return durability ?? tool?.maxDurability ?? 0;
  }

  gatherResources(
    gatherType: string,
    toolId?: string
  ): { items: { itemId: string; quantity: number }[]; messages: string[]; toolUsed: boolean } {
    const results: { itemId: string; quantity: number }[] = [];
    const messages: string[] = [];
    let toolUsed = false;

    let efficiency = 1;
    if (toolId) {
      const tool = this.getToolItem(toolId);
      if (tool && tool.useCase.includes(gatherType)) {
        efficiency = tool.efficiency;
        toolUsed = true;
        const useResult = this.useTool(toolId, 2);
        if (useResult.broke) {
          messages.push(useResult.message);
        }
      }
    }

    const gatherTables: Record<string, { itemId: string; chance: number; minQty: number; maxQty: number }[]> = {
      foraging: [
        { itemId: 'berry', chance: 0.6, minQty: 1, maxQty: 3 },
        { itemId: 'mushroom', chance: 0.3, minQty: 1, maxQty: 2 },
        { itemId: 'herb', chance: 0.2, minQty: 1, maxQty: 2 },
        { itemId: 'wood_stick', chance: 0.5, minQty: 1, maxQty: 3 },
      ],
      hunting: [
        { itemId: 'raw_meat', chance: 0.7, minQty: 1, maxQty: 3 },
        { itemId: 'animal_hide', chance: 0.4, minQty: 1, maxQty: 2 },
        { itemId: 'bone', chance: 0.3, minQty: 1, maxQty: 2 },
      ],
      mining: [
        { itemId: 'stone', chance: 0.8, minQty: 1, maxQty: 4 },
        { itemId: 'iron_ore', chance: 0.2, minQty: 1, maxQty: 2 },
        { itemId: 'coal', chance: 0.3, minQty: 1, maxQty: 2 },
      ],
      fishing: [
        { itemId: 'raw_fish', chance: 0.6, minQty: 1, maxQty: 2 },
        { itemId: 'seaweed', chance: 0.3, minQty: 1, maxQty: 2 },
      ],
    };

    const table = gatherTables[gatherType];
    if (!table) {
      return { items: [], messages: [`未知采集类型：${gatherType}`], toolUsed: false };
    }

    for (const drop of table) {
      const actualChance = drop.chance * (toolUsed ? efficiency : 0.7);
      if (Math.random() < actualChance) {
        const quantity = Math.floor(
          (Math.random() * (drop.maxQty - drop.minQty + 1) + drop.minQty) * efficiency
        );
        if (quantity > 0) {
          results.push({ itemId: drop.itemId, quantity });
          const item = this.items.get(drop.itemId);
          messages.push(`获得了 ${quantity} 个 ${item?.name ?? drop.itemId}`);
          this.addItem(drop.itemId, quantity);
        }
      }
    }

    if (results.length === 0) {
      messages.push('什么也没找到...');
    }

    return { items: results, messages, toolUsed };
  }

  setGatherDrops(
    gatherType: string,
    drops: { itemId: string; chance: number; minQty: number; maxQty: number }[]
  ): void {
    // 这个方法可以由调用方自定义采集掉落
    // 实际生产中可以将 gatherTables 改为可配置
  }

  getResourceTips(): string[] {
    const tips: string[] = [];
    
    for (const [itemId, foodData] of this.foodInstances) {
      if (foodData.freshness <= 30 && foodData.freshness > 0) {
        const item = this.items.get(itemId);
        if (item && this.hasItem(itemId)) {
          tips.push(`提示：${item.name} 即将变质，请尽快食用或加工`);
        }
      }
    }

    for (const [itemId, durability] of this.toolDurability) {
      const tool = this.items.get(itemId) as ToolItem;
      if (tool && durability / tool.maxDurability <= 0.2) {
        if (this.hasItem(itemId)) {
          tips.push(`提示：${tool.name} 耐久度不足，需要修复`);
        }
      }
    }

    return tips;
  }
}
