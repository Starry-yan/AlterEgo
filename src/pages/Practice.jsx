import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { SCENES } from '../config/scenes'
import { Avatar } from '../components/Avatar'
import speechRecognition from '../services/speechRecognition'
import speechSynthesis from '../services/speechSynthesis'
import aiDialogue from '../services/aiDialogue'
import storage from '../services/storage'

// 语义颜色编码配置
const SEMANTIC_COLORS = {
  verb: 'text-red-400',      // 动词/动作 - 红色
  noun: 'text-blue-400',     // 名词/物体 - 蓝色
  adj: 'text-yellow-400',    // 形容词/情绪 - 黄色
  default: 'text-gray-300'
}

// 关键词高亮组件
function HighlightedText({ text, keywords = [] }) {
  if (!keywords.length) return <span>{text}</span>
  
  const parts = text.split(/(\s+)/)
  return (
    <span>
      {parts.map((part, index) => {
        const keyword = keywords.find(k => 
          part.toLowerCase().includes(k.toLowerCase())
        )
        if (keyword) {
          return (
            <span 
              key={index} 
              className="bg-yellow-500/30 text-yellow-300 px-1 rounded animate-pulse"
            >
              {part}
            </span>
          )
        }
        return <span key={index}>{part}</span>
      })}
    </span>
  )
}

// 视觉锚点组件
function VisualAnchor({ keyword, type = 'noun' }) {
  const colorClass = SEMANTIC_COLORS[type] || SEMANTIC_COLORS.default
  
  // 简单的关键词到 emoji 映射
  const emojiMap = {
    coffee: '☕', tea: '🍵', milk: '🥛', sugar: '🍬', order: '📝', 
    bill: '💳', tip: '💰', water: '💧', food: '🍔', menu: '📋',
    table: '🪑', chair: '🪑', plate: '🍽️', cup: '☕', glass: '🥤'
  }
  
  const emoji = emojiMap[keyword.toLowerCase()] || '🔹'
  
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-bg-secondary rounded-full">
      <span className="text-2xl">{emoji}</span>
      <span className={`font-semibold ${colorClass}`}>{keyword}</span>
    </div>
  )
}

// AI 消息气泡组件
function AIMessage({ message, showAvatar = true }) {
  const [showTranslation, setShowTranslation] = useState(false)
  const [hintLevel, setHintLevel] = useState(0)
  
  // 提取关键词用于高亮
  const extractKeywords = (text) => {
    const commonWords = ['the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought', 'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'under', 'again', 'further', 'then', 'once', 'and', 'but', 'or', 'nor', 'so', 'yet', 'both', 'either', 'neither', 'not', 'only', 'own', 'same', 'than', 'too', 'very', 'just', 'also', 'now', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'any', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which', 'who', 'whom', 'my', 'your', 'his', 'her', 'its', 'our', 'their']
    return text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3 && !commonWords.includes(word))
      .slice(0, 5)
  }

  const keywords = extractKeywords(message.text)

  return (
    <div className="flex items-start gap-3 animate-fadeIn">
      {showAvatar && (
        <div className="flex-shrink-0">
          <Avatar 
            seed="ai-partner" 
            size={48} 
            style="adventurer"
            className="ring-2 ring-coral-500"
          />
        </div>
      )}
      <div className="flex-1 max-w-[85%]">
        <div className="bg-bg-card rounded-2xl rounded-tl-sm p-4 shadow-lg border border-bg-secondary">
          <p className="text-sm text-gray-400 mb-2">AI Partner</p>
          <p className="text-gray-100 leading-relaxed">
            <HighlightedText text={message.text} keywords={keywords} />
          </p>
          
          {/* 视觉锚点 - 深度模式 */}
          {hintLevel >= 2 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {keywords.slice(0, 3).map((keyword, index) => (
                <VisualAnchor 
                  key={index} 
                  keyword={keyword} 
                  type={index % 3 === 0 ? 'noun' : index % 3 === 1 ? 'verb' : 'adj'}
                />
              ))}
            </div>
          )}
        </div>
        
        {/* 提示控制 */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => setHintLevel(prev => Math.min(prev + 1, 3))}
            className="text-xs text-gray-500 hover:text-coral-400 transition-colors flex items-center gap-1"
          >
            <span>💡</span>
            <span>
              {hintLevel === 0 && '需要提示'}
              {hintLevel === 1 && '语音提示'}
              {hintLevel === 2 && '视觉线索'}
              {hintLevel >= 3 && '显示翻译'}
            </span>
          </button>
          
          {hintLevel >= 3 && (
            <button
              onClick={() => setShowTranslation(!showTranslation)}
              className="text-xs text-gray-500 hover:text-azure-400 transition-colors"
            >
              {showTranslation ? '隐藏翻译' : '显示翻译'}
            </button>
          )}
        </div>
        
        {/* 中文翻译 - 第三层提示 */}
        {showTranslation && (
          <div className="mt-2 p-3 bg-bg-secondary rounded-lg text-gray-400 text-sm">
            <p>（翻译功能待集成 AI 翻译 API）</p>
          </div>
        )}
      </div>
    </div>
  )
}

// 用户消息气泡组件
function UserMessage({ message }) {
  return (
    <div className="flex justify-end animate-fadeIn">
      <div className="max-w-[85%] bg-gradient-to-r from-coral-500 to-azure-400 rounded-2xl rounded-tr-sm p-4 shadow-lg">
        <p className="text-sm text-white/80 mb-2">You</p>
        <p className="text-white leading-relaxed">{message.text}</p>
      </div>
    </div>
  )
}

// 正在输入指示器
function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 animate-fadeIn">
      <div className="flex-shrink-0">
        <Avatar 
          seed="ai-partner" 
          size={40} 
          style="adventurer"
          className="ring-2 ring-coral-500 opacity-60"
        />
      </div>
      <div className="bg-bg-card rounded-2xl rounded-tl-sm p-4 border border-bg-secondary">
        <div className="flex space-x-2">
          <div className="w-2 h-2 bg-coral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-coral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-coral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  )
}

// 提示浮层组件
function HintOverlay({ hintLevel, currentHint, onNextLevel, onClose, mode = 'quick' }) {
  if (hintLevel === 0) return null
  
  const getHintContent = () => {
    if (mode === 'quick') {
      switch(hintLevel) {
        case 1:
          return {
            icon: '🎧',
            title: '语音提示',
            message: '听 AI 重复关键词...',
            button: '下一步'
          }
        case 2:
          return {
            icon: '👁️',
            title: '视觉线索',
            message: '查看场景中的关键物体',
            button: '显示更多'
          }
        case 3:
          return {
            icon: '📝',
            title: '文字提示',
            message: '这里有一些表达建议',
            button: '继续对话'
          }
        default:
          return { icon: '💡', title: '提示', message: '', button: '关闭' }
      }
    } else {
      // 深度模式
      switch(hintLevel) {
        case 1:
          return {
            icon: '🎧',
            title: '慢速回放',
            message: 'AI 正在慢速重复关键部分...',
            button: '继续'
          }
        case 2:
          return {
            icon: '🔤',
            title: '首字母提示',
            message: '看看这些首字母线索...',
            button: '更多提示'
          }
        case 3:
          return {
            icon: '🌐',
            title: '中文翻译',
            message: '这是完整翻译',
            button: '记住了，继续'
          }
        default:
          return { icon: '💡', title: '提示', message: '', button: '关闭' }
      }
    }
  }
  
  const content = getHintContent()
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-bg-card rounded-2xl p-6 max-w-md mx-4 shadow-2xl border border-bg-secondary">
        <div className="text-center">
          <div className="text-5xl mb-4">{content.icon}</div>
          <h3 className="text-xl font-bold text-white mb-2">{content.title}</h3>
          <p className="text-gray-400 mb-6">{content.message}</p>
          
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-bg-secondary hover:bg-gray-700 rounded-lg transition-colors text-gray-300"
            >
              跳过
            </button>
            <button
              onClick={onNextLevel}
              className="flex-1 py-3 bg-gradient-to-r from-coral-500 to-azure-400 rounded-lg transition-all font-semibold hover:shadow-lg hover:shadow-coral-500/30"
            >
              {content.button}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Practice() {
  const { sceneId } = useParams()
  const navigate = useNavigate()
  const scene = SCENES.find(s => s.id === sceneId) || SCENES[0]
  
  const [messages, setMessages] = useState([])
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [hintMode, setHintMode] = useState('quick') // 'quick' or 'deep'
  const [hintLevel, setHintLevel] = useState(0)
  const [showHintOverlay, setShowHintOverlay] = useState(false)
  const [silenceTimer, setSilenceTimer] = useState(null)
  const [aiResponse, setAiResponse] = useState('')
  const [speechStatus, setSpeechStatus] = useState('idle') // 'idle', 'listening', 'processing'
  const [streak, setStreak] = useState(0)
  const [sessionXP, setSessionXP] = useState(0)

  const messagesEndRef = useRef(null)
  const silenceTimeoutRef = useRef(null)
  const conversationStartTime = useRef(Date.now())

  // 初始化场景
  useEffect(() => {
    if (!scene) return
    
    aiDialogue.setSceneContext(scene)

    // 加载历史对话
    const history = storage.getSceneHistory(sceneId)
    if (history.length > 0) {
      setMessages(history)
      setAiResponse(history[history.length - 1]?.aiResponse || '')
    } else {
      startAiGreeting(scene)
    }

    // 加载连续打卡数据
    const userSettings = storage.getSettings()
    setStreak(userSettings?.streak || 0)

    // 设置语音识别回调
    speechRecognition.setOnResult(handleSpeechResult)
    speechRecognition.setOnError(handleSpeechError)

    return () => {
      clearTimeout(silenceTimeoutRef.current)
      speechRecognition.stop()
    }
  }, [sceneId, scene])

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isProcessing])

  const startAiGreeting = async (scene) => {
    setIsProcessing(true)
    try {
      const greeting = await aiDialogue.sendMessage(
        `Start a natural conversation in ${scene.nameEn} scene. You are a friendly, encouraging AI partner. Use simple language and the recast method (implicitly correct errors by repeating correctly). Say hello first.`
      )
      setAiResponse(greeting)
      const greetingMsg = {
        role: 'ai',
        text: greeting,
        timestamp: Date.now()
      }
      setMessages([greetingMsg])
      storage.saveSceneHistory(sceneId, [greetingMsg])
      
      // 播放 AI 语音
      const settings = storage.getSettings()
      if (settings.autoPlayAI) {
        await speechSynthesis.speak(greeting)
      }
    } catch (error) {
      console.error('Greeting error:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleSpeechResult = useCallback(({ finalTranscript, interimTranscript }) => {
    if (finalTranscript) {
      setTranscript(finalTranscript)
      resetSilenceTimer()
      setSpeechStatus('listening')
    }
    setTranscript(interimTranscript || finalTranscript)
  }, [])

  const handleSpeechError = useCallback((error) => {
    console.error('Speech recognition error:', error)
    setSpeechStatus('idle')
    setIsListening(false)
    
    // 显示错误提示
    let errorMessage = '语音识别出错'
    if (error.includes('no-speech')) {
      errorMessage = '未检测到语音，请重试'
    } else if (error.includes('audio-capture')) {
      errorMessage = '无法访问麦克风，请检查权限'
    } else if (error.includes('not-allowed')) {
      errorMessage = '麦克风权限被拒绝'
    }
    
    alert(errorMessage)
  }, [])

  const resetSilenceTimer = () => {
    clearTimeout(silenceTimeoutRef.current)
    setHintLevel(0)
    setShowHintOverlay(false)

    silenceTimeoutRef.current = setTimeout(() => {
      handleSilence()
    }, hintMode === 'quick' ? 5000 : 10000)
  }

  const handleSilence = () => {
    setHintLevel(1)
    setShowHintOverlay(true)
    
    // 播放提示语音
    const hint = hintMode === 'quick' 
      ? "Still thinking? Try to continue..." 
      : "Take your time. I'm here to help."
    speechSynthesis.speak(hint, { rate: 0.8 })
  }

  const handleRecordToggle = async () => {
    if (isListening) {
      speechRecognition.stop()
      setIsListening(false)
      setSpeechStatus('idle')
      
      if (transcript.trim()) {
        await sendMessage(transcript)
        setTranscript('')
      }
    } else {
      try {
        speechRecognition.start()
        setIsListening(true)
        setSpeechStatus('listening')
        resetSilenceTimer()
      } catch (error) {
        console.error('Failed to start speech recognition:', error)
      }
    }
  }

  const sendMessage = async (text) => {
    if (!text.trim() || isProcessing) return

    setIsProcessing(true)
    setHintLevel(0)
    setShowHintOverlay(false)

    const userMessage = {
      role: 'user',
      text,
      timestamp: Date.now()
    }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)

    try {
      // 计算 XP
      const wordCount = text.split(/\s+/).length
      const xpGained = wordCount * 2 + 5 // 基础 XP + 字数 XP
      setSessionXP(prev => prev + xpGained)

      // 调用 AI
      const response = await aiDialogue.sendMessage(
        `You are in a ${scene.nameEn} scene. Respond naturally and encouragingly. Use the recast method to implicitly correct any errors (repeat the user's meaning correctly without explicitly saying they're wrong). Keep responses conversational and not too long.`
      )
      setAiResponse(response)

      const aiMessage = {
        role: 'ai',
        text: response,
        timestamp: Date.now()
      }
      const finalMessages = [...newMessages, aiMessage]
      setMessages(finalMessages)

      // 保存历史
      storage.saveSceneHistory(sceneId, finalMessages)

      // 更新进度
      const progress = storage.getSceneProgress()[sceneId] || { completion: 0, messageCount: 0 }
      const newProgress = {
        ...progress,
        messageCount: progress.messageCount + 2,
        completion: Math.min(100, Math.floor((progress.messageCount + 2) / 20 * 100))
      }
      storage.saveSceneProgress(sceneId, newProgress)

      // 播放 AI 语音
      const settings = storage.getSettings()
      if (settings.autoPlayAI) {
        await speechSynthesis.speak(response)
      }
    } catch (error) {
      console.error('Send message error:', error)
    } finally {
      setIsProcessing(false)
      setTranscript('')
      setSpeechStatus('idle')
    }
  }

  const handleNextHintLevel = () => {
    setHintLevel(prev => {
      const newLevel = prev + 1
      if (newLevel >= 3) {
        setShowHintOverlay(false)
      }
      return newLevel
    })
  }

  const handleCloseHint = () => {
    setShowHintOverlay(false)
    setHintLevel(0)
  }

  const handleExit = () => {
    speechRecognition.stop()
    speechSynthesis.cancel()
    
    // 保存会话统计
    const sessionDuration = Math.floor((Date.now() - conversationStartTime.current) / 1000)
    storage.saveSessionStats({
      sceneId,
      duration: sessionDuration,
      xp: sessionXP,
      messageCount: messages.length,
      timestamp: Date.now()
    })
    
    navigate('/scenes')
  }

  // 获取场景背景
  const getSceneBackground = () => {
    const backgrounds = {
      cafe: 'bg-gradient-to-br from-amber-900 via-orange-900 to-amber-950',
      airport: 'bg-gradient-to-br from-blue-900 via-slate-900 to-blue-950',
      restaurant: 'bg-gradient-to-br from-orange-900 via-red-900 to-orange-950',
      hotel: 'bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-950',
      office: 'bg-gradient-to-br from-slate-800 via-gray-900 to-slate-950',
      shopping: 'bg-gradient-to-br from-pink-900 via-rose-900 to-pink-950'
    }
    return backgrounds[sceneId] || 'bg-gradient-to-br from-gray-900 to-gray-950'
  }

  return (
    <div className={`min-h-screen ${getSceneBackground()} relative overflow-hidden`}>
      {/* 动态背景效果 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-coral-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-azure-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* 顶部导航栏 */}
      <div className="relative flex items-center justify-between p-4 bg-black bg-opacity-30 backdrop-blur-sm">
        <button
          onClick={handleExit}
          className="px-4 py-2 bg-bg-secondary hover:bg-gray-700 rounded-lg transition-colors text-gray-300"
        >
          ← 返回
        </button>
        
        <div className="text-center">
          <div className="flex items-center gap-2 justify-center">
            <span className="text-2xl">{scene.icon}</span>
            <h2 className="text-xl font-bold text-white">{scene.name}</h2>
          </div>
          <p className="text-sm text-gray-400">{scene.descriptionEn}</p>
        </div>

        <div className="flex items-center gap-2">
          {/* 连续打卡 */}
          <div className="px-3 py-1.5 bg-bg-secondary rounded-lg flex items-center gap-2">
            <span>🔥</span>
            <span className="text-orange-400 font-semibold">{streak}</span>
          </div>
          
          {/* XP 显示 */}
          <div className="px-3 py-1.5 bg-bg-secondary rounded-lg flex items-center gap-2">
            <span>⭐</span>
            <span className="text-yellow-400 font-semibold">{sessionXP} XP</span>
          </div>
          
          {/* 模式切换 */}
          <button
            onClick={() => setHintMode(hintMode === 'quick' ? 'deep' : 'quick')}
            className="px-3 py-2 bg-bg-secondary hover:bg-gray-700 rounded-lg transition-colors text-gray-300 text-sm"
            title={hintMode === 'quick' ? '切换到深度模式' : '切换到快捷模式'}
          >
            {hintMode === 'quick' ? '⚡ 快捷' : '🧠 深度'}
          </button>
        </div>
      </div>

      {/* 场景信息横幅 */}
      <div className="relative mx-4 mt-4 p-4 bg-bg-card bg-opacity-50 rounded-xl border border-bg-secondary">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">学习目标</p>
            <p className="text-white font-medium">{scene.objectives?.[0] || '练习口语'}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">难度</p>
            <div className="flex items-center gap-1">
              {[1, 2, 3].map(level => (
                <span 
                  key={level}
                  className={`w-2 h-2 rounded-full ${
                    level <= scene.difficulty 
                      ? level === 1 ? 'bg-green-500' : level === 2 ? 'bg-yellow-500' : 'bg-red-500'
                      : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 消息区域 */}
      <div className="relative max-w-4xl mx-auto px-4 py-6 pb-32">
        <div className="space-y-6">
          {messages.map((msg, index) => (
            <div key={index}>
              {msg.role === 'ai' ? (
                <AIMessage message={msg} />
              ) : (
                <UserMessage message={msg} />
              )}
            </div>
          ))}
          
          {isProcessing && <TypingIndicator />}
          
          {/* 实时转录 */}
          {transcript && (
            <div className="flex justify-end animate-fadeIn">
              <div className="max-w-[85%] bg-blue-600 bg-opacity-30 border border-blue-500/50 rounded-2xl rounded-tr-sm p-4">
                <p className="text-sm text-blue-300 mb-2">You (recording...)</p>
                <p className="text-blue-100 italic">{transcript}</p>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 提示浮层 */}
      {showHintOverlay && (
        <HintOverlay
          hintLevel={hintLevel}
          mode={hintMode}
          onNextLevel={handleNextHintLevel}
          onClose={handleCloseHint}
        />
      )}

      {/* 底部控制栏 */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-bg-dark via-bg-dark to-transparent">
        <div className="max-w-4xl mx-auto">
          {/* 状态指示 */}
          <div className="text-center mb-4">
            {speechStatus === 'listening' && (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/20 rounded-full">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-red-400 text-sm">正在聆听...</span>
              </div>
            )}
            {speechStatus === 'processing' && (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 rounded-full">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-blue-400 text-sm">正在处理...</span>
              </div>
            )}
          </div>
          
          {/* 录音按钮 */}
          <div className="flex items-center justify-center gap-6">
            <button
              onClick={handleRecordToggle}
              disabled={isProcessing}
              className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                isListening
                  ? 'bg-red-500 scale-110'
                  : isProcessing
                  ? 'bg-gray-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-coral-500 to-azure-400 hover:scale-105'
              } shadow-lg hover:shadow-coral-500/50`}
            >
              {isListening ? (
                <div className="w-8 h-8 bg-white rounded" />
              ) : (
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              )}
              
              {/* 录音波纹动画 */}
              {isListening && (
                <>
                  <div className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping" />
                  <div className="absolute inset-0 rounded-full border-2 border-red-300 animate-ping" style={{ animationDelay: '0.5s' }} />
                </>
              )}
            </button>
          </div>
          
          {/* 操作提示 */}
          <p className="text-center text-gray-500 text-sm mt-4">
            {isListening ? '正在录音... 说完松开' : '点击麦克风开始说话'}
          </p>
        </div>
      </div>
    </div>
  )
}