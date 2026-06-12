import type { CharacterStats } from '../types';

export class CharacterManager {
  private stats: CharacterStats;

  constructor(initialStats?: Partial<CharacterStats>) {
    this.stats = {
      health: 100,
      hunger: 100,
      thirst: 100,
      temperature: 37,
      stamina: 100,
      maxHealth: 100,
      maxHunger: 100,
      maxThirst: 100,
      maxStamina: 100,
      isPoisoned: false,
      poisonDuration: 0,
      isInjured: false,
      injurySeverity: 0,
      ...initialStats,
    };
  }

  getStats(): Readonly<CharacterStats> {
    return { ...this.stats };
  }

  getHealth(): number {
    return this.stats.health;
  }

  getHunger(): number {
    return this.stats.hunger;
  }

  getThirst(): number {
    return this.stats.thirst;
  }

  getTemperature(): number {
    return this.stats.temperature;
  }

  getStamina(): number {
    return this.stats.stamina;
  }

  modifyHealth(amount: number): { message: string; isDanger: boolean } {
    const oldHealth = this.stats.health;
    this.stats.health = Math.max(0, Math.min(this.stats.maxHealth, this.stats.health + amount));
    
    let message = '';
    let isDanger = false;
    
    if (amount > 0) {
      message = `生命值恢复了 ${amount.toFixed(1)} 点`;
    } else {
      message = `生命值减少了 ${Math.abs(amount).toFixed(1)} 点`;
      if (this.stats.health <= 20) {
        isDanger = true;
        message += '，情况危急！';
      }
    }
    
    return { message, isDanger };
  }

  modifyHunger(amount: number): { message: string; isDanger: boolean } {
    this.stats.hunger = Math.max(0, Math.min(this.stats.maxHunger, this.stats.hunger + amount));
    
    let message = '';
    let isDanger = false;
    
    if (amount > 0) {
      message = `饱食度增加了 ${amount.toFixed(1)} 点`;
    } else {
      message = `饱食度减少了 ${Math.abs(amount).toFixed(1)} 点`;
      if (this.stats.hunger <= 20) {
        isDanger = true;
        message += '，你感到非常饥饿！';
      }
    }
    
    return { message, isDanger };
  }

  modifyThirst(amount: number): { message: string; isDanger: boolean } {
    this.stats.thirst = Math.max(0, Math.min(this.stats.maxThirst, this.stats.thirst + amount));
    
    let message = '';
    let isDanger = false;
    
    if (amount > 0) {
      message = `口渴度降低了 ${amount.toFixed(1)} 点`;
    } else {
      message = `口渴度增加了 ${Math.abs(amount).toFixed(1)} 点`;
      if (this.stats.thirst <= 20) {
        isDanger = true;
        message += '，你感到极度口渴！';
      }
    }
    
    return { message, isDanger };
  }

  modifyTemperature(amount: number): { message: string; isDanger: boolean } {
    this.stats.temperature = Math.max(30, Math.min(42, this.stats.temperature + amount));
    
    let message = '';
    let isDanger = false;
    
    if (amount > 0) {
      message = `体温上升了 ${amount.toFixed(1)}°C`;
    } else {
      message = `体温下降了 ${Math.abs(amount).toFixed(1)}°C`;
    }
    
    if (this.stats.temperature >= 40) {
      isDanger = true;
      message += '，你中暑了！';
    } else if (this.stats.temperature <= 33) {
      isDanger = true;
      message += '，你感到体温过低！';
    }
    
    return { message, isDanger };
  }

  modifyStamina(amount: number): { message: string; isDanger: boolean } {
    this.stats.stamina = Math.max(0, Math.min(this.stats.maxStamina, this.stats.stamina + amount));
    
    let message = '';
    let isDanger = false;
    
    if (amount > 0) {
      message = `耐力恢复了 ${amount.toFixed(1)} 点`;
    } else {
      message = `耐力消耗了 ${Math.abs(amount).toFixed(1)} 点`;
      if (this.stats.stamina <= 10) {
        isDanger = true;
        message += '，你精疲力竭！';
      }
    }
    
    return { message, isDanger };
  }

  applyPoison(duration: number, damagePerTick: number = 2): { message: string } {
    this.stats.isPoisoned = true;
    this.stats.poisonDuration = Math.max(this.stats.poisonDuration, duration);
    return { message: `你中毒了！将持续 ${duration} 小时，每小时受到 ${damagePerTick} 点伤害` };
  }

  curePoison(): { message: string } {
    if (this.stats.isPoisoned) {
      this.stats.isPoisoned = false;
      this.stats.poisonDuration = 0;
      return { message: '毒素已被清除' };
    }
    return { message: '你没有中毒' };
  }

  applyInjury(severity: number): { message: string } {
    this.stats.isInjured = true;
    this.stats.injurySeverity = Math.min(100, this.stats.injurySeverity + severity);
    return { message: `你受伤了！伤势严重程度：${this.stats.injurySeverity.toFixed(1)}%` };
  }

  healInjury(amount: number): { message: string } {
    if (!this.stats.isInjured) {
      return { message: '你没有受伤' };
    }
    
    this.stats.injurySeverity = Math.max(0, this.stats.injurySeverity - amount);
    if (this.stats.injurySeverity <= 0) {
      this.stats.isInjured = false;
      return { message: '伤势已完全痊愈' };
    }
    return { message: `伤势减轻了，当前严重程度：${this.stats.injurySeverity.toFixed(1)}%` };
  }

  tick(hours: number = 1): { messages: string[]; healthChanged: number } {
    const messages: string[] = [];
    let totalHealthChange = 0;

    const hungerDecay = 2 * hours;
    const thirstDecay = 3 * hours;
    const staminaRegen = this.stats.stamina < this.stats.maxStamina ? 5 * hours : 0;

    const hungerResult = this.modifyHunger(-hungerDecay);
    const thirstResult = this.modifyThirst(-thirstDecay);
    
    if (staminaRegen > 0) {
      this.modifyStamina(staminaRegen);
    }

    if (this.stats.hunger <= 0) {
      const damage = 5 * hours;
      const result = this.modifyHealth(-damage);
      totalHealthChange -= damage;
      messages.push(`饥饿造成了 ${damage} 点伤害`);
    }

    if (this.stats.thirst <= 0) {
      const damage = 8 * hours;
      const result = this.modifyHealth(-damage);
      totalHealthChange -= damage;
      messages.push(`口渴造成了 ${damage} 点伤害`);
    }

    if (this.stats.isPoisoned) {
      const poisonDamage = 3 * hours;
      this.modifyHealth(-poisonDamage);
      totalHealthChange -= poisonDamage;
      this.stats.poisonDuration -= hours;
      messages.push(`中毒造成了 ${poisonDamage} 点伤害`);
      
      if (this.stats.poisonDuration <= 0) {
        this.stats.isPoisoned = false;
        this.stats.poisonDuration = 0;
        messages.push('毒素已自然消退');
      }
    }

    if (this.stats.isInjured && this.stats.injurySeverity > 0) {
      const injuryPenalty = this.stats.injurySeverity * 0.01 * hours;
      this.modifyStamina(-injuryPenalty * 2);
    }

    return { messages, healthChanged: totalHealthChange };
  }

  eat(food: { hungerRestore: number; thirstRestore: number; healthRestore: number; isSpoiled: boolean; poisonChance: number }): 
    { messages: string[]; gotPoisoned: boolean } 
  {
    const messages: string[] = [];
    let gotPoisoned = false;

    if (food.isSpoiled) {
      messages.push('食物已经变质了...');
      if (Math.random() < food.poisonChance) {
        this.applyPoison(24);
        gotPoisoned = true;
        messages.push('你食物中毒了！');
      }
    }

    if (food.hungerRestore > 0) {
      const result = this.modifyHunger(food.hungerRestore);
      messages.push(result.message);
    }

    if (food.thirstRestore > 0) {
      const result = this.modifyThirst(food.thirstRestore);
      messages.push(result.message);
    }

    if (food.healthRestore > 0) {
      const result = this.modifyHealth(food.healthRestore);
      messages.push(result.message);
    }

    return { messages, gotPoisoned };
  }

  drink(amount: number): { message: string } {
    const result = this.modifyThirst(amount);
    return { message: result.message };
  }

  rest(hours: number): { message: string; staminaRecovered: number } {
    const staminaGain = 10 * hours;
    const actualGain = Math.min(staminaGain, this.stats.maxStamina - this.stats.stamina);
    this.modifyStamina(staminaGain);
    
    const healthRegen = 2 * hours;
    if (this.stats.health < this.stats.maxHealth) {
      this.modifyHealth(healthRegen);
    }
    
    return {
      message: `休息了 ${hours} 小时，恢复了 ${actualGain.toFixed(1)} 点耐力`,
      staminaRecovered: actualGain,
    };
  }

  isAlive(): boolean {
    return this.stats.health > 0;
  }

  getStatusSummary(): string {
    const statuses: string[] = [];
    
    if (this.stats.health <= 20) statuses.push('重伤');
    else if (this.stats.health <= 50) statuses.push('轻伤');
    
    if (this.stats.hunger <= 20) statuses.push('饥饿');
    if (this.stats.thirst <= 20) statuses.push('口渴');
    
    if (this.stats.temperature >= 39) statuses.push('发热');
    else if (this.stats.temperature <= 34) statuses.push('失温');
    
    if (this.stats.stamina <= 20) statuses.push('疲惫');
    
    if (this.stats.isPoisoned) statuses.push('中毒');
    if (this.stats.isInjured) statuses.push('受伤');
    
    return statuses.length > 0 ? statuses.join('、') : '状态良好';
  }

  getStatusTips(): string[] {
    const tips: string[] = [];
    
    if (this.stats.hunger < 30) {
      tips.push('提示：尽快寻找食物，饥饿会持续损失生命值');
    }
    if (this.stats.thirst < 30) {
      tips.push('提示：赶紧补充水分，脱水比饥饿更危险');
    }
    if (this.stats.temperature < 35) {
      tips.push('提示：体温过低，需要生火或寻找温暖的地方');
    }
    if (this.stats.temperature > 39) {
      tips.push('提示：体温过高，需要降温或寻找阴凉处');
    }
    if (this.stats.stamina < 20) {
      tips.push('提示：耐力不足，建议休息恢复');
    }
    if (this.stats.isPoisoned) {
      tips.push('提示：中毒状态会持续掉血，寻找解毒草药');
    }
    if (this.stats.isInjured) {
      tips.push('提示：受伤状态会影响行动，尽快治疗');
    }
    
    return tips;
  }
}
