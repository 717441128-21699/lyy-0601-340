import type { Recipe } from '../types';

export class CraftingManager {
  private recipes: Map<string, Recipe> = new Map();
  private currentDay: number = 1;

  registerRecipe(recipe: Omit<Recipe, 'isUnlocked'> & { isUnlocked?: boolean }): void {
    const newRecipe: Recipe = {
      ...recipe,
      isUnlocked: recipe.isUnlocked ?? !recipe.unlockCondition,
    };
    this.recipes.set(recipe.id, newRecipe);
  }

  registerRecipes(recipes: (Omit<Recipe, 'isUnlocked'> & { isUnlocked?: boolean })[]): void {
    for (const recipe of recipes) {
      this.registerRecipe(recipe);
    }
  }

  getRecipe(recipeId: string): Recipe | undefined {
    return this.recipes.get(recipeId);
  }

  getAllRecipes(): Recipe[] {
    return Array.from(this.recipes.values());
  }

  getUnlockedRecipes(): Recipe[] {
    return Array.from(this.recipes.values()).filter(r => r.isUnlocked);
  }

  getLockedRecipes(): Recipe[] {
    return Array.from(this.recipes.values()).filter(r => !r.isUnlocked);
  }

  unlockRecipe(recipeId: string): { success: boolean; message: string } {
    const recipe = this.recipes.get(recipeId);
    if (!recipe) {
      return { success: false, message: `配方 ${recipeId} 不存在` };
    }

    if (recipe.isUnlocked) {
      return { success: false, message: `${recipe.name} 已经解锁了` };
    }

    recipe.isUnlocked = true;
    return { success: true, message: `解锁了新配方：${recipe.name}` };
  }

  checkUnlocksByDay(day: number): { unlocked: string[]; messages: string[] } {
    this.currentDay = day;
    const unlocked: string[] = [];
    const messages: string[] = [];

    for (const recipe of this.recipes.values()) {
      if (!recipe.isUnlocked && recipe.unlockCondition?.type === 'day') {
        const requiredDay = recipe.unlockCondition.value as number;
        if (day >= requiredDay) {
          recipe.isUnlocked = true;
          unlocked.push(recipe.id);
          messages.push(`解锁了新配方：${recipe.name}`);
        }
      }
    }

    return { unlocked, messages };
  }

  checkUnlocksByFacility(facilityId: string): { unlocked: string[]; messages: string[] } {
    const unlocked: string[] = [];
    const messages: string[] = [];

    for (const recipe of this.recipes.values()) {
      if (!recipe.isUnlocked && recipe.unlockCondition?.type === 'facility') {
        if (recipe.unlockCondition.value === facilityId) {
          recipe.isUnlocked = true;
          unlocked.push(recipe.id);
          messages.push(`解锁了新配方：${recipe.name}`);
        }
      }
    }

    return { unlocked, messages };
  }

  checkUnlocksByEvent(eventId: string): { unlocked: string[]; messages: string[] } {
    const unlocked: string[] = [];
    const messages: string[] = [];

    for (const recipe of this.recipes.values()) {
      if (!recipe.isUnlocked && recipe.unlockCondition?.type === 'event') {
        if (recipe.unlockCondition.value === eventId) {
          recipe.isUnlocked = true;
          unlocked.push(recipe.id);
          messages.push(`解锁了新配方：${recipe.name}`);
        }
      }
    }

    return { unlocked, messages };
  }

  canCraft(
    recipeId: string,
    inventory: Map<string, number>,
    ownedTools: string[],
    ownedFacilities: string[]
  ): { canCraft: boolean; reason: string; missingItems: string[] } {
    const recipe = this.recipes.get(recipeId);
    if (!recipe) {
      return { canCraft: false, reason: '配方不存在', missingItems: [] };
    }

    if (!recipe.isUnlocked) {
      return { canCraft: false, reason: '配方未解锁', missingItems: [] };
    }

    const missingItems: string[] = [];

    for (const ingredient of recipe.ingredients) {
      const have = inventory.get(ingredient.itemId) ?? 0;
      if (have < ingredient.quantity) {
        missingItems.push(ingredient.itemId);
      }
    }

    if (missingItems.length > 0) {
      return { canCraft: false, reason: '材料不足', missingItems };
    }

    for (const tool of recipe.requiredTools) {
      if (!ownedTools.includes(tool)) {
        return { canCraft: false, reason: `缺少工具：${tool}`, missingItems: [] };
      }
    }

    for (const facility of recipe.requiredFacilities) {
      if (!ownedFacilities.includes(facility)) {
        return { canCraft: false, reason: `缺少设施：${facility}`, missingItems: [] };
      }
    }

    return { canCraft: true, reason: '可以制作', missingItems: [] };
  }

  craft(
    recipeId: string,
    inventory: Map<string, number>,
    ownedTools: string[],
    ownedFacilities: string[],
    craftingBonus: number = 1
  ): { 
    success: boolean; 
    message: string; 
    resultItem?: string; 
    resultQuantity?: number;
    itemsConsumed: { itemId: string; quantity: number }[];
  } {
    const checkResult = this.canCraft(recipeId, inventory, ownedTools, ownedFacilities);
    if (!checkResult.canCraft) {
      return { success: false, message: checkResult.reason, itemsConsumed: [] };
    }

    const recipe = this.recipes.get(recipeId)!;

    const itemsConsumed: { itemId: string; quantity: number }[] = [];
    for (const ingredient of recipe.ingredients) {
      const current = inventory.get(ingredient.itemId) ?? 0;
      inventory.set(ingredient.itemId, current - ingredient.quantity);
      itemsConsumed.push({ itemId: ingredient.itemId, quantity: ingredient.quantity });
    }

    const resultQuantity = Math.floor(recipe.result.quantity * craftingBonus);

    const currentResult = inventory.get(recipe.result.itemId) ?? 0;
    inventory.set(recipe.result.itemId, currentResult + resultQuantity);

    return {
      success: true,
      message: `制作了 ${resultQuantity} 个 [配方结果]`,
      resultItem: recipe.result.itemId,
      resultQuantity,
      itemsConsumed,
    };
  }

  getCraftingTime(recipeId: string, craftingSpeedBonus: number = 1): number {
    const recipe = this.recipes.get(recipeId);
    if (!recipe) return 0;
    return Math.max(0.5, recipe.craftingTime / craftingSpeedBonus);
  }

  getRecipesByCategory(category: 'food' | 'tool' | 'medicine' | 'material' | 'facility'): Recipe[] {
    // 简单的分类逻辑，可以根据 recipe.id 前缀或添加 category 字段
    return this.getAllRecipes().filter(r => {
      if (category === 'food') return r.id.includes('food') || r.id.includes('cook');
      if (category === 'tool') return r.id.includes('tool') || r.id.includes('weapon');
      if (category === 'medicine') return r.id.includes('medicine') || r.id.includes('herb');
      if (category === 'material') return r.id.includes('material') || r.id.includes('process');
      if (category === 'facility') return r.id.includes('facility') || r.id.includes('build');
      return true;
    });
  }

  getCraftingTips(
    inventory: Map<string, number>,
    ownedTools: string[],
    ownedFacilities: string[]
  ): string[] {
    const tips: string[] = [];

    for (const recipe of this.recipes.values()) {
      if (!recipe.isUnlocked) continue;

      const check = this.canCraft(recipe.id, inventory, ownedTools, ownedFacilities);
      if (check.canCraft) {
        tips.push(`提示：你有足够的材料制作 ${recipe.name}`);
        if (tips.length >= 3) break;
      } else if (check.missingItems.length === 1) {
        tips.push(`提示：再收集一些材料就可以制作 ${recipe.name} 了`);
        if (tips.length >= 3) break;
      }
    }

    const lockedCount = this.getLockedRecipes().length;
    if (lockedCount > 0) {
      tips.push(`还有 ${lockedCount} 个配方待解锁`);
    }

    return tips;
  }
}
