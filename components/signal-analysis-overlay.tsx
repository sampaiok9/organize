"use client"

import { useState, useEffect } from "react"

interface SignalAnalysisOverlayProps {
  isVisible: boolean
  onComplete?: () => void
}

const analysisTexts = [
  "Analisando o mercado...",
  "Processando dados em tempo real...",
  "Validando oportunidade...",
  "Gerando sinal de alta probabilidade...",
]

export function SignalAnalysisOverlay({ isVisible, onComplete }: SignalAnalysisOverlayProps) {
  const [textIndex, setTextIndex] = useState(0)

  useEffect(() => {
    if (!isVisible) return

    // Text rotation interval
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % analysisTexts.length)
    }, 1200)

    // 15 second timeout to hide overlay and call onComplete
    const timeout = setTimeout(() => {
      onComplete?.()
    }, 15000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [isVisible, onComplete])

  if (!isVisible) return null

  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#1a2332]/20 via-[#1a2332]/60 to-[#1a2332]/90 backdrop-blur-sm flex items-center justify-center z-10 pointer-events-auto rounded-lg">
      <div className="relative flex flex-col items-center justify-center gap-6 w-full px-4">
        {/* Animated Digital Brain */}
        <div className="relative w-32 h-32 md:w-48 md:h-48">
          {/* Outer glow ring */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-blue-500/30 blur-3xl animate-pulse" />

          {/* Brain SVG with neural lines animation */}
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full relative z-10"
          >
            {/* Neural network background */}
            <defs>
              <style>{`
                @keyframes pulse-glow {
                  0%, 100% { opacity: 0.4; }
                  50% { opacity: 1; }
                }
                @keyframes flow-line {
                  0% { stroke-dashoffset: 0; }
                  100% { stroke-dashoffset: -20; }
                }
                .neural-line {
                  stroke: url(#gradientLine);
                  stroke-width: 2;
                  stroke-dasharray: 5, 5;
                  animation: flow-line 2s linear infinite;
                  opacity: 0.7;
                }
                .neural-line-alt {
                  stroke: url(#gradientLineAlt);
                  stroke-width: 2;
                  stroke-dasharray: 5, 5;
                  animation: flow-line 2s linear infinite reverse;
                  opacity: 0.6;
                }
                .brain-circle {
                  animation: pulse-glow 2s ease-in-out infinite;
                }
              `}</style>
              <linearGradient id="gradientLine" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#a855f7" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="gradientLineAlt" x1="100%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.4" />
              </linearGradient>
            </defs>

            {/* Central brain circle */}
            <circle cx="100" cy="100" r="40" fill="#1e3a8a" className="brain-circle" />

            {/* Neural lines radiating outward */}
            <line x1="100" y1="100" x2="100" y2="20" className="neural-line" />
            <line x1="100" y1="100" x2="170" y2="70" className="neural-line-alt" />
            <line x1="100" y1="100" x2="150" y2="160" className="neural-line" />
            <line x1="100" y1="100" x2="50" y2="160" className="neural-line-alt" />
            <line x1="100" y1="100" x2="30" y2="70" className="neural-line" />
            <line x1="100" y1="100" x2="100" y2="180" className="neural-line-alt" />

            {/* Connection nodes */}
            <circle cx="100" cy="20" r="5" fill="#60a5fa" opacity="0.8" />
            <circle cx="170" cy="70" r="5" fill="#a855f7" opacity="0.8" />
            <circle cx="150" cy="160" r="5" fill="#60a5fa" opacity="0.8" />
            <circle cx="50" cy="160" r="5" fill="#a855f7" opacity="0.8" />
            <circle cx="30" cy="70" r="5" fill="#60a5fa" opacity="0.8" />
            <circle cx="100" cy="180" r="5" fill="#a855f7" opacity="0.8" />

            {/* Central brain glow */}
            <circle cx="100" cy="100" r="40" fill="none" stroke="#60a5fa" strokeWidth="1" opacity="0.5" />
            <circle cx="100" cy="100" r="45" fill="none" stroke="#a855f7" strokeWidth="1" opacity="0.3" />
          </svg>

          {/* Particle effect around brain */}
          <div className="absolute inset-0">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-blue-400 rounded-full"
                style={{
                  left: `${50 + 40 * Math.cos((i * 2 * Math.PI) / 5)}%`,
                  top: `${50 + 40 * Math.sin((i * 2 * Math.PI) / 5)}%`,
                  animation: `orbit 3s linear infinite`,
                  animationDelay: `${i * 0.6}s`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Analyzing text */}
        <div className="text-center">
          <p className="text-lg md:text-xl font-semibold text-white mb-2 h-8">
            {analysisTexts[textIndex]}
          </p>
          <p className="text-sm text-gray-400">
            Isso pode levar alguns segundos
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"
              style={{ animationDelay: `${i * 0.3}s` }}
            />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes orbit {
          0% {
            transform: rotate(0deg) translateX(50px) rotate(0deg);
            opacity: 0.4;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: rotate(360deg) translateX(50px) rotate(-360deg);
            opacity: 0.4;
          }
        }
      `}</style>
    </div>
  )
}
