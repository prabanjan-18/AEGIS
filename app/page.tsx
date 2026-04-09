"use client"

import { useEffect, useState, useCallback } from "react"
import { TopBar } from "@/components/aegis/top-bar"
import { CPUStatusCard } from "@/components/aegis/cpu-status-card"
import { NetworkIOCard } from "@/components/aegis/network-io-card"
import { NetworkVisualization } from "@/components/aegis/network-visualization"
import { IncidentReport } from "@/components/aegis/incident-report"

export default function AegisPage() {
  // CPU state
  const [cpuValue, setCpuValue] = useState(45)
  const [cpuHistory, setCpuHistory] = useState<number[]>([40, 42, 45, 43, 48, 52, 49, 46, 44, 45])
  
  // Network state
  const [networkInbound, setNetworkInbound] = useState(85)
  const [networkOutbound, setNetworkOutbound] = useState(32)
  const [inboundHistory, setInboundHistory] = useState<number[]>([70, 75, 80, 78, 82, 85, 83, 80, 82, 85])
  const [outboundHistory, setOutboundHistory] = useState<number[]>([25, 28, 30, 32, 29, 31, 33, 30, 31, 32])
  const maxThroughput = 200
  
  // Traffic visualization state
  const [packetCount, setPacketCount] = useState(48291)
  const [trafficHistory, setTrafficHistory] = useState<number[]>(
    Array(60).fill(0).map(() => 30 + Math.random() * 30)
  )
  
  // Alert state - derived from CPU and network values
  const [alertState, setAlertState] = useState(false)
  const anomalyDetected = (networkInbound / maxThroughput) > 0.8 || (networkOutbound / maxThroughput) > 0.8
  
  // Incident report state
  const [reportOpen, setReportOpen] = useState(false)
  const [selectedNode, setSelectedNode] = useState({ id: "", label: "" })
  
  // Update alert state based on metrics
  useEffect(() => {
    const isCritical = cpuValue > 85 || anomalyDetected
    setAlertState(isCritical)
  }, [cpuValue, anomalyDetected])
  
  // Simulate fluctuating values
  useEffect(() => {
    const interval = setInterval(() => {
      // CPU simulation - occasionally spike to critical
      setCpuValue(prev => {
        const change = (Math.random() - 0.5) * 15
        const newValue = Math.max(20, Math.min(98, prev + change))
        // Occasionally force a spike
        if (Math.random() < 0.1) {
          return Math.min(98, prev + 25)
        }
        return Math.round(newValue)
      })
      
      setCpuHistory(prev => {
        const newHistory = [...prev.slice(1), cpuValue]
        return newHistory
      })
      
      // Network simulation
      setNetworkInbound(prev => {
        const change = (Math.random() - 0.5) * 30
        const newValue = Math.max(40, Math.min(190, prev + change))
        // Occasionally spike
        if (Math.random() < 0.08) {
          return Math.min(190, prev + 50)
        }
        return Math.round(newValue)
      })
      
      setNetworkOutbound(prev => {
        const change = (Math.random() - 0.5) * 20
        const newValue = Math.max(15, Math.min(150, prev + change))
        return Math.round(newValue)
      })
      
      setInboundHistory(prev => [...prev.slice(1), networkInbound])
      setOutboundHistory(prev => [...prev.slice(1), networkOutbound])
      
      // Traffic history
      setTrafficHistory(prev => {
        const newValue = alertState 
          ? 50 + Math.random() * 50 
          : 30 + Math.random() * 30
        return [...prev.slice(1), newValue]
      })
      
    }, 1500)
    
    return () => clearInterval(interval)
  }, [cpuValue, networkInbound, networkOutbound, alertState])
  
  // Packet counter
  useEffect(() => {
    const interval = setInterval(() => {
      setPacketCount(prev => prev + Math.floor(Math.random() * 100) + 50)
    }, 1000)
    return () => clearInterval(interval)
  }, [])
  
  // Handle node click from network visualization
  const handleNodeClick = useCallback((nodeId: string, nodeLabel: string) => {
    setSelectedNode({ id: nodeId, label: nodeLabel })
    setReportOpen(true)
  }, [])
  
  const handleCloseReport = useCallback(() => {
    setReportOpen(false)
  }, [])

  return (
    <div 
      className="h-screen w-screen overflow-hidden flex flex-col"
      style={{
        background: 'radial-gradient(ellipse at center, #0D1321 0%, #0A0E17 70%)'
      }}
    >
      {/* Scanline overlay */}
      <div className="scanline-overlay" />
      
      {/* Top bar */}
      <TopBar alertState={alertState} />
      
      {/* Main content - Three zone layout */}
      <div className="flex-1 flex gap-4 p-4 min-h-0">
        {/* Left Column - Status Cards (25%) */}
        <div className="w-1/4 flex flex-col gap-4 min-w-[250px]">
          <CPUStatusCard 
            cpuValue={cpuValue}
            history={cpuHistory}
            isCritical={cpuValue > 85}
          />
          <NetworkIOCard 
            inbound={networkInbound}
            outbound={networkOutbound}
            maxThroughput={maxThroughput}
            inboundHistory={inboundHistory}
            outboundHistory={outboundHistory}
            anomalyDetected={anomalyDetected}
          />
        </div>
        
        {/* Center Panel - Network Visualization (50%) */}
        <div className="flex-1 min-w-[400px]">
          <NetworkVisualization 
            alertState={alertState}
            packetCount={packetCount}
            trafficHistory={trafficHistory}
            onNodeClick={handleNodeClick}
          />
        </div>
        
        {/* Right Drawer - Incident Report (25%) */}
        <div className="w-1/4 min-w-[280px]">
          <IncidentReport 
            isOpen={reportOpen}
            onClose={handleCloseReport}
            nodeId={selectedNode.id}
            nodeLabel={selectedNode.label}
            cpuValue={cpuValue}
            networkInbound={networkInbound}
            networkOutbound={networkOutbound}
            alertState={alertState}
          />
        </div>
      </div>
    </div>
  )
}
