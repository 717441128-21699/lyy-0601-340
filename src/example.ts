import { SurvivalSDK } from './index';

function runExample() {
  console.log('='.repeat(60));
  console.log('🎮 生存游戏 SDK - 使用示例');
  console.log('='.repeat(60));
  console.log();

  const game = new SurvivalSDK({
    startDay: 1,
    startHour: 8,
    enableWeatherEffects: true,
    eventFrequency: 0.2,
  });

  console.log('📊 初始状态:');
  console.log('  ' + game.getStatusSummary());
  console.log();

  console.log('🎒 初始背包:');
  const inventory = game.resources.getInventory();
  if (inventory.length === 0) {
    console.log('  (空)');
  } else {
    for (const inv of inventory) {
      console.log(`  ${inv.item.name} x${inv.quantity}`);
    }
  }
  console.log();

  console.log('🌿 第1天上午 - 外出采集...');
  const gatherResult = game.gather('foraging');
  console.log(`  采集结果: ${gatherResult.messages.join('，')}`);
  console.log(`  使用工具: ${gatherResult.toolUsed ? '是' : '否'}`);
  console.log();

  console.log('🍎 吃点东西...');
  game.resources.addItem('berry', 3);
  const eatResult = game.eat('berry');
  console.log(`  ${eatResult.messages.join('，')}`);
  console.log();

  console.log('🏕️ 查看营地:');
  console.log('  ' + game.camp.getCampSummary());
  console.log();

  console.log('🔨 建造篝火:');
  game.resources.addItem('wood_stick', 5);
  game.resources.addItem('stone', 5);
  const buildResult = game.buildFacility('campfire');
  console.log(`  ${buildResult.message}`);
  console.log();

  console.log('⚒️ 查看可用配方:');
  const unlockedRecipes = game.crafting.getUnlockedRecipes();
  console.log(`  已解锁配方: ${unlockedRecipes.length} 个`);
  for (const recipe of unlockedRecipes.slice(0, 3)) {
    console.log(`    - ${recipe.name}`);
  }
  console.log();

  console.log('⏰ 推进时间到第2天...');
  for (let i = 0; i < 24; i++) {
    const result = game.advanceTime(1);
    if (result.dayChanged) {
      console.log(`  🌟 ${result.messages.join('，')}`);
    }
    if (result.weatherChanged) {
      console.log(`  🌤️  ${result.messages[0]}`);
    }
    if (result.newEvents.length > 0) {
      console.log(`  ❗ 触发事件: ${result.newEvents[0].name}`);
      console.log(`    ${result.newEvents[0].description}`);
    }
  }
  console.log();

  console.log('📊 当前状态:');
  console.log('  ' + game.getStatusSummary());
  console.log();

  console.log('🏆 成就进度:');
  const achievementProgress = game.achievements.getTotalProgress();
  console.log(`  已解锁: ${achievementProgress.unlocked}/${achievementProgress.total} (${achievementProgress.percentage}%)`);
  const unlocked = game.achievements.getUnlockedAchievements();
  for (const a of unlocked) {
    console.log(`    ✅ ${a.name} - ${a.description}`);
  }
  console.log();

  console.log('🏠 营地安全评估:');
  const safety = game.camp.evaluateShelterSafety(
    game.weather.getCurrentWeather(),
    game.weather.isNight()
  );
  console.log(`  安全评分: ${safety.safetyScore}/100`);
  console.log(`  危险等级: ${safety.dangerLevel}`);
  console.log(`  ${safety.description}`);
  if (safety.recommendations.length > 0) {
    console.log(`  建议:`);
    for (const rec of safety.recommendations) {
      console.log(`    - ${rec}`);
    }
  }
  console.log();

  console.log('💡 游戏提示:');
  const tips = game.getAllTips();
  for (const tip of tips.slice(0, 5)) {
    console.log(`  ${tip}`);
  }
  console.log();

  console.log('📜 消息日志 (最近5条):');
  const messages = game.getMessageLog(5);
  for (const msg of messages) {
    console.log(`  [第${msg.day}天 ${msg.hour}:00] ${msg.text}`);
  }
  console.log();

  console.log('🎲 随机事件抽取:');
  const randomEvent = game.events.drawRandomEvent();
  if (randomEvent) {
    console.log(`  事件名: ${randomEvent.name}`);
    console.log(`  类型: ${randomEvent.type}`);
    console.log(`  分类: ${randomEvent.category}`);
    console.log(`  描述: ${randomEvent.description}`);
    if (randomEvent.choices) {
      console.log(`  选项:`);
      for (const choice of randomEvent.choices) {
        console.log(`    - ${choice.text}`);
      }
    }
  } else {
    console.log('  当前没有可用事件');
  }
  console.log();

  console.log('🌡️ 天气详情:');
  const weather = game.weather.getState();
  console.log(`  当前天气: ${game.weather.getWeatherName()}`);
  console.log(`  时段: ${game.weather.getTimeName()}`);
  console.log(`  季节: ${game.weather.getSeasonName()}`);
  console.log(`  温度: ${weather.temperature}°C`);
  console.log(`  风速: ${weather.windSpeed} m/s`);
  console.log(`  湿度: ${weather.humidity}%`);
  console.log(`  能见度: ${weather.visibility}%`);
  console.log();

  console.log('='.repeat(60));
  console.log('✅ 示例运行完成');
  console.log('='.repeat(60));
}

runExample();
