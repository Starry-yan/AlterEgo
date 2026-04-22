import { useState, useMemo } from 'react'
import { createAvatar } from '@dicebear/core'
import { adventurer, adventurerNeutral, avataaars, bottts } from '@dicebear/core'

const AVATAR_STYLES = {
  adventurer: {
    name: '冒险者 2D',
    description: '卡通冒险风格',
    style: adventurer,
    preview: '🗺️'
  },
  adventurerNeutral: {
    name: '冒险者中性',
    description: '中性冒险风格',
    style: adventurerNeutral,
    preview: '🧭'
  },
  avataaars: {
    name: 'Avataaars',
    description: '现代 3D 风格',
    style: avataaars,
    preview: '👤'
  },
  bottts: {
    name: '机器人',
    description: '科技机器人风格',
    style: bottts,
    preview: '🤖'
  }
}

const COLOR_PALETTES = [
  { name: '经典', colors: ['000000', '4a4a4a', '8b8b8b'] },
  { name: '温暖', colors: ['d4a574', 'c49664', 'b48654'] },
  { name: '冷色', colors: ['5c8a8a', '4a7a7a', '3a6a6a'] },
  { name: '活力', colors: ['ff6b6b', 'ffa500', 'ffd93d'] },
  { name: '紫色', colors: ['6b5b95', '8676a5', 'a696b5'] },
  { name: '绿色', colors: ['95e1d3', '75c1b3', '55a193'] }
]

export function Avatar({ seed, style = 'avataaars', size = 200, className = '' }) {
  const avatar = useMemo(() => {
    const avatarStyle = AVATAR_STYLES[style]?.style || avataaars
    return createAvatar(avatarStyle, {
      seed: seed || 'default',
      size: size,
    })
  }, [seed, style, size])

  const svg = useMemo(() => avatar.toString(), [avatar])

  return (
    <div className={`inline-block ${className}`}>
      <div
        dangerouslySetInnerHTML={{ __html: svg }}
        style={{ width: size, height: size }}
      />
    </div>
  )
}

export function AvatarPicker({ onSelect, selectedStyle = 'avataaars', selectedSeed = '' }) {
  const [currentStyle, setCurrentStyle] = useState(selectedStyle)
  const [currentSeed, setCurrentSeed] = useState(selectedSeed || generateRandomSeed())
  const [selectedPalette, setSelectedPalette] = useState(0)

  function generateRandomSeed() {
    return Math.random().toString(36).substring(2, 10)
  }

  const handleRandomize = () => {
    const newSeed = generateRandomSeed()
    setCurrentSeed(newSeed)
  }

  const handleStyleChange = (style) => {
    setCurrentStyle(style)
  }

  const handleSelect = () => {
    onSelect({ style: currentStyle, seed: currentSeed })
  }

  return (
    <div className="space-y-6">
      {/* 预览区域 */}
      <div className="flex flex-col items-center p-8 bg-bg-card rounded-2xl">
        <div className="w-48 h-48 mb-4">
          <Avatar seed={currentSeed} style={currentStyle} size={192} />
        </div>
        <p className="text-sm text-gray-400">形象预览</p>
        
        <button
          onClick={handleRandomize}
          className="mt-4 px-6 py-2 bg-gradient-to-r from-coral-500 to-azure-400 rounded-lg font-medium text-white hover:shadow-lg transition-all flex items-center gap-2"
        >
          <span>🎲</span>
          <span>随机生成</span>
        </button>
      </div>

      {/* 风格选择 */}
      <div>
        <h3 className="text-lg font-semibold mb-3">选择风格</h3>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(AVATAR_STYLES).map(([key, styleInfo]) => (
            <button
              key={key}
              onClick={() => handleStyleChange(key)}
              className={`p-4 rounded-xl transition-all text-left ${
                currentStyle === key
                  ? 'bg-gradient-to-r from-coral-500 to-azure-400 ring-2 ring-white'
                  : 'bg-bg-card hover:bg-bg-secondary'
              }`}
            >
              <div className="text-3xl mb-2">{styleInfo.preview}</div>
              <div className="font-medium">{styleInfo.name}</div>
              <div className="text-sm text-gray-400">{styleInfo.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 颜色主题 */}
      <div>
        <h3 className="text-lg font-semibold mb-3">选择颜色主题</h3>
        <div className="flex gap-3 flex-wrap">
          {COLOR_PALETTES.map((palette, index) => (
            <button
              key={index}
              onClick={() => setSelectedPalette(index)}
              className={`w-12 h-12 rounded-xl transition-all ${
                selectedPalette === index ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
              }`}
              style={{
                background: `linear-gradient(135deg, #${palette.colors[0]}, #${palette.colors[1]}, #${palette.colors[2]})`
              }}
              title={palette.name}
            />
          ))}
        </div>
      </div>

      {/* 确认按钮 */}
      <button
        onClick={handleSelect}
        className="w-full py-3 bg-gradient-to-r from-coral-500 to-azure-400 rounded-lg font-semibold text-white hover:shadow-lg transition-all"
      >
        确认选择
      </button>
    </div>
  )
}

export default Avatar