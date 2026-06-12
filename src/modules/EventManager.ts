import type { GameEvent, EventChoice, EventEffect, EventCategory, EventType } from '../types';

export class EventManager {
  private events: Map<string, GameEvent> = new Map();
  private triggeredEvents: Set<string> = new Set();
  private cooldownEvents: Map<string, number> = new Map();
  private currentDay: number = 1;

  constructor() {
    this.initializeDefaultEvents();
  }

  private initializeDefaultEvents(): void {
    const defaultEvents: GameEvent[] = [
      {
        id: 'lost_forest',
        name: '森林迷路',
        category: 'lost',
        type: 'negative',
        description: '你在森林中迷失了方向，找不到回去的路...',
        probability: 0.15,
        minDay: 1,
        message: '你在森林里迷路了！',
        choices: [
          {
            id: 'wait',
            text: '原地等待，节省体力',
            effects: [
              { type: 'stamina', value: 10, message: '你保存了一些体力' },
              { type: 'hunger', value: -15, message: '但饥饿感越来越强' },
              { type: 'thirst', value: -20, message: '口渴也越来越严重' },
            ],
          },
          {
            id: 'explore',
            text: '继续探索寻找出路',
            effects: [
              { type: 'stamina', value: -30, message: '你耗尽了大量体力' },
              { type: 'health', value: -10, message: '在灌木丛中受了些伤' },
            ],
          },
          {
            id: 'climb',
            text: '爬上高处观察地形',
            effects: [
              { type: 'stamina', value: -20, message: '攀爬消耗了体力' },
              { type: 'hunger', value: -10, message: '' },
            ],
          },
        ],
        effects: [{ type: 'stamina', value: -15 }],
      },
      {
        id: 'wolf_attack',
        name: '狼群袭击',
        category: 'attack',
        type: 'negative',
        description: '一群饥饿的狼盯上了你！',
        probability: 0.1,
        minDay: 3,
        message: '狼群正在逼近！',
        choices: [
          {
            id: 'fight',
            text: '拿起武器战斗',
            effects: [
              { type: 'health', value: -25, message: '你在战斗中受了伤' },
              { type: 'stamina', value: -40, message: '战斗耗尽了你的体力' },
            ],
            requirements: [{ type: 'item', id: 'stone_axe' }],
          },
          {
            id: 'run',
            text: '拼命逃跑',
            effects: [
              { type: 'stamina', value: -50, message: '你跑得精疲力竭' },
              { type: 'health', value: -15, message: '逃跑时被抓伤了' },
            ],
          },
          {
            id: 'climb_tree',
            text: '爬上树躲避',
            effects: [
              { type: 'stamina', value: -20, message: '爬树消耗了体力' },
              { type: 'hunger', value: -15, message: '在树上等了很久' },
            ],
          },
        ],
        effects: [{ type: 'health', value: -20 }],
      },
      {
        id: 'rescue_signal',
        name: '救援信号',
        category: 'rescue',
        type: 'positive',
        description: '你发现了一个废弃的求救信号塔，也许可以修好它...',
        probability: 0.05,
        minDay: 5,
        message: '你发现了一个信号塔！',
        choices: [
          {
            id: 'repair',
            text: '尝试修复信号塔',
            effects: [
              { type: 'stamina', value: -25, message: '修复工作很辛苦' },
            ],
          },
          {
            id: 'salvage',
            text: '拆解零件带走',
            effects: [
              { type: 'item', target: 'iron_ore', value: 3, message: '获得了一些金属零件' },
              { type: 'stamina', value: -15, message: '' },
            ],
          },
          {
            id: 'leave',
            text: '离开这里',
            effects: [],
          },
        ],
        effects: [],
      },
      {
        id: 'abandoned_camp',
        name: '废弃营地',
        category: 'discovery',
        type: 'positive',
        description: '你发现了一个废弃的营地，里面可能还有些有用的东西...',
        probability: 0.12,
        minDay: 2,
        message: '你发现了一个废弃的营地',
        choices: [
          {
            id: 'search_carefully',
            text: '仔细搜索',
            effects: [
              { type: 'item', target: 'canned_food', value: 2, message: '找到了一些罐头' },
              { type: 'item', target: 'medicine', value: 1, message: '还有一些药品' },
              { type: 'stamina', value: -20, message: '搜索花了不少时间' },
            ],
          },
          {
            id: 'search_quick',
            text: '快速翻找',
            effects: [
              { type: 'item', target: 'wood_stick', value: 5, message: '找到了一些木材' },
              { type: 'stamina', value: -10, message: '' },
            ],
          },
          {
            id: 'rest',
            text: '在这里休息一下',
            effects: [
              { type: 'stamina', value: 30, message: '你好好休息了一下' },
              { type: 'health', value: 5, message: '状态恢复了一些' },
            ],
          },
        ],
        effects: [],
      },
      {
        id: 'sudden_storm',
        name: '突如其来的暴风雨',
        category: 'weather',
        type: 'negative',
        description: '天空突然暗了下来，一场暴风雨即将来临！',
        probability: 0.1,
        minDay: 2,
        message: '暴风雨来了！',
        choices: [
          {
            id: 'find_shelter',
            text: '寻找避雨的地方',
            effects: [
              { type: 'stamina', value: -15, message: '寻找避身处消耗了体力' },
              { type: 'temperature', value: -2, message: '还是有点冷' },
            ],
          },
          {
            id: 'return_camp',
            text: '冒雨赶回营地',
            effects: [
              { type: 'stamina', value: -35, message: '冒雨赶路非常疲惫' },
              { type: 'health', value: -10, message: '淋了雨可能会生病' },
              { type: 'temperature', value: -5, message: '体温下降了' },
            ],
          },
          {
            id: 'wait_out',
            text: '原地等待雨停',
            effects: [
              { type: 'health', value: -15, message: '淋雨让你生病了' },
              { type: 'temperature', value: -4, message: '体温下降了' },
              { type: 'stamina', value: -10, message: '' },
            ],
          },
        ],
        effects: [{ type: 'health', value: -5 }],
      },
      {
        id: 'food_poisoning',
        name: '食物中毒',
        category: 'illness',
        type: 'negative',
        description: '你的肚子开始剧痛，可能是吃了不干净的东西...',
        probability: 0.08,
        minDay: 2,
        message: '你食物中毒了！',
        effects: [
          { type: 'health', value: -20, message: '食物中毒让你非常虚弱' },
          { type: 'stamina', value: -30, message: '' },
          { type: 'poison', value: 24, message: '你中毒了' },
        ],
        choices: [
          {
            id: 'rest',
            text: '躺下休息',
            effects: [
              { type: 'stamina', value: 10, message: '稍微舒服了一点' },
            ],
          },
          {
            id: 'herb',
            text: '服用草药',
            effects: [
              { type: 'health', value: 15, message: '草药起了作用' },
            ],
            requirements: [{ type: 'item', id: 'herb' }],
          },
        ],
      },
      {
        id: 'trader_visit',
        name: '神秘商人',
        category: 'trader',
        type: 'neutral',
        description: '一个神秘的旅行商人出现在营地附近...',
        probability: 0.08,
        minDay: 4,
        message: '一位神秘商人来访',
        choices: [
          {
            id: 'trade',
            text: '看看他有什么货',
            effects: [],
          },
          {
            id: 'ignore',
            text: '保持警惕，不与他接触',
            effects: [],
          },
        ],
        effects: [],
      },
      {
        id: 'survivor_found',
        name: '发现幸存者',
        category: 'survivor',
        type: 'story',
        description: '你发现了另一个受伤的幸存者...',
        probability: 0.06,
        minDay: 5,
        message: '你发现了一个幸存者！',
        choices: [
          {
            id: 'help',
            text: '救助他',
            effects: [
              { type: 'health', value: -5, message: '救助过程中消耗了精力' },
            ],
            requirements: [{ type: 'item', id: 'medicine' }],
          },
          {
            id: 'share',
            text: '分享一些食物',
            effects: [
              { type: 'hunger', value: -20, message: '你分享了一些食物' },
            ],
          },
          {
            id: 'leave',
            text: '离开，你自己都难保',
            effects: [
              { type: 'stamina', value: -10, message: '心里有些不安' },
            ],
          },
        ],
        effects: [],
      },
      {
        id: 'berry_bush',
        name: '浆果丛',
        category: 'discovery',
        type: 'positive',
        description: '你发现了一丛野生浆果！',
        probability: 0.2,
        minDay: 1,
        message: '发现了浆果丛！',
        effects: [
          { type: 'item', target: 'berry', value: 5, message: '采集了一些浆果' },
        ],
      },
      {
        id: 'broken_leg',
        name: '摔断了腿',
        category: 'illness',
        type: 'negative',
        description: '你不小心从岩石上滑了下来，腿好像摔断了...',
        probability: 0.05,
        minDay: 3,
        message: '你的腿受伤了！',
        effects: [
          { type: 'health', value: -25, message: '剧烈的疼痛让你几乎昏厥' },
          { type: 'injury', value: 50, message: '腿部严重受伤' },
          { type: 'stamina', value: -40, message: '' },
        ],
        choices: [
          {
            id: 'bandage',
            text: '用绷带包扎',
            effects: [
              { type: 'health', value: 10, message: '包扎后好多了' },
              { type: 'injury', value: -20, message: '伤势减轻了' },
            ],
            requirements: [{ type: 'item', id: 'bandage' }],
          },
          {
            id: 'rest',
            text: '就地休息',
            effects: [
              { type: 'stamina', value: 5, message: '' },
            ],
          },
        ],
      },
      {
        id: 'lucky_find',
        name: '幸运发现',
        category: 'discovery',
        type: 'positive',
        description: '你在地上发现了一个背包！',
        probability: 0.08,
        minDay: 1,
        message: '你发现了一个背包！',
        effects: [
          { type: 'item', target: 'canned_food', value: 1, message: '里面有一罐食物' },
          { type: 'item', target: 'water_bottle', value: 1, message: '还有一瓶水' },
        ],
      },
      {
        id: 'cold_night',
        name: '寒冷的夜晚',
        category: 'weather',
        type: 'negative',
        description: '今晚格外寒冷，寒风刺骨...',
        probability: 0.12,
        minDay: 1,
        message: '这是一个寒冷的夜晚',
        effects: [
          { type: 'temperature', value: -3, message: '体温下降了' },
          { type: 'stamina', value: -15, message: '寒冷让你睡不好觉' },
        ],
        choices: [
          {
            id: 'fire',
            text: '生火取暖',
            effects: [
              { type: 'temperature', value: 5, message: '火让你暖和起来' },
              { type: 'stamina', value: 10, message: '你睡得好多了' },
            ],
          },
          {
            id: 'endure',
            text: '咬牙坚持',
            effects: [
              { type: 'health', value: -10, message: '寒冷对你造成了伤害' },
            ],
          },
        ],
      },
    ];

    for (const event of defaultEvents) {
      this.events.set(event.id, event);
    }
  }

  registerEvent(event: GameEvent): void {
    this.events.set(event.id, event);
  }

  getEvent(eventId: string): GameEvent | undefined {
    return this.events.get(eventId);
  }

  getAllEvents(): GameEvent[] {
    return Array.from(this.events.values());
  }

  getEventsByCategory(category: EventCategory): GameEvent[] {
    return Array.from(this.events.values()).filter(e => e.category === category);
  }

  getEventsByType(type: EventType): GameEvent[] {
    return Array.from(this.events.values()).filter(e => e.type === type);
  }

  setCurrentDay(day: number): void {
    this.currentDay = day;
    
    for (const [eventId, cooldown] of this.cooldownEvents) {
      if (day >= cooldown) {
        this.cooldownEvents.delete(eventId);
      }
    }
  }

  drawRandomEvent(
    category?: EventCategory,
    customProbability?: number
  ): GameEvent | null {
    let candidates = Array.from(this.events.values());

    candidates = candidates.filter(e => {
      if (this.currentDay < e.minDay) return false;
      if (e.maxDay && this.currentDay > e.maxDay) return false;
      if (this.triggeredEvents.has(e.id) && e.type !== 'story') return false;
      if (this.cooldownEvents.has(e.id)) return false;
      if (category && e.category !== category) return false;
      return true;
    });

    if (candidates.length === 0) {
      return null;
    }

    let totalProbability = 0;
    for (const event of candidates) {
      const prob = customProbability ?? event.probability;
      totalProbability += prob;
    }

    let random = Math.random() * totalProbability;
    
    for (const event of candidates) {
      const prob = customProbability ?? event.probability;
      random -= prob;
      if (random <= 0) {
        return event;
      }
    }

    return candidates[0] || null;
  }

  triggerEvent(
    eventId: string,
    cooldownDays: number = 3
  ): { event: GameEvent | null; message: string } {
    const event = this.events.get(eventId);
    if (!event) {
      return { event: null, message: `事件 ${eventId} 不存在` };
    }

    this.triggeredEvents.add(eventId);
    this.cooldownEvents.set(eventId, this.currentDay + cooldownDays);

    return { event, message: `触发了事件：${event.name}` };
  }

  makeChoice(
    event: GameEvent,
    choiceId: string,
    inventory: Map<string, number>
  ): { success: boolean; message: string; effects: EventEffect[]; itemsConsumed: string[] } {
    const choice = event.choices?.find(c => c.id === choiceId);
    if (!choice) {
      return { success: false, message: '无效的选择', effects: [], itemsConsumed: [] };
    }

    if (choice.requirements) {
      for (const req of choice.requirements) {
        if (req.type === 'item') {
          const have = inventory.get(req.id) ?? 0;
          if (have < (req.value ?? 1)) {
            return { success: false, message: `缺少必要物品：${req.id}`, effects: [], itemsConsumed: [] };
          }
        }
      }
    }

    const itemsConsumed: string[] = [];
    if (choice.requirements) {
      for (const req of choice.requirements) {
        if (req.type === 'item') {
          const current = inventory.get(req.id) ?? 0;
          inventory.set(req.id, current - (req.value ?? 1));
          itemsConsumed.push(req.id);
        }
      }
    }

    const messages: string[] = [];
    for (const effect of choice.effects) {
      if (effect.message) {
        messages.push(effect.message);
      }
    }

    return {
      success: true,
      message: messages.join('；') || '你做出了选择',
      effects: choice.effects,
      itemsConsumed,
    };
  }

  getEventTips(): string[] {
    const tips: string[] = [];
    
    const negativeCount = this.getEventsByType('negative').length;
    if (negativeCount > 0) {
      tips.push(`提示：有 ${negativeCount} 种负面事件可能发生`);
    }

    if (this.currentDay >= 5) {
      tips.push('提示：生存天数增加，可能会遇到更多类型的事件');
    }

    return tips;
  }
}
