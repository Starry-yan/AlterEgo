/**
 * 成就系统服务
 * 管理用户成就和徽章
 */

// 成就定义
export const ACHIEVEMENTS = [
  {
    id: 'first_steps',
    name: '初出茅庐',
    nameEn: 'First Steps',
    description: '完成第一次对话练习',
    descriptionEn: 'Complete your first conversation',
    icon: '🎉',
    category: 'progress',
    condition: (stats) => stats.totalMessages >= 1
  },
  {
    id: 'coffee_lover',
    name: '咖啡达人',
    nameEn: 'Coffee Lover',
    description: '完成咖啡厅场景练习',
    descriptionEn: 'Complete the cafe scene',
    icon: '☕',
    category: 'scene',
    condition: (stats) => stats.scenesCompleted?.cafe >= 100
  },
  {
    id: 'word_warrior',
    name: '词汇战士',
    nameEn: 'Word Warrior',
    description: '累计说出 500 个单词',
    descriptionEn: 'Speak 500 words in total',
    icon: '📚',
    category: 'progress',
    condition: (stats) => stats.totalWords >= 500
  },
  {
    id: 'fluent_friend',
    name: '流利朋友',
    nameEn: 'Fluent Friend',
    description: '完成 10 次对话',
    descriptionEn: 'Complete 10 conversations',
    icon: '💬',
    category: 'progress',
    condition: (stats) => stats.totalMessages >= 20
  },
  {
    id: 'streak_3',
    name: '连续三天',
    nameEn: '3-Day Streak',
    description: '连续练习 3 天',
    descriptionEn: 'Practice for 3 consecutive days',
    icon: '🔥',
    category: 'streak',
    condition: (stats) => stats.streak >= 3
  },
  {
    id: 'streak_7',
    name: '一周坚持',
    nameEn: '7-Day Streak',
    description: '连续练习 7 天',
    descriptionEn: 'Practice for 7 consecutive days',
    icon: '🔥🔥',
    category: 'streak',
    condition: (stats) => stats.streak >= 7
  },
  {
    id: 'streak_30',
    name: '月度达人',
    nameEn: 'Monthly Master',
    description: '连续练习 30 天',
    descriptionEn: 'Practice for 30 consecutive days',
    icon: '🔥🔥🔥',
    category: 'streak',
    condition: (stats) => stats.streak >= 30
  },
  {
    id: 'xp_1000',
    name: '经验大师',
    nameEn: 'XP Master',
    description: '累计获得 1000 XP',
    descriptionEn: 'Earn 1000 XP',
    icon: '⭐',
    category: 'progress',
    condition: (stats) => stats.totalXP >= 1000
  },
  {
    id: 'time_saver',
    name: '时间达人',
    nameEn: 'Time Saver',
    description: '累计练习 1 小时',
    descriptionEn: 'Practice for 1 hour',
    icon: '⏰',
    category: 'progress',
    condition: (stats) => (stats.totalDuration || 0) >= 3600
  },
  {
    id: 'scene_explorer',
    name: '场景探索者',
    nameEn: 'Scene Explorer',
    description: '体验 3 个不同场景',
    descriptionEn: 'Try 3 different scenes',
    icon: '🗺️',
    category: 'scene',
    condition: (stats) => Object.keys(stats.scenesCompleted || {}).length >= 3
  },
  {
    id: 'polyglot',
    name: '多面手',
    nameEn: 'Polyglot',
    description: '体验所有场景',
    descriptionEn: 'Try all scenes',
    icon: '🌍',
    category: 'scene',
    condition: (stats) => Object.keys(stats.scenesCompleted || {}).length >= 6
  },
  {
    id: 'deep_thinker',
    name: '深度思考者',
    nameEn: 'Deep Thinker',
    description: '使用深度模式完成 5 次对话',
    descriptionEn: 'Complete 5 conversations in deep mode',
    icon: '🧠',
    category: 'feature',
    condition: (stats) => stats.deepModeSessions >= 5
  }
]

// 成就类别配置
export const ACHIEVEMENT_CATEGORIES = {
  progress: {
    name: '进度成就',
    nameEn: 'Progress',
    icon: '📈'
  },
  scene: {
    name: '场景成就',
    nameEn: 'Scenes',
    icon: '🎬'
  },
  streak: {
    name: '连续成就',
    nameEn: 'Streaks',
    icon: '🔥'
  },
  feature: {
    name: '功能成就',
    nameEn: 'Features',
    icon: '✨'
  }
}

// 获取用户统计数据
export const getUserStats = () => {
  const storage = require('./storage').default
  
  const sessionStats = storage.getSessionStats() || []
  const sceneProgress = storage.getSceneProgress() || {}
  const settings = storage.getSettings() || {}
  
  // 计算总统计数据
  const totalMessages = sessionStats.reduce((sum, s) => sum + (s.messageCount || 0), 0)
  const totalXP = sessionStats.reduce((sum, s) => sum + (s.xp || 0), 0)
  const totalDuration = sessionStats.reduce((sum, s) => sum + (s.duration || 0), 0)
  const totalWords = Math.floor(totalMessages * 8) // 估算：平均每句话 8 个单词
  
  // 计算场景完成情况
  const scenesCompleted = {}
  Object.entries(sceneProgress).forEach(([sceneId, progress]) => {
    if (progress.completion >= 100) {
      scenesCompleted[sceneId] = progress.completion
    }
  })
  
  return {
    totalMessages,
    totalXP,
    totalDuration,
    totalWords,
    scenesCompleted,
    streak: settings.streak || 0,
    deepModeSessions: settings.deepModeSessions || 0,
    lastPracticeDate: settings.lastPracticeDate
  }
}

// 检查成就解锁状态
export const checkAchievements = () => {
  const stats = getUserStats()
  const unlocked = []
  const locked = []
  
  ACHIEVEMENTS.forEach(achievement => {
    const isUnlocked = achievement.condition(stats)
    if (isUnlocked) {
      unlocked.push({
        ...achievement,
        unlockedAt: getUnlockTime(achievement.id)
      })
    } else {
      locked.push({
        ...achievement,
        progress: getProgress(achievement, stats)
      })
    }
  })
  
  return { unlocked, locked }
}

// 获取成就解锁时间
const getUnlockTime = (achievementId) => {
  const storage = require('./storage').default
  const achievements = storage.getAchievements() || []
  const achievement = achievements.find(a => a.id === achievementId)
  return achievement?.unlockedAt || null
}

// 获取成就进度
const getProgress = (achievement, stats) => {
  // 根据成就类型返回进度
  if (achievement.id.includes('streak')) {
    const target = parseInt(achievement.id.split('_')[1])
    return { current: stats.streak, total: target }
  }
  
  if (achievement.id === 'word_warrior') {
    return { current: stats.totalWords, total: 500 }
  }
  
  if (achievement.id === 'fluent_friend') {
    return { current: Math.floor(stats.totalMessages / 2), total: 10 }
  }
  
  if (achievement.id === 'xp_1000') {
    return { current: stats.totalXP, total: 1000 }
  }
  
  if (achievement.id === 'time_saver') {
    return { current: Math.floor(stats.totalDuration / 60), total: 60 }
  }
  
  if (achievement.id === 'scene_explorer') {
    return { current: Object.keys(stats.scenesCompleted || {}).length, total: 3 }
  }
  
  if (achievement.id === 'polyglot') {
    return { current: Object.keys(stats.scenesCompleted || {}).length, total: 6 }
  }
  
  if (achievement.id === 'deep_thinker') {
    return { current: stats.deepModeSessions, total: 5 }
  }
  
  return { current: 0, total: 100 }
}

// 解锁成就
export const unlockAchievement = (achievementId) => {
  const storage = require('./storage').default
  const achievements = storage.getAchievements() || []
  
  // 检查是否已解锁
  if (achievements.find(a => a.id === achievementId)) {
    return false
  }
  
  // 添加新成就
  const newAchievement = {
    id: achievementId,
    unlockedAt: Date.now()
  }
  
  storage.saveAchievements([...achievements, newAchievement])
  
  // 触发成就解锁通知
  const achievement = ACHIEVEMENTS.find(a => a.id === achievementId)
  if (achievement) {
    showAchievementNotification(achievement)
  }
  
  return true
}

// 显示成就解锁通知
const showAchievementNotification = (achievement) => {
  // 创建通知元素
  const notification = document.createElement('div')
  notification.className = 'fixed top-4 right-4 z-50 animate-slideIn'
  notification.innerHTML = `
    <div class="bg-gradient-to-r from-coral-500 to-azure-400 rounded-xl p-6 shadow-2xl">
      <div class="flex items-center gap-4">
        <div class="text-5xl">${achievement.icon}</div>
        <div>
          <p class="text-white/80 text-sm">成就解锁!</p>
          <p class="text-white font-bold text-lg">${achievement.name}</p>
          <p class="text-white/70 text-sm">${achievement.description}</p>
        </div>
      </div>
    </div>
  `
  
  document.body.appendChild(notification)
  
  // 3 秒后移除
  setTimeout(() => {
    notification.classList.add('animate-slideOut')
    setTimeout(() => notification.remove(), 300)
  }, 3000)
}

// 检查并解锁成就
export const checkAndUnlockAchievements = () => {
  const { unlocked, locked } = checkAchievements()
  const newlyUnlocked = unlocked.filter(a => getUnlockTime(a.id))
  
  newlyUnlocked.forEach(achievement => {
    unlockAchievement(achievement.id)
  })
  
  return newlyUnlocked
}

export default {
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORIES,
  getUserStats,
  checkAchievements,
  unlockAchievement,
  checkAndUnlockAchievements
}