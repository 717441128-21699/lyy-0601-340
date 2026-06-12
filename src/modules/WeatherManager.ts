import type { WeatherState, WeatherType, TimeOfDay } from '../types';

export class WeatherManager {
  private state: WeatherState;
  private weatherDuration: number = 0;
  private season: 'spring' | 'summer' | 'autumn' | 'winter' = 'spring';

  constructor(startDay: number = 1, startHour: number = 8) {
    this.state = {
      currentWeather: 'sunny',
      timeOfDay: this.calculateTimeOfDay(startHour),
      day: startDay,
      hour: startHour,
      temperature: 20,
      windSpeed: 5,
      humidity: 50,
      visibility: 100,
    };
    this.updateSeason();
    this.calculateTemperature();
  }

  getState(): Readonly<WeatherState> {
    return { ...this.state };
  }

  getCurrentWeather(): WeatherType {
    return this.state.currentWeather;
  }

  getTimeOfDay(): TimeOfDay {
    return this.state.timeOfDay;
  }

  getDay(): number {
    return this.state.day;
  }

  getHour(): number {
    return this.state.hour;
  }

  getTemperature(): number {
    return this.state.temperature;
  }

  getSeason(): string {
    return this.season;
  }

  private calculateTimeOfDay(hour: number): TimeOfDay {
    if (hour >= 5 && hour < 7) return 'dawn';
    if (hour >= 7 && hour < 11) return 'morning';
    if (hour >= 11 && hour < 14) return 'noon';
    if (hour >= 14 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 19) return 'dusk';
    if (hour >= 19 && hour < 23) return 'night';
    return 'midnight';
  }

  private updateSeason(): void {
    const dayInYear = this.state.day % 365;
    if (dayInYear < 91) this.season = 'spring';
    else if (dayInYear < 182) this.season = 'summer';
    else if (dayInYear < 273) this.season = 'autumn';
    else this.season = 'winter';
  }

  private calculateTemperature(): void {
    const baseTemps: Record<string, number> = {
      spring: 15,
      summer: 28,
      autumn: 12,
      winter: -2,
    };

    const hour = this.state.hour;
    const hourVariation = Math.sin(((hour - 6) / 24) * Math.PI * 2) * 6;

    const weatherModifiers: Record<WeatherType, number> = {
      sunny: 3,
      cloudy: 0,
      rain: -3,
      storm: -5,
      snow: -8,
      heatwave: 10,
      coldwave: -10,
    };

    const baseTemp = baseTemps[this.season] ?? 15;
    const weatherMod = weatherModifiers[this.state.currentWeather] ?? 0;
    
    this.state.temperature = Math.round((baseTemp + hourVariation + weatherMod) * 10) / 10;
  }

  advanceTime(hours: number = 1): { messages: string[]; weatherChanged: boolean; dayChanged: boolean } {
    const messages: string[] = [];
    let weatherChanged = false;
    let dayChanged = false;

    const oldDay = this.state.day;
    const oldWeather = this.state.currentWeather;

    this.state.hour += hours;
    
    while (this.state.hour >= 24) {
      this.state.hour -= 24;
      this.state.day++;
      dayChanged = true;
    }

    this.state.timeOfDay = this.calculateTimeOfDay(this.state.hour);
    
    if (dayChanged) {
      this.updateSeason();
      messages.push(`第 ${this.state.day} 天到来了`);
    }

    this.weatherDuration -= hours;
    if (this.weatherDuration <= 0) {
      const newWeather = this.generateWeather();
      if (newWeather !== this.state.currentWeather) {
        this.state.currentWeather = newWeather;
        weatherChanged = true;
        messages.push(`天气变成了${this.getWeatherName(newWeather)}`);
      }
      this.weatherDuration = this.getWeatherDuration(newWeather);
    }

    this.calculateTemperature();
    this.updateWeatherEffects();

    if (dayChanged && oldDay !== this.state.day) {
      // day already logged above
    }

    if (weatherChanged) {
      // weather change already logged
    }

    return { messages, weatherChanged, dayChanged };
  }

  private generateWeather(): WeatherType {
    const weatherWeights: Record<string, Record<WeatherType, number>> = {
      spring: { sunny: 30, cloudy: 25, rain: 25, storm: 10, snow: 0, heatwave: 0, coldwave: 0 },
      summer: { sunny: 40, cloudy: 20, rain: 15, storm: 10, snow: 0, heatwave: 15, coldwave: 0 },
      autumn: { sunny: 25, cloudy: 30, rain: 25, storm: 5, snow: 5, heatwave: 0, coldwave: 10 },
      winter: { sunny: 20, cloudy: 25, rain: 10, storm: 5, snow: 25, heatwave: 0, coldwave: 15 },
    };

    const weights = weatherWeights[this.season] ?? weatherWeights.spring;
    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    
    let random = Math.random() * totalWeight;
    
    for (const [weather, weight] of Object.entries(weights)) {
      random -= weight;
      if (random <= 0) {
        return weather as WeatherType;
      }
    }

    return 'sunny';
  }

  private getWeatherDuration(weather: WeatherType): number {
    const durations: Record<WeatherType, [number, number]> = {
      sunny: [6, 12],
      cloudy: [4, 8],
      rain: [2, 6],
      storm: [1, 3],
      snow: [3, 8],
      heatwave: [12, 48],
      coldwave: [12, 36],
    };

    const [min, max] = durations[weather] ?? [4, 8];
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private updateWeatherEffects(): void {
    const weather = this.state.currentWeather;
    
    switch (weather) {
      case 'sunny':
        this.state.visibility = 100;
        this.state.humidity = 40;
        this.state.windSpeed = 3;
        break;
      case 'cloudy':
        this.state.visibility = 90;
        this.state.humidity = 60;
        this.state.windSpeed = 8;
        break;
      case 'rain':
        this.state.visibility = 70;
        this.state.humidity = 85;
        this.state.windSpeed = 12;
        break;
      case 'storm':
        this.state.visibility = 40;
        this.state.humidity = 95;
        this.state.windSpeed = 30;
        break;
      case 'snow':
        this.state.visibility = 50;
        this.state.humidity = 70;
        this.state.windSpeed = 15;
        break;
      case 'heatwave':
        this.state.visibility = 95;
        this.state.humidity = 20;
        this.state.windSpeed = 2;
        break;
      case 'coldwave':
        this.state.visibility = 75;
        this.state.humidity = 50;
        this.state.windSpeed = 20;
        break;
    }
  }

  triggerWeather(weather: WeatherType, duration?: number): { message: string } {
    this.state.currentWeather = weather;
    this.weatherDuration = duration ?? this.getWeatherDuration(weather);
    this.calculateTemperature();
    this.updateWeatherEffects();
    
    return {
      message: `天气突然变成了${this.getWeatherName(weather)}！`,
    };
  }

  getWeatherName(weather?: WeatherType): string {
    const w = weather ?? this.state.currentWeather;
    const names: Record<WeatherType, string> = {
      sunny: '晴天',
      cloudy: '多云',
      rain: '下雨',
      storm: '暴风雨',
      snow: '下雪',
      heatwave: '热浪',
      coldwave: '寒潮',
    };
    return names[w] ?? w;
  }

  getTimeName(timeOfDay?: TimeOfDay): string {
    const t = timeOfDay ?? this.state.timeOfDay;
    const names: Record<TimeOfDay, string> = {
      dawn: '黎明',
      morning: '上午',
      noon: '正午',
      afternoon: '下午',
      dusk: '黄昏',
      night: '夜晚',
      midnight: '深夜',
    };
    return names[t] ?? t;
  }

  getSeasonName(): string {
    const names: Record<string, string> = {
      spring: '春天',
      summer: '夏天',
      autumn: '秋天',
      winter: '冬天',
    };
    return names[this.season] ?? this.season;
  }

  isNight(): boolean {
    return this.state.hour < 6 || this.state.hour >= 19;
  }

  isDay(): boolean {
    return !this.isNight();
  }

  getTemperatureEffect(): { 
    healthChange: number; 
    staminaChange: number;
    message: string;
    isDangerous: boolean;
  } {
    const temp = this.state.temperature;
    let healthChange = 0;
    let staminaChange = 0;
    let message = '';
    let isDangerous = false;

    if (temp > 35) {
      healthChange = -(temp - 35) * 0.5;
      staminaChange = -2;
      message = '高温让你感到不适';
      isDangerous = temp > 40;
    } else if (temp < 0) {
      healthChange = -Math.abs(temp) * 0.3;
      staminaChange = -1;
      message = '寒冷让你瑟瑟发抖';
      isDangerous = temp < -10;
    }

    return { healthChange, staminaChange, message, isDangerous };
  }

  getWeatherTips(): string[] {
    const tips: string[] = [];
    
    switch (this.state.currentWeather) {
      case 'storm':
        tips.push('提示：暴风雨天气，外出危险，建议待在营地');
        tips.push('提示：暴风雨会降低视野，容易迷路');
        break;
      case 'heatwave':
        tips.push('提示：热浪来袭，注意补充水分，避免中暑');
        tips.push('提示：高温会加速食物腐败');
        break;
      case 'coldwave':
        tips.push('提示：寒潮来袭，注意保暖，生火取暖');
        tips.push('提示：低温可能导致失温，非常危险');
        break;
      case 'snow':
        tips.push('提示：下雪天路滑，行动消耗更多体力');
        tips.push('提示：积雪可以收集作为水源');
        break;
      case 'rain':
        tips.push('提示：下雨天可以收集雨水');
        tips.push('提示：雨天视野不佳，注意安全');
        break;
    }

    if (this.isNight()) {
      tips.push('提示：夜晚降临，视野变差，注意休息');
    }

    const tempEffect = this.getTemperatureEffect();
    if (tempEffect.isDangerous) {
      tips.push(`警告：当前气温 ${this.state.temperature.toFixed(1)}°C，极端天气！`);
    }

    return tips;
  }
}
