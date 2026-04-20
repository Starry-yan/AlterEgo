/**
 * 每日任务系统
 * 生成和管理每日任务
 */

// 任务类型定义
export const TASK_TYPES = {
  PRACTICE: 'practice',
  SCENE: 'scene',
  WORDS: 'words',
  STREAK: 'streak',
  XP: 'xp'
}

// 任务模板
export const TASK_TEMPLATES = [
  {
    id: 'practice_10min',
    type: TASK_TYPES.PRACTICE,
    name: '练习 10 分钟',
    nameEn: 'Practice 10 minutes',
    description: '完成至少 10 分钟的口语练习',
    descriptionEn: 'Complete at least 10 minutes of speaking practice',
    icon: '⏱️',
    target: 600,
    baseXP: 20
  },
  {
    id: 'practice_20min',
    type: TASK_TYPES.PRACTICE,
    name: '练习 20 分钟',
    nameEn: 'Practice 20 minutes',
    description: '完成至少 20 分钟的口语练习',
    descriptionEn: 'Complete at least 20 minutes of speaking practice',
    icon: '⏱️',
    target: 1200,
    baseXP: 40
  },
  {
    id: 'scene_cafe',
    type: TASK_TYPES.SCENE,
    name: '咖啡厅挑战',
    nameEn: 'Cafe Challenge',
    description: '在咖啡厅场景完成对话',
    descriptionEn: 'Complete a conversation in the cafe scene',
    icon: '☕',
    sceneId: 'cafe',
    baseXP: 30
  },
  {
    id: 'scene_restaurant',
    type: TASK_TYPES.SCENE,
    name: '餐厅挑战',
    nameEn: 'Restaurant Challenge',
    description: '在餐厅场景完成对话',
    descriptionEn: 'Complete a conversation in the restaurant scene',
    icon: '🍽️',
    sceneId: 'restaurant',
    baseXP: 30
  },
  {
    id: 'words_50',
    type: TASK_TYPES.WORDS,
    name: '50 个单词',
    nameEn: '50 Words',
    description: '说出至少 50 个单词',
    descriptionEn: 'Speak at least 50 words',
    icon: '📝',
    target: 50,
    baseXP: 25
  },
  {
    id: 'words_100',
    type: TASK_TYPES.WORDS,
    name: '100 个单词',
    nameEn: '100 Words',
    description: '说出至少 100 个单词',
    descriptionEn: 'Speak at least 100 words',
    icon: '📝',
    target: 100,
    baseXP: 45
  },
  {
    id: 'messages_5',
    type: TASK_TYPES.PRACTICE,
    name: '5 次对话',
    nameEn: '5 Messages',
    description: '发送至少 5 条消息',
    descriptionEn: 'Send at least 5 messages',
    icon: '💬',
    target: 5,
    baseXP: 20
  },
  {
    id: 'messages_10',
    type: TASK_TYPES.PRACTICE,
    name: '10 次对话',
    nameEn: '10 Messages',
    description: '发送至少 10 条消息',
    descriptionEn: 'Send at least 10 messages',
    icon: '💬',
    target: 10,
    baseXP: 40
  },
  {
    id: 'xp_50',
    type: TASK_TYPES.XP,
    name: '获得 50 XP',
    nameEn: 'Earn 50 XP',
    description: '今日累计获得 50 XP',
    descriptionEn: 'Earn 50 XP today',
    icon: '⭐',
    target: 50,
    baseXP: 15
  },
  {
    id: 'xp_100',
    type: TASK_TYPES.XP,
    name: '获得 100 XP',
    nameEn: 'Earn 100 XP',
    description: '今日累计获得 100 XP',
    descriptionEn: 'Earn 100 XP today',
    icon: '⭐',
    target: 100,
    baseXP: 30
  }
]

// 获取今日任务
export const getDailyTasks = () => {
  const storage = require('./storage').default
  const today = getTodayKey()
  
  const savedTasks = storage.getDailyTasks()
  if (savedTasks && savedTasks.date === today && savedTasks.tasks) {
    return savedTasks.tasks
  }
  
  // 生成新的每日任务（随机选择 3 个）
  const shuffled = [...TASK_TEMPLATES].sort(() => Math.random() - 0.5)
  const selectedTasks = shuffled.slice(0, 3).map(template => ({
    ...template,
    completed: false,
    progress: 0,
    assignedAt: Date.now()
  }))
  
  storage.saveDailyTasks({
    date: today,
    tasks: selectedTasks
  })
  
  return selectedTasks
}

// 获取今日日期键
const getTodayKey = () => {
  const today = new Date()
  return `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`
}

// 更新任务进度
export const updateTaskProgress = (taskId, progress, total) => {
  const storage = require('./storage').default
  const today = getTodayKey()
  
  const savedTasks = storage.getDailyTasks()
  if (!savedTasks || savedTasks.date !== today) {
    return null
  }
  
  const task = savedTasks.tasks.find(t => t.id === taskId)
  if (!task) {
    return null
  }
  
  task.progress = progress
  task.completed = progress >= (task.target || total)
  
  storage.saveDailyTasks(savedTasks)
  
  // 如果任务完成，奖励 XP
  if (task.completed && progress >= (task.target || total)) {
    const settings = storage.getSettings() || {}
    const newTotalXP = (settings.dailyXP || 0) + task.baseXP
    storage.saveSettings({
      ...settings,
      dailyXP: newTotalXP,
      lastPracticeDate: today
    })
    
    return { completed: true, xp: task.baseXP }
  }
  
  return { completed: false, xp: 0 }
}

// 获取任务进度
export const getTaskProgress = (taskId) => {
  const storage = require('./storage').default
  const today = getTodayKey()
  
  const savedTasks = storage.getDailyTasks()
  if (!savedTasks || savedTasks.date !== today) {
    return null
  }
  
  const task = savedTasks.tasks.find(t => t.id === taskId)
  if (!task) {
    return null
  }
  
  return {
    progress: task.progress,
    target: task.target,
    completed: task.completed
  }
}

// 获取今日总 XP
export const getTodayXP = () => {
  const storage = require('./storage').default
  const settings = storage.getSettings() || {}
  return settings.dailyXP || 0
}

// 重置每日任务（在新的一天调用）
export const resetDailyTasks = () => {
  const storage = require('./storage').default
  const today = getTodayKey()
  
  const savedTasks = storage.getDailyTasks()
  if (!savedTasks || savedTasks.date !== today) {
    // 已经是新的一天，生成新任务
    return getDailyTasks()
  }
  
  return savedTasks.tasks
}

export default {
  TASK_TYPES,
  TASK_TEMPLATES,
  getDailyTasks,
  updateTaskProgress,
  getTaskProgress,
  getTodayXP,
  resetDailyTasks
}