"use client"

import { useEffect, useState, useRef } from "react"

interface NetworkNode {
  id: string
  label: string
  x: number
  y: number
  isAnomalous?: boolean
}

interface NetworkConnection {
  from: string
  to: string
  traffic: number
  isAnomalous?: boolean
}

interface NetworkVisualizationProps {
  alertState: boolean
  packetCount: number
  trafficHistory: number[]
  onNodeClick: (nodeId: string, nodeLabel: string) => void
}

const NODES: NetworkNode[] = [
  { id: "gateway", label: "GATEWAY", x: 50, y: 50 },
  { id: "dns", label: "DNS", x: 20, y: 30 },
  { id: "firewall", label: "FIREWALL", x: 80, y: 30 },
  { id: "server1", label: "192.168.1.1", x: 25, y: 70 },
  { id: "server2", label: "DB SERVER", x: 75, y: 70 },
  { id: "api", label: "API NODE", x: 50, y: 85 },
  { id: "external1", label: "EXTERNAL:443", x: 10, y: 50 },
  { id: "external2", label: "EXTERNAL:80", x: 90, y: 50 },
  { id: "client1", label: "CLIENT-01", x: 35, y: 15 },
  { id: "client2", label: "CLIENT-02", x: 65, y: 15 },
]

const CONNECTIONS: NetworkConnection[] = [
  { from: "gateway", to: "dns", traffic: 50 },
  { from: "gateway", to: "firewall", traffic: 70 },
  { from: "gateway", to: "server1", traffic: 40 },
  { from: "gateway", to: "server2", traffic: 60 },
  { from: "gateway", to: "api", traffic: 80 },
  { from: "dns", to: "client1", traffic: 30 },
  { from: "firewall", to: "client2", traffic: 45 },
  { from: "firewall", to: "external2", traffic: 55 },
  { from: "external1", to: "server1", traffic: 35 },
  { from: "server2", to: "api", traffic: 65 },
  { from: "external2", to: "server2", traffic: 50 },
]

export function NetworkVisualization({ 
  alertState, 
  packetCount, 
  trafficHistory,
  onNodeClick 
}: NetworkVisualizationProps) {
  const [animationKey, setAnimationKey] = useState(0)
  const svgRef = useRef<SVGSVGElement>(null)
  
  // Anomalous connections when in alert state
  const anomalousConnections = alertState ? ["external1-server1", "external2-server2"] : []
  const anomalousNodes = alertState ? ["external1", "server1"] : []
  
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationKey(prev => prev + 1)
    }, 3000)
    return () => clearInterval(interval)
  }, [])
  
  const getNodeById = (id: string) => NODES.find(n => n.id === id)
  
  // Traffic history area chart
  const historyWidth = 100
  const historyHeight = 40
  const historyPoints = trafficHistory.map((val, i) => {
    const x = (i / (trafficHistory.length - 1)) * historyWidth
    const y = historyHeight - (val / 100) * historyHeight
    return `${x},${y}`
  }).join(' ')
  const areaPath = `M0,${historyHeight} L${historyPoints} L${historyWidth},${historyHeight} Z`

  return (
    <div className="h-full flex flex-col bg-[#1C2333]/50 rounded-lg border border-[#2A3450] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-dashed border-[#2A3450]">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${alertState ? 'bg-[#FF3B3B] blink' : 'bg-[#00FF9C]'}`} />
          <span className="font-sans text-sm font-semibold tracking-wider text-[#E0E0E0]">LIVE NETWORK MAP</span>
        </div>
        <div className="font-mono text-xs text-[#6B7280]">
          Packets Monitored: <span className="text-[#00FF9C] value-flash" key={packetCount}>{packetCount.toLocaleString()}</span>
        </div>
      </div>
      
      {/* Network Graph */}
      <div className="flex-1 relative p-4">
        <svg 
          ref={svgRef}
          viewBox="0 0 100 100" 
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Glow filter for anomalous elements */}
            <filter id="glow-red" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <filter id="glow-green" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Connections */}
          {CONNECTIONS.map((conn, idx) => {
            const fromNode = getNodeById(conn.from)
            const toNode = getNodeById(conn.to)
            if (!fromNode || !toNode) return null
            
            const connectionId = `${conn.from}-${conn.to}`
            const isAnomalous = anomalousConnections.includes(connectionId)
            const color = isAnomalous ? "#FF3B3B" : "#00FF9C"
            const strokeWidth = 0.3 + (conn.traffic / 100) * 0.5
            
            const pathId = `path-${idx}`
            
            return (
              <g key={connectionId}>
                {/* Connection line */}
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={color}
                  strokeWidth={strokeWidth}
                  strokeOpacity={isAnomalous ? 0.8 : 0.4}
                  filter={isAnomalous ? "url(#glow-red)" : undefined}
                />
                
                {/* Path for animated dot */}
                <path
                  id={pathId}
                  d={`M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`}
                  fill="none"
                  stroke="transparent"
                />
                
                {/* Traveling dot */}
                <circle r="0.8" fill={color} filter="url(#glow-green)">
                  <animateMotion
                    dur={`${2 + Math.random()}s`}
                    repeatCount="indefinite"
                    key={animationKey}
                  >
                    <mpath href={`#${pathId}`} />
                  </animateMotion>
                </circle>
              </g>
            )
          })}
          
          {/* Nodes */}
          {NODES.map((node) => {
            const isAnomalous = anomalousNodes.includes(node.id)
            const color = isAnomalous ? "#FF3B3B" : "#00FF9C"
            
            return (
              <g 
                key={node.id} 
                className="cursor-pointer"
                onClick={() => onNodeClick(node.id, node.label)}
              >
                {/* Pulse ring for anomalous nodes */}
                {isAnomalous && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="4"
                    fill="none"
                    stroke="#FF3B3B"
                    strokeWidth="0.5"
                    className="pulse-ring"
                  />
                )}
                
                {/* Node circle */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="3"
                  fill="#1C2333"
                  stroke={color}
                  strokeWidth="0.5"
                  filter={isAnomalous ? "url(#glow-red)" : "url(#glow-green)"}
                />
                
                {/* Node label */}
                <text
                  x={node.x}
                  y={node.y + 6}
                  textAnchor="middle"
                  fill="#6B7280"
                  fontSize="2.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>
                
                {/* Anomaly badge */}
                {isAnomalous && (
                  <g>
                    <rect
                      x={node.x - 12}
                      y={node.y - 10}
                      width="24"
                      height="5"
                      rx="1"
                      fill="#FF3B3B"
                      fillOpacity="0.2"
                      stroke="#FF3B3B"
                      strokeWidth="0.2"
                    />
                    <text
                      x={node.x}
                      y={node.y - 6.5}
                      textAnchor="middle"
                      fill="#FF3B3B"
                      fontSize="2"
                      fontFamily="JetBrains Mono, monospace"
                      className="blink"
                    >
                      ⚠ UNUSUAL TRAFFIC
                    </text>
                  </g>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      
      {/* Traffic Timeline */}
      <div className="px-4 py-3 border-t border-dashed border-[#2A3450]">
        <span className="font-mono text-[10px] text-[#6B7280] block mb-2">TRAFFIC VOLUME (LAST 60s)</span>
        <svg viewBox={`0 0 ${historyWidth} ${historyHeight}`} className="w-full h-10">
          {/* Area fill */}
          <path
            d={areaPath}
            fill={alertState ? "url(#alert-gradient)" : "url(#normal-gradient)"}
          />
          {/* Line */}
          <polyline
            points={historyPoints}
            fill="none"
            stroke={alertState ? "#FF3B3B" : "#00FF9C"}
            strokeWidth="0.5"
          />
          {/* Gradients */}
          <defs>
            <linearGradient id="normal-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00FF9C" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#00FF9C" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="alert-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF3B3B" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FF3B3B" stopOpacity="0.05" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  )
}
