import { Link } from 'react-router-dom'
import DynamicBackground from '../components/DynamicBackground'

export default function Home() {
  const features = [
    {
      icon: '🎭',
      title: '理想自我投射',
      description: '创建你向往的形象，在安全的心理环境下练习',
      color: 'from-coral-500 to-orange-500'
    },
    {
      icon: '🌍',
      title: '沉浸式场景',
      description: '咖啡厅、机场、会议室，真实场景实战练习',
      color: 'from-azure-400 to-sky-500'
    },
    {
      icon: '🧠',
      title: '思维矫正',
      description: '切断中译英思维，建立英语直觉反应',
      color: 'from-deep-purple to-purple-600'
    },
    {
      icon: '🎮',
      title: '游戏化学习',
      description: '像玩游戏一样学英语，成就系统激励持续进步',
      color: 'from-vibrant-yellow to-orange-400'
    },
    {
      icon: '💬',
      title: 'AI 伙伴陪练',
      description: '智能对话伙伴，重述法隐性纠错',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: '🚀',
      title: '渐进式社交',
      description: '从 AI 到真人，层层脱敏突破舒适区',
      color: 'from-green-400 to-teal-500'
    }
  ]

  const stats = [
    { value: '6+', label: '真实场景' },
    { value: '∞', label: '无限练习' },
    { value: '24/7', label: '随时学习' }
  ]

  return (
    <DynamicBackground gradientType="hero">
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4 py-12">
        {/* Hero Section */}
        <div className="animate-slide-up max-w-4xl">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full mb-6">
            <span className="text-vibrant-yellow text-xl mr-2">✨</span>
            <span className="text-white font-medium">英语版的《模拟人生》</span>
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white drop-shadow-lg">
            Alter Ego
            <span className="block text-2xl md:text-3xl mt-2 text-white text-opacity-90">
              重塑你的英语第二自我
            </span>
          </h1>

          {/* Tagline */}
          <p className="text-xl md:text-2xl text-white text-opacity-90 mb-4 max-w-2xl mx-auto">
            披着马甲的英语世界，允许犯错的乌托邦
          </p>

          {/* Description */}
          <p className="text-lg text-white text-opacity-75 mb-8 max-w-2xl mx-auto">
            从"不敢开口"到"流利表达"，在安全的心理环境下，通过大量模拟实战，把英语变成一种本能
          </p>

          {/* Stats */}
          <div className="flex justify-center gap-8 mb-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white">{stat.value}</div>
                <div className="text-sm text-white text-opacity-70">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/avatar"
              className="group px-8 py-4 bg-white text-gradient-hero rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <span>开始创建你的形象</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <Link
              to="/scenes"
              className="px-8 py-4 border-2 border-white border-opacity-50 rounded-full font-semibold text-lg hover:bg-white hover:bg-opacity-10 transition-all backdrop-blur-sm"
            >
              浏览场景
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl px-4">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group p-6 bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl border border-white border-opacity-20 hover:border-opacity-40 transition-all transform hover:scale-105 hover:shadow-xl animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Icon with gradient background */}
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform`}>
                {feature.icon}
              </div>
              
              <h3 className="text-xl font-semibold text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-white text-opacity-70">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 animate-fade-in">
          <p className="text-white text-opacity-70 mb-4">
            准备好了吗？开始你的英语之旅
          </p>
          <Link
            to="/avatar"
            className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-coral-500 to-azure-400 rounded-full font-semibold text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105 animate-glow"
          >
            <span>立即开始</span>
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
    </DynamicBackground>
  )
}