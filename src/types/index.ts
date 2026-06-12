export interface CharacterStats {
  health: number;
  hunger: number;
  thirst: number;
  temperature: number;
  stamina: number;
  maxHealth: number;
  maxHunger: number;
  maxThirst: number;
  maxStamina: number;
  isPoisoned: boolean;
  poisonDuration: number;
  isInjured: boolean;
  injurySeverity: number;
}

export interface Item {
  id: string;
  name: string;
  type: 'food' | 'tool' | 'material' | 'medicine';
  description: string;
  icon?: string;
}

export interface FoodItem extends Item {
  type: 'food';
  hungerRestore: number;
  thirstRestore: number;
  healthRestore: number;
  spoilRate: number;
  freshness: number;
  isEdibleWhenSpoiled: boolean;
  poisonChance: number;
}

export interface ToolItem extends Item {
  type: 'tool';
  maxDurability: number;
  currentDurability: number;
  efficiency: number;
  useCase: string[];
}

export interface MedicineItem extends Item {
  type: 'medicine';
  healthRestore: number;
  curesPoison: boolean;
  curesInjury: boolean;
}

export interface InventoryItem {
  item: Item;
  quantity: number;
}

export type WeatherType = 'sunny' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'heatwave' | 'coldwave';

export type TimeOfDay = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'dusk' | 'night' | 'midnight';

export interface WeatherState {
  currentWeather: WeatherType;
  timeOfDay: TimeOfDay;
  day: number;
  hour: number;
  temperature: number;
  windSpeed: number;
  humidity: number;
  visibility: number;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  ingredients: { itemId: string; quantity: number }[];
  result: { itemId: string; quantity: number };
  requiredTools: string[];
  requiredFacilities: string[];
  unlockCondition?: {
    type: 'day' | 'skill' | 'facility' | 'event';
    value: string | number;
  };
  craftingTime: number;
  isUnlocked: boolean;
}

export interface Facility {
  id: string;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  safetyBonus: number;
  warmthBonus: number;
  storageBonus: number;
  craftingBonus: number;
  buildCost: { itemId: string; quantity: number }[];
  upgradeCost: { itemId: string; quantity: number }[];
  isBuilt: boolean;
}

export type EventType = 'positive' | 'negative' | 'neutral' | 'story';

export type EventCategory = 
  | 'lost'
  | 'attack'
  | 'rescue'
  | 'discovery'
  | 'weather'
  | 'illness'
  | 'trader'
  | 'survivor';

export interface GameEvent {
  id: string;
  name: string;
  category: EventCategory;
  type: EventType;
  description: string;
  probability: number;
  minDay: number;
  maxDay?: number;
  choices?: EventChoice[];
  effects: EventEffect[];
  message: string;
}

export interface EventChoice {
  id: string;
  text: string;
  effects: EventEffect[];
  requirements?: EventRequirement[];
}

export interface EventRequirement {
  type: 'item' | 'skill' | 'facility' | 'stat';
  id: string;
  value?: number;
}

export interface EventEffect {
  type: 
    | 'health' 
    | 'hunger' 
    | 'thirst' 
    | 'temperature'
    | 'stamina'
    | 'item'
    | 'facility'
    | 'day'
    | 'unlock_recipe'
    | 'poison'
    | 'injury';
  target?: string;
  value: number;
  message?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon?: string;
  isUnlocked: boolean;
  unlockedAt?: number;
  condition: AchievementCondition;
}

export interface AchievementCondition {
  type: 
    | 'survive_days'
    | 'craft_count'
    | 'gather_count'
    | 'kill_count'
    | 'health_max'
    | 'facility_count'
    | 'recipe_count'
    | 'event_count'
    | 'specific_item';
  target: number | string;
  current?: number;
}

export interface GameStats {
  survivalDays: number;
  totalGathered: number;
  totalCrafted: number;
  totalEvents: number;
  facilitiesBuilt: number;
  recipesUnlocked: number;
  itemsConsumed: number;
  distanceTraveled: number;
}

export interface MessageLog {
  id: string;
  day: number;
  hour: number;
  text: string;
  type: 'info' | 'warning' | 'danger' | 'success';
  timestamp: number;
}

export interface SurvivalSDKConfig {
  startDay?: number;
  startHour?: number;
  initialStats?: Partial<CharacterStats>;
  enableWeatherEffects?: boolean;
  eventFrequency?: number;
}
