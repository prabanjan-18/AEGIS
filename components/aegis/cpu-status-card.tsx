"use client"

import { Cpu } from "lucide-react"

interface CPUStatusCardProps {
  cpuValue: number
  history: number[]
  isCritical: boolean
}

export function CPUStatusCard({ cpuValue, history, isCritical }: CPUStatusCardProps) {
  const getStatus = () => {
    if (cpuValue < 60) return { label: "NORMAL", color: "#00FF9C" }
    if (cpuValue <= 85) return { label: "ELEVATED", color: "#FFB800" }
    return { label: "CRITICAL", color: "#FF3B3B" }
  }

  const status = getStatus()
  
  // SVG arc calculation
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (cpuValue / 100) * circumference * 0.75 // 270 degree arc
  
  // Sparkline calculation
  const sparklineWidth = 160
  const sparklineHeight = 30
  const points = history.map((val, i) => {
    const x = (i / (history.length - 1)) * sparklineWidth
    const y = sparklineHeight - (val / 100) * sparklineHeight
    return `${x},${y}`
  }).join(' ')

  return (
    <div 
      className={`relative bg-[#1C2333] border border-[#2A3450] rounded-lg p-4 corner-bracket ${
        isCritical ? 'pulse-red' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Cpu className="w-4 h-4 text-[#00FF9C]" />
        <span className="font-mono text-xs text-[#6B7280] tracking-wider">CPU CORE LOAD</span>
      </div>
      
      {/* Circular Gauge */}
      <div className="flex justify-center mb-4">
        <div className="relative">
          <svg width="120" height="100" viewBox="0 0 120 100">
            {/* Background arc */}
            <path
              d="M 15 85 A 45 45 0 1 1 105 85"
              fill="none"
              stroke="#2A3450"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Animated arc */}
            <path
              d="M 15 85 A 45 45 0 1 1 105 85"
              fill="none"
              stroke={status.color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference * 0.75}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
            />
          </svg>
          {/* Center value */}
          <div className="absolute inset-0 flex items-center justify-center pt-2">
            <span 
              className="font-mono text-3xl font-bold value-flash"
              style={{ color: status.color }}
              key={cpuValue}
            >
              {cpuValue}%
            </span>
          </div>
        </div>
      </div>
      
      {/* Status Label */}
      <div className="flex justify-center mb-4">
        <span 
          className="font-mono text-xs px-3 py-1 rounded border"
          style={{ 
            color: status.color, 
            borderColor: status.color,
            backgroundColor: `${status.color}15`
          }}
        >
          {status.label}
        </span>
      </div>
      
      {/* Sparkline */}
      <div className="border-t border-dashed border-[#2A3450] pt-3">
        <span className="font-mono text-[10px] text-[#6B7280] block mb-1">LAST 10 READINGS</span>
        <svg width={sparklineWidth} height={sparklineHeight} className="w-full">
          <polyline
            points={points}
            fill="none"
            stroke={status.color}
            strokeWidth="1.5"
            className="transition-all duration-300"
          />
          {history.map((val, i) => (
            <circle
              key={i}
              cx={(i / (history.length - 1)) * sparklineWidth}
              cy={sparklineHeight - (val / 100) * sparklineHeight}
              r="2"
              fill={status.color}
            />
          ))}
        </svg>
      </div>
    </div>
  )
}
