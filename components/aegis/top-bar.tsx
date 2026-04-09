"use client"

import { useEffect, useState } from "react"

interface TopBarProps {
  alertState: boolean
}

export function TopBar({ alertState }: TopBarProps) {
  const [time, setTime] = useState(new Date())
  
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    })
  }
  
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    }).toUpperCase()
  }

  return (
    <div className="flex items-center justify-between px-6 py-3 border-b border-[#2A3450] bg-[#0A0E17]">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <span className="font-sans text-xl font-bold tracking-[0.3em] text-[#00FF9C]">
          AEGIS
        </span>
        <span className="hidden sm:block font-mono text-[10px] text-[#6B7280] border-l border-[#2A3450] pl-3">
          v1.0.0
        </span>
      </div>
      
      {/* Center tagline */}
      <div className="hidden md:block">
        <span className="font-mono text-xs text-[#6B7280] tracking-wider">
          CYBER THREAT OPERATIONS STATION
        </span>
      </div>
      
      {/* Right side - Clock and Status */}
      <div className="flex items-center gap-4">
        {/* Clock */}
        <div className="text-right">
          <div className="font-mono text-sm text-[#E0E0E0]">{formatTime(time)}</div>
          <div className="font-mono text-[10px] text-[#6B7280]">{formatDate(time)}</div>
        </div>
        
        {/* Status pill */}
        <div 
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
            alertState 
              ? 'bg-[#FF3B3B]/10 border-[#FF3B3B] text-[#FF3B3B]' 
              : 'bg-[#00FF9C]/10 border-[#00FF9C] text-[#00FF9C]'
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${alertState ? 'bg-[#FF3B3B] blink' : 'bg-[#00FF9C]'}`} />
          <span className="font-mono text-[10px] font-semibold tracking-wider">
            {alertState ? 'ALERT' : 'NOMINAL'}
          </span>
        </div>
      </div>
    </div>
  )
}
