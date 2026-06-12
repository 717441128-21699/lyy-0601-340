const { SurvivalSDK } = require('./dist/index.js');

console.log('='.repeat(60));
console.log('生存游戏 SDK - 验证测试');
console.log('='.repeat(60));
console.log();

const game = new SurvivalSDK({
  startDay: 1,
  startHour: 8,
  enableWeatherEffects: true,
  eventFrequency: 0.2,
});

console.log('1. 初始状态检查:');
console.log('   ' + game.getStatusSummary());
console.log();

console.log('2. 资源采集测试:');
const gatherResult = game.gather('foraging');
console.log('   结果: ' + gatherResult.messages.join('，'));
console.log('   使用工具: ' + (gatherResult.toolUsed ? '是' : '否'));
console.log();

console.log('3. 进食测试:');
game.resources.addItem('berry', 2);
const eatResult = game.eat('berry');
console.log('   ' + eatResult.messages.join('，'));
console.log();

console.log('4. 建造测试:');
game.resources.addItem('wood_stick', 10);
game.resources.addItem('stone', 10);
const buildResult = game.buildFacility('tent');
console.log('   ' + buildResult.message);
console.log();

console.log('5. 制作测试:');
const craftResult = game.craft('make_stone_axe');
console.log('   ' + craftResult.message);
console.log();

console.log('6. 天气系统:');
const weather = game.weather.getState();
console.log('   当前天气: ' + game.weather.getWeatherName());
console.log('   时段: ' + game.weather.getTimeName());
console.log('   温度: ' + weather.temperature + '°C');
console.log();

console.log('7. 时间推进测试 (推进12小时):');
const advanceResult = game.advanceTime(12);
console.log('   消息数量: ' + advanceResult.messages.length);
console.log('   新事件数: ' + advanceResult.newEvents.length);
console.log('   新成就数: ' + advanceResult.newAchievements.length);
console.log();

console.log('8. 营地安全评估:');
const safety = game.camp.evaluateShelterSafety(
  game.weather.getCurrentWeather(),
  game.weather.isNight()
);
console.log('   安全评分: ' + safety.safetyScore + '/100');
console.log('   危险等级: ' + safety.dangerLevel);
console.log('   ' + safety.description);
console.log();

console.log('9. 成就进度:');
const progress = game.achievements.getTotalProgress();
console.log('   已解锁: ' + progress.unlocked + '/' + progress.total + ' (' + progress.percentage + '%)');
const unlocked = game.achievements.getUnlockedAchievements();
for (const a of unlocked) {
  console.log('     - ' + a.name);
}
console.log();

console.log('10. 角色状态详情:');
const stats = game.character.getStats();
console.log('    生命: ' + stats.health.toFixed(1) + '/' + stats.maxHealth);
console.log('    饥饿: ' + stats.hunger.toFixed(1) + '/' + stats.maxHunger);
console.log('    口渴: ' + stats.thirst.toFixed(1) + '/' + stats.maxThirst);
console.log('    体温: ' + stats.temperature.toFixed(1) + '°C');
console.log('    耐力: ' + stats.stamina.toFixed(1) + '/' + stats.maxStamina);
console.log('    状态: ' + game.character.getStatusSummary());
console.log();

console.log('11. 游戏提示:');
const tips = game.getAllTips();
for (let i = 0; i < Math.min(5, tips.length); i++) {
  console.log('    ' + tips[i]);
}
console.log();

console.log('12. 随机事件抽取:');
const event = game.events.drawRandomEvent();
if (event) {
  console.log('    事件: ' + event.name);
  console.log('    类型: ' + event.type);
  console.log('    描述: ' + event.description);
} else {
  console.log('    当前无可用事件');
}
console.log();

console.log('='.repeat(60));
console.log('验证完成！SDK 运行正常。');
console.log('='.repeat(60));
