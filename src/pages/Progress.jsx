import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { Avatar } from '../components/Avatar'
import storage from '../services/storage'
import { checkAchievements, getUserStats, ACHIEVEMENT_CATEGORIES } from '../services/achievements'
import { getDailyTasks, getTodayXP } from '../services/dailyTasks'

// 等级计算工具
const getLevel = (totalXP) => Math.floor(totalXP / 100) + 1
const getXPToNextLevel = (totalXP) => 100 - (totalXP % 100)

// 任务进度条组件
function TaskCard({ task }) {
  const progressPercent = task.target ? Math.min(100, (task.progress / task.target) * 100) : (task.completed ? 100 : 0)
  
  return (
    <div className={`p-4 rounded-xl border transition-all ${
      task.completed 
        ? 'bg-green-500/10 border-green-500/30' 
        : 'bg-bg-card border-bg-secondary'
    }`}>
      <div className="flex items-start gap-3">
        <div className={`text-3xl ${task.completed ? '' : 'grayscale opacity-50'}`}>
          {task.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className={`font-semibold ${task.completed ? 'text-green-400' : 'text-white'}`}>
              {task.name}
            </h4>
            <span className="text-xs text-gray-500">+{task.baseXP} XP</span>
          </div>
          <p className="text-sm text-gray-400 mb-3">{task.description}</p>
          
          {task.target && (
            <div className="mb-2">
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                <span>进度</span>
                <span>{task.progress} / {task.target}</span>
              </div>
              <div className="h-2 bg-bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-coral-500 to-azure-400 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
          
          {task.completed && (
            <span className="inline-flex items-center gap-1 text-xs text-green-400">
              <span>✓</span>
              <span>已完成</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// 成就徽章组件
function AchievementBadge({ achievement, unlocked }) {
  return (
    <div className={`relative p-4 rounded-xl border transition-all ${
      unlocked 
        ? 'bg-gradient-to-br from-coral-500/10 to-azure-400/10 border-coral-500/30' 
        : 'bg-bg-card border-bg-secondary opacity-50 grayscale'
    }`}>
      <div className="text-center">
        <div className={`text-4xl mb-2 ${unlocked ? '' : 'grayscale'}`}>
          {achievement.icon}
        </div>
        <h4 className={`font-semibold text-sm mb-1 ${unlocked ? 'text-white' : 'text-gray-500'}`}>
          {achievement.name}
        </h4>
        <p className="text-xs text-gray-500">{achievement.description}</p>
        
        {unlocked && achievement.unlockedAt && (
          <p className="text-xs text-coral-400 mt-2">
            已解锁
          </p>
        )}
        
        {!unlocked && achievement.progress && (
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
              <span>进度</span>
              <span>{achievement.progress.current} / {achievement.progress.total}</span>
            </div>
            <div className="h-1.5 bg-bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-coral-500 transition-all duration-500"
                style={{ width: `${(achievement.progress.current / achievement.progress.total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// 统计卡片组件
function StatCard({ icon, label, value, trend }) {
  return (
    <div className="p-4 bg-bg-card rounded-xl border border-bg-secondary">
      <div className="flex items-center gap-3">
        <div className="text-2xl">{icon}</div>
        <div>
          <p className="text-2xl font-bold text-white">{value}</p>
          <p className="text-sm text-gray-400">{label}</p>
        </div>
      </div>
      {trend && (
        <div className="mt-2 flex items-center gap-1 text-xs text-green-400">
          <span>↑</span>
          <span>{trend}</span>
        </div>
      )}
    </div>
  )
}

export default function Progress() {
  const [userSettings, setUserSettings] = useState(null)
  const [stats, setStats] = useState(null)
  const [achievements, setAchievements] = useState({ unlocked: [], locked: [] })
  const [dailyTasks, setDailyTasks] = useState([])
  const [sessionStats, setSessionStats] = useState([])

  useEffect(() => {
    loadProgress()
  }, [])

  const loadProgress = () => {
    const settings = storage.getSettings()
    setUserSettings(settings)
    
    const userStats = getUserStats()
    setStats(userStats)
    
    const { unlocked, locked } = checkAchievements()
    setAchievements({ unlocked, locked })
    
    const tasks = getDailyTasks()
    setDailyTasks(tasks)
    
    const sessions = storage.getSessionStats() || []
    setSessionStats(sessions.slice(-7)) // 最近 7 次会话
  }

  const totalXP = stats?.totalXP || 0
  const level = getLevel(totalXP)
  const xpToNext = getXPToNextLevel(totalXP)
  const xpProgress = ((totalXP % 100) / 100) * 100

  // 格式化时间
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60)
    if (mins >= 60) {
      const hours = Math.floor(mins / 60)
      const remainingMins = mins % 60
      return `${hours}小时${remainingMins}分钟`
    }
    return `${mins}分钟`
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    return `${date.getMonth() + 1}/${date.getDate()}`
  }

  return (
    <div className="min-h-screen bg-bg-dark">
      <Navbar />
      
      {/* 头部区域 */}
      <div className="relative bg-gradient-to-br from-coral-600 via-rose-500 to-orange-500 pt-24 pb-16 px-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-azure-400/20 rounded-full blur-2xl" />
        </div>
        
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-block relative mb-4">
            <Avatar 
              seed={userSettings?.avatarSeed || 'user'} 
              size={100} 
              style="adventurer"
              className="ring-4 ring-white/30 shadow-2xl"
            />
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-r from-coral-500 to-azure-400 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
              {level}
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-white mb-2">
            {userSettings?.nickname || '学习者'}
          </h1>
          <p className="text-white/80 mb-6">继续加油，你正在进步！</p>
          
          {/* XP 进度条 */}
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between text-white/90 text-sm mb-2">
              <span>当前等级：{level}</span>
              <span>{totalXP} / {level * 100} XP</span>
            </div>
            <div className="h-3 bg-black/20 rounded-full overflow-hidden backdrop-blur-sm">
              <div 
                className="h-full bg-white/90 rounded-full transition-all duration-500"
                style={{ width: `${xpProgress}%` }}
              />
            </div>
            <p className="text-white/70 text-sm mt-2">
              还需要 {xpToNext} XP 升到 {level + 1} 级
            </p>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="max-w-4xl mx-auto px-4 -mt-8 pb-12">
        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard 
            icon="🔥" 
            label="连续打卡" 
            value={`${stats?.streak || 0}天`}
            trend="保持!"
          />
          <StatCard 
            icon="💬" 
            label="对话次数" 
            value={stats?.totalMessages || 0}
          />
          <StatCard 
            icon="⏱️" 
            label="练习时长" 
            value={formatDuration(stats?.totalDuration || 0)}
          />
          <StatCard 
            icon="⭐" 
            label="今日 XP" 
            value={getTodayXP()}
          />
        </div>

        {/* 每日任务 */}
        <div className="bg-bg-card rounded-2xl p-6 border border-bg-secondary mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>📋</span>
                <span>每日任务</span>
              </h2>
              <p className="text-sm text-gray-400">完成这些任务获得额外 XP</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">今日 XP</p>
              <p className="text-2xl font-bold text-yellow-400">{getTodayXP()}</p>
            </div>
          </div>
          
          <div className="space-y-3">
            {dailyTasks.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </div>

        {/* 成就系统 */}
        <div className="bg-bg-card rounded-2xl p-6 border border-bg-secondary mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>🏆</span>
                <span>成就徽章</span>
              </h2>
              <p className="text-sm text-gray-400">
                {achievements.unlocked.length} / {Object.keys(ACHIEVEMENT_CATEGORIES).length * 3} 已解锁
              </p>
            </div>
          </div>

          {/* 按分类显示成就 */}
          {Object.entries(ACHIEVEMENT_CATEGORIES).map(([categoryId, category]) => {
            const categoryAchievements = achievements.unlocked.filter(a => a.category === categoryId)
            const lockedCategoryAchievements = achievements.locked.filter(a => a.category === categoryId)
            
            if (categoryAchievements.length === 0 && lockedCategoryAchievements.length === 0) {
              return null
            }
            
            return (
              <div key={categoryId} className="mb-6 last:mb-0">
                <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
                  <span>{category.icon}</span>
                  <span>{category.name}</span>
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[...categoryAchievements, ...lockedCategoryAchievements].map(achievement => (
                    <AchievementBadge 
                      key={achievement.id} 
                      achievement={achievement}
                      unlocked={achievements.unlocked.some(a => a.id === achievement.id)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* 最近活动 */}
        <div className="bg-bg-card rounded-2xl p-6 border border-bg-secondary">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
            <span>📊</span>
            <span>最近活动</span>
          </h2>
          
          {sessionStats.length > 0 ? (
            <div className="space-y-3">
              {sessionStats.slice().reverse().map((session, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-3 bg-bg-secondary rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">
                      {session.sceneId === 'cafe' && '☕'}
                      {session.sceneId === 'restaurant' && '🍽️'}
                      {session.sceneId === 'airport' && '✈️'}
                      {session.sceneId === 'hotel' && '🏨'}
                      {session.sceneId === 'office' && '💼'}
                      {session.sceneId === 'shopping' && '🛍️'}
                      {!session.sceneId && '💬'}
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {session.sceneId || '自由对话'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatDate(session.timestamp)} · {Math.floor(session.duration / 60)}分钟
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-semibold">+{session.xp} XP</p>
                    <p className="text-xs text-gray-400">{session.messageCount} 条消息</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🌱</div>
              <p className="text-gray-400">还没有练习记录</p>
              <p className="text-sm text-gray-500 mt-2">开始第一次对话练习吧！</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}