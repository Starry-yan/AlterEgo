import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar, AvatarPicker } from '../components/Avatar'
import storage from '../services/storage'

const PERSONALITY_TYPES = [
  {
    id: 'encouraging',
    name: '鼓励型导师',
    description: '温暖、耐心，永远给你正能量',
    emoji: '🌟',
    traits: { encouragement: 5, patience: 5, energy: 4 }
  },
  {
    id: 'professional',
    name: '专业教练',
    description: '严谨、高效，助你快速进步',
    emoji: '💼',
    traits: { encouragement: 3, patience: 4, energy: 5 }
  },
  {
    id: 'friendly',
    name: '友好伙伴',
    description: '轻松、幽默，像朋友一样聊天',
    emoji: '👯',
    traits: { encouragement: 4, patience: 4, energy: 5 }
  },
  {
    id: 'gentle',
    name: '温柔引导者',
    description: '细腻、体贴，循序渐进',
    emoji: '🌸',
    traits: { encouragement: 5, patience: 5, energy: 2 }
  }
]

const VOICE_STYLES = [
  { id: 'warm', name: '温暖声线', emoji: '🎙️', description: '柔和、亲切' },
  { id: 'energetic', name: '活力声线', emoji: '⚡', description: '轻快、有感染力' },
  { id: 'calm', name: '沉稳声线', emoji: '🌊', description: '平稳、安心' },
  { id: 'confident', name: '自信声线', emoji: '💪', description: '坚定、有力' }
]

export default function AvatarCreation() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [avatarConfig, setAvatarConfig] = useState(null)
  const [selectedPersonality, setSelectedPersonality] = useState(null)
  const [selectedVoice, setSelectedVoice] = useState(null)
  const [nickname, setNickname] = useState('')

  const handleAvatarSelect = (config) => {
    setAvatarConfig(config)
  }

  const handleCreate = () => {
    if (!avatarConfig || !selectedPersonality || !selectedVoice || !nickname.trim()) {
      alert('请完成所有设置')
      return
    }

    const profile = {
      nickname: nickname.trim(),
      avatarConfig,
      personalityId: selectedPersonality.id,
      personalityName: selectedPersonality.name,
      voiceId: selectedVoice.id,
      voiceName: selectedVoice.name,
      createdAt: Date.now()
    }

    storage.saveUserProfile(profile)
    navigate('/scenes')
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 进度指示器 */}
      <div className="flex items-center justify-center mb-8">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                step >= s
                  ? 'bg-gradient-to-r from-coral-500 to-azure-400 text-white'
                  : 'bg-bg-secondary text-gray-500'
              }`}
            >
              {s}
            </div>
            {s < 4 && (
              <div
                className={`w-16 h-1 ${
                  step > s ? 'bg-gradient-to-r from-coral-500 to-azure-400' : 'bg-bg-secondary'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* 步骤 1: 选择形象风格 */}
      {step === 1 && (
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">创建你的理想形象</h1>
          <p className="text-gray-400 mb-8">选择一个代表你的虚拟形象，这是你在英语世界中的化身</p>
          
          <AvatarPicker onSelect={handleAvatarSelect} />
          
          <button
            onClick={() => setStep(2)}
            disabled={!avatarConfig}
            className="mt-6 px-8 py-3 bg-gradient-to-r from-coral-500 to-azure-400 rounded-lg font-semibold text-white hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            下一步
          </button>
        </div>
      )}

      {/* 步骤 2: 选择性格类型 */}
      {step === 2 && (
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">选择形象性格</h2>
          <p className="text-gray-400 mb-6">你的形象将以此性格与你互动，选择最适合你的类型</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {PERSONALITY_TYPES.map((personality) => (
              <div
                key={personality.id}
                onClick={() => setSelectedPersonality(personality)}
                className={`p-6 rounded-2xl cursor-pointer transition-all text-left ${
                  selectedPersonality?.id === personality.id
                    ? 'bg-gradient-to-r from-coral-500 to-azure-400 ring-2 ring-white'
                    : 'bg-bg-card hover:bg-bg-secondary'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{personality.emoji}</div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{personality.name}</h3>
                    <p className="text-sm text-gray-300 mb-3">{personality.description}</p>
                    <div className="flex gap-2">
                      {Object.entries(personality.traits).map(([trait, value]) => (
                        <div key={trait} className="flex items-center gap-1">
                          <span className="text-xs text-gray-400 capitalize">{trait}:</span>
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <div
                                key={i}
                                className={`w-2 h-2 rounded-full ${
                                  i < value ? 'bg-white' : 'bg-white/20'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setStep(1)}
              className="px-6 py-3 bg-bg-secondary rounded-lg font-medium hover:bg-bg-dark transition-all"
            >
              上一步
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!selectedPersonality}
              className="px-8 py-3 bg-gradient-to-r from-coral-500 to-azure-400 rounded-lg font-semibold text-white hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一步
            </button>
          </div>
        </div>
      )}

      {/* 步骤 3: 选择语音 */}
      {step === 3 && (
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">选择语音风格</h2>
          <p className="text-gray-400 mb-6">为你的形象选择一个独特的声音</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {VOICE_STYLES.map((voice) => (
              <div
                key={voice.id}
                onClick={() => setSelectedVoice(voice)}
                className={`p-5 rounded-xl cursor-pointer transition-all flex items-center gap-4 ${
                  selectedVoice?.id === voice.id
                    ? 'bg-gradient-to-r from-coral-500 to-azure-400 ring-2 ring-white'
                    : 'bg-bg-card hover:bg-bg-secondary'
                }`}
              >
                <div className="text-3xl">{voice.emoji}</div>
                <div className="text-left">
                  <div className="font-semibold">{voice.name}</div>
                  <div className="text-sm text-gray-300">{voice.description}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setStep(2)}
              className="px-6 py-3 bg-bg-secondary rounded-lg font-medium hover:bg-bg-dark transition-all"
            >
              上一步
            </button>
            <button
              onClick={() => setStep(4)}
              disabled={!selectedVoice}
              className="px-8 py-3 bg-gradient-to-r from-coral-500 to-azure-400 rounded-lg font-semibold text-white hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一步
            </button>
          </div>
        </div>
      )}

      {/* 步骤 4: 设置昵称 */}
      {step === 4 && (
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">给你的形象起个名字</h2>
          <p className="text-gray-400 mb-8">这是你在英语世界中的身份标识</p>
          
          {/* 形象预览 */}
          <div className="mb-8 p-6 bg-bg-card rounded-2xl">
            {avatarConfig && (
              <div className="mb-4">
                <Avatar
                  seed={avatarConfig.seed}
                  style={avatarConfig.style}
                  size={150}
                  className="mx-auto"
                />
              </div>
            )}
            <div className="text-lg font-semibold mb-2">{nickname || '你的昵称'}</div>
            {selectedPersonality && (
              <div className="text-sm text-gray-400">
                {selectedPersonality.emoji} {selectedPersonality.name}
              </div>
            )}
            {selectedVoice && (
              <div className="text-sm text-gray-400">
                {selectedVoice.emoji} {selectedVoice.name}
              </div>
            )}
          </div>

          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="输入你的形象昵称"
            className="w-full max-w-md px-4 py-3 bg-bg-card border border-white border-opacity-20 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500 text-center text-lg mb-6"
            maxLength={20}
          />

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setStep(3)}
              className="px-6 py-3 bg-bg-secondary rounded-lg font-medium hover:bg-bg-dark transition-all"
            >
              上一步
            </button>
            <button
              onClick={handleCreate}
              disabled={!nickname.trim()}
              className="px-8 py-3 bg-gradient-to-r from-coral-500 to-azure-400 rounded-lg font-semibold text-white hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              开始我的英语之旅 🚀
            </button>
          </div>
        </div>
      )}
    </div>
  )
}