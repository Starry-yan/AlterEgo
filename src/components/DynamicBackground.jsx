import { useEffect, useRef, useState } from 'react'

export default function DynamicBackground({ children, gradientType = 'hero' }) {
  const canvasRef = useRef(null)
  const [particles, setParticles] = useState([])

  useEffect(() => {
    // 生成粒子
    const newParticles = Array.from({ length: 50 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
      opacity: Math.random() * 0.5 + 0.2,
    }))
    setParticles(newParticles)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    let animationId

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particles.forEach((particle) => {
        // 更新位置
        particle.x += particle.speedX
        particle.y += particle.speedY

        // 边界检查
        if (particle.x < 0) particle.x = canvas.width
        if (particle.x > canvas.width) particle.x = 0
        if (particle.y < 0) particle.y = canvas.height
        if (particle.y > canvas.height) particle.y = 0

        // 绘制粒子
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`
        ctx.fill()
      })

      animationId = requestAnimationFrame(animate)
    }

    animate()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
    }
  }, [particles])

  const getGradientClass = () => {
    switch (gradientType) {
      case 'hero':
        return 'bg-gradient-hero'
      case 'coral':
        return 'bg-gradient-to-br from-coral-500 via-orange-400 to-azure-400'
      case 'sky':
        return 'bg-gradient-to-br from-sky-400 via-blue-500 to-purple-600'
      case 'dark':
        return 'bg-gradient-to-br from-bg-dark via-bg-primary to-bg-secondary'
      default:
        return 'bg-gradient-hero'
    }
  }

  return (
    <div className={`relative min-h-screen overflow-hidden ${getGradientClass()} animate-gradient`}>
      {/* 粒子画布 */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none opacity-30"
      />
      
      {/* 渐变遮罩 */}
      <div className="absolute inset-0 bg-black bg-opacity-20" />
      
      {/* 内容 */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}