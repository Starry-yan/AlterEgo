import { Link } from 'react-router-dom'
import { useState } from 'react'
import { SCENES, DIFFICULTY_LEVELS } from '../config/scenes'
import { Avatar } from '../components/Avatar'
import storage from '../services/storage'

export default function SceneSelect() {
  const [filterDifficulty, setFilterDifficulty] = useState(0)
  const [showRecommendedOnly, setShowRecommendedOnly] = useState(false)
  const sceneProgress = storage.getSceneProgress()

  const getDifficultyColor = (level) => {
    const colors = {
      1: 'bg-green-500',
      2: 'bg-yellow-500',
      3: 'bg-red-500'
    }
    return colors[level] || 'bg-gray-500'
  }

  const getDifficultyLabel = (level) => {
    return DIFFICULTY_LEVELS[level]?.label || '未知'
  }

  const getProgress = (sceneId) => {
    return sceneProgress[sceneId]?.completion || 0
  }

  const isLocked = (sceneId) => {
    const scene = SCENES.find(s => s.id === sceneId)
    return !scene?.unlocked
  }

  const filteredScenes = SCENES.filter(scene => {
    if (filterDifficulty > 0 && scene.difficulty !== filterDifficulty) {
      return false
    }
    if (showRecommendedOnly && !scene.recommended) {
      return false
    }
    return true
  })

  const recommendedScenes = SCENES.filter(scene => scene.recommended)

  return (
    <div className="max-w-6xl mx-auto">
      {/* 页面标题 */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-coral-400 to-azure-400 bg-clip-text text-transparent">
          选择练习场景
        </h1>
        <p className="text-gray-400">
          在真实的模拟场景中练习英语，提升口语自信
        </p>
      </div>

      {/* 筛选器 */}
      <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
        {/* 难度筛选 */}
        <div className="flex items-center gap-2 bg-bg-card rounded-lg p-2">
          <span className="text-sm text-gray-400 px-2">难度:</span>
          {[0, 1, 2, 3].map(level => (
            <button
              key={level}
              onClick={() => setFilterDifficulty(level)}
              className={`px-3 py-1 rounded-md text-sm transition-all ${
                filterDifficulty === level
                  ? 'bg-gradient-to-r from-coral-500 to-azure-400 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {level === 0 ? '全部' : getDifficultyLabel(level)}
            </button>
          ))}
        </div>

        {/* 推荐筛选 */}
        <button
          onClick={() => setShowRecommendedOnly(!showRecommendedOnly)}
          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
            showRecommendedOnly
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
              : 'bg-bg-card text-gray-400 hover:text-white'
          }`}
        >
          <span>⭐</span>
          <span>仅显示推荐</span>
        </button>
      </div>

      {/* 推荐场景 */}
      {showRecommendedOnly && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span>🌟</span>
            <span>为你推荐</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredScenes.map((scene) => (
              <SceneCard
                key={scene.id}
                scene={scene}
                progress={getProgress(scene.id)}
                locked={isLocked(scene.id)}
                getDifficultyColor={getDifficultyColor}
                getDifficultyLabel={getDifficultyLabel}
              />
            ))}
          </div>
        </div>
      )}

      {/* 所有场景 */}
      {!showRecommendedOnly && (
        <>
          {/* 初级场景 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className={getDifficultyColor(1)}>{'🟢'}</span>
              <span>初级场景</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredScenes
                .filter(s => s.difficulty === 1)
                .map((scene) => (
                  <SceneCard
                    key={scene.id}
                    scene={scene}
                    progress={getProgress(scene.id)}
                    locked={isLocked(scene.id)}
                    getDifficultyColor={getDifficultyColor}
                    getDifficultyLabel={getDifficultyLabel}
                  />
                ))}
            </div>
          </div>

          {/* 中级场景 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className={getDifficultyColor(2)}>{'🟡'}</span>
              <span>中级场景</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredScenes
                .filter(s => s.difficulty === 2)
                .map((scene) => (
                  <SceneCard
                    key={scene.id}
                    scene={scene}
                    progress={getProgress(scene.id)}
                    locked={isLocked(scene.id)}
                    getDifficultyColor={getDifficultyColor}
                    getDifficultyLabel={getDifficultyLabel}
                  />
                ))}
            </div>
          </div>

          {/* 高级场景 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className={getDifficultyColor(3)}>{'🔴'}</span>
              <span>高级场景</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredScenes
                .filter(s => s.difficulty === 3)
                .map((scene) => (
                  <SceneCard
                    key={scene.id}
                    scene={scene}
                    progress={getProgress(scene.id)}
                    locked={isLocked(scene.id)}
                    getDifficultyColor={getDifficultyColor}
                    getDifficultyLabel={getDifficultyLabel}
                  />
                ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// 场景卡片组件
function SceneCard({ scene, progress, locked, getDifficultyColor, getDifficultyLabel }) {
  return (
    <div
      className={`relative rounded-2xl transition-all overflow-hidden ${
        locked
          ? 'bg-bg-card opacity-50'
          : 'bg-bg-card hover:scale-105 cursor-pointer hover:shadow-xl hover:shadow-coral-500/20'
      }`}
    >
      {locked && (
        <div className="absolute inset-0 flex items-center justify-center bg-bg-dark bg-opacity-80 z-10">
          <div className="text-center">
            <span className="text-5xl">🔒</span>
            <p className="text-gray-400 mt-2">完成前置场景解锁</p>
          </div>
        </div>
      )}

      {/* 推荐徽章 */}
      {scene.recommended && !locked && (
        <div className="absolute top-3 right-3 z-20">
          <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full text-xs font-semibold text-white flex items-center gap-1">
            <span>⭐</span>
            <span>推荐</span>
          </span>
        </div>
      )}

      {/* 场景插画 */}
      <div className="h-32 bg-gradient-to-br from-coral-500/20 to-azure-400/20 flex items-center justify-center">
        <span className="text-6xl">{scene.icon}</span>
      </div>

      {/* 场景信息 */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold">{scene.name}</h3>
          {progress > 0 && (
            <div className="text-sm text-gray-400">
              {progress}%
            </div>
          )}
        </div>

        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {scene.description}
        </p>

        {/* 标签 */}
        <div className="flex flex-wrap gap-1 mb-4">
          {scene.tags?.slice(0, 2).map((tag, index) => (
            <span
              key={index}
              className="px-2 py-0.5 bg-bg-secondary rounded text-xs text-gray-400"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* 难度和进度 */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${getDifficultyColor(scene.difficulty)}`} />
            <span className="text-sm text-gray-400">
              {getDifficultyLabel(scene.difficulty)}
            </span>
          </div>
          
          {progress >= 100 && (
            <span className="text-green-400 text-sm flex items-center gap-1">
              <span>✓</span>
              <span>已完成</span>
            </span>
          )}
        </div>

        {/* 任务预览 */}
        {scene.tasks && (
          <div className="mb-4 pt-4 border-t border-bg-secondary">
            <p className="text-xs text-gray-500 mb-2">任务目标:</p>
            <div className="space-y-1">
              {scene.tasks.slice(0, 2).map((task, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <span className="text-coral-400">•</span>
                  <span className="text-gray-300">{task.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 按钮 */}
        {!locked && (
          <Link
            to={`/practice/${scene.id}`}
            className="block w-full py-3 bg-gradient-to-r from-coral-500 to-azure-400 rounded-lg text-center font-semibold hover:shadow-lg hover:shadow-coral-500/30 transition-all"
          >
            {progress > 0 ? '继续练习' : '开始练习'}
          </Link>
        )}
      </div>
    </div>
  )
}