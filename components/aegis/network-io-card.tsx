"use client"

import { Wifi } from "lucide-react"

interface NetworkIOCardProps {
  inbound: number
  outbound: number
  maxThroughput: number
  inboundHistory: number[]
  outboundHistory: number[]
  anomalyDetected: boolean
}

export function NetworkIOCard({ 
  inbound, 
  outbound, 
  maxThroughput, 
  inboundHistory, 
  outboundHistory,
  anomalyDetected 
}: NetworkIOCardProps) {
  const inPercent = (inbound / maxThroughput) * 100
  const outPercent = (outbound / maxThroughput) * 100
  
  const getColor = () => {
    if (inPercent > 80 && outPercent > 80) return "#FF3B3B"
    if (inPercent > 80 || outPercent > 80) return "#FFB800"
    return "#00FF9C"
  }
  
  const color = getColor()
  
  // Sparkline calculation
  const sparklineWidth = 70
  const sparklineHeight = 20
  
  const getSparklinePoints = (history: number[]) => {
    return history.map((val, i) => {
      const x = (i / (history.length - 1)) * sparklineWidth
      const y = sparklineHeight - (val / maxThroughput) * sparklineHeight
      return `${x},${y}`
    }).join(' ')
  }

  return (
    <div className="relative bg-[#1C2333] border border-[#2A3450] rounded-lg p-4 corner-bracket">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Wifi className="w-4 h-4 text-[#00FF9C]" />
        <span className="font-mono text-xs text-[#6B7280] tracking-wider">NETWORK THROUGHPUT</span>
      </div>
      
      {/* Throughput Display */}
      <div className="text-center mb-4">
        <span 
          className="font-mono text-xl font-bold value-flash"
          style={{ color }}
          key={`${inbound}-${outbound}`}
        >
          {inbound} Mbps ↓ / {outbound} Mbps ↑
        </span>
      </div>
      
      {/* Bar Meters */}
      <div className="space-y-3 mb-4">
        {/* Inbound */}
        <div>
          <div className="flex justify-between mb-1">
            <span className="font-mono text-[10px] text-[#6B7280]">INBOUND</span>
            <span className="font-mono text-[10px]" style={{ color }}>{inbound} Mbps</span>
          </div>
          <div className="h-2 bg-[#2A3450] rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500"
              style={{ 
                width: `${Math.min(inPercent, 100)}%`,
                backgroundColor: color
              }}
            />
          </div>
        </div>
        
        {/* Outbound */}
        <div>
          <div className="flex justify-between mb-1">
            <span className="font-mono text-[10px] text-[#6B7280]">OUTBOUND</span>
            <span className="font-mono text-[10px]" style={{ color }}>{outbound} Mbps</span>
          </div>
          <div className="h-2 bg-[#2A3450] rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500"
              style={{ 
                width: `${Math.min(outPercent, 100)}%`,
                backgroundColor: color
              }}
            />
          </div>
        </div>
      </div>
      
      {/* Anomaly Badge */}
      {anomalyDetected && (
        <div className="flex justify-center mb-3">
          <span className="font-mono text-[10px] px-2 py-1 rounded bg-[#FF3B3B]/20 text-[#FF3B3B] border border-[#FF3B3B] blink">
            ⚠ ANOMALY DETECTED
          </span>
        </div>
      )}
      
      {/* Sparklines */}
      <div className="border-t border-dashed border-[#2A3450] pt-3">
        <span className="font-mono text-[10px] text-[#6B7280] block mb-2">TRAFFIC HISTORY</span>
        <div className="flex gap-4">
          <div className="flex-1">
            <span className="font-mono text-[8px] text-[#6B7280]">IN</span>
            <svg width={sparklineWidth} height={sparklineHeight} className="w-full">
              <polyline
                points={getSparklinePoints(inboundHistory)}
                fill="none"
                stroke={color}
                strokeWidth="1"
              />
            </svg>
          </div>
          <div className="flex-1">
            <span className="font-mono text-[8px] text-[#6B7280]">OUT</span>
            <svg width={sparklineWidth} height={sparklineHeight} className="w-full">
              <polyline
                points={getSparklinePoints(outboundHistory)}
                fill="none"
                stroke={color}
                strokeWidth="1"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
