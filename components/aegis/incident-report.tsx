"use client"

import { useState } from "react"
import { Shield, X } from "lucide-react"

interface IncidentReportProps {
  isOpen: boolean
  onClose: () => void
  nodeId: string
  nodeLabel: string
  cpuValue: number
  networkInbound: number
  networkOutbound: number
  alertState: boolean
}

const ANOMALY_TYPES = [
  "Unusual Outbound Traffic",
  "CPU Spike",
  "Port Scan Detected",
  "Data Exfiltration Attempt",
  "DDoS Pattern"
]

export function IncidentReport({
  isOpen,
  onClose,
  nodeId,
  nodeLabel,
  cpuValue,
  networkInbound,
  networkOutbound,
  alertState
}: IncidentReportProps) {
  const [analystId, setAnalystId] = useState("")
  const [observedBehavior, setObservedBehavior] = useState("")
  const [recommendedAction, setRecommendedAction] = useState("")
  const [anomalyType, setAnomalyType] = useState(ANOMALY_TYPES[0])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  
  const reportId = `INC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19)
  
  const getSeverity = () => {
    if (cpuValue > 85 || alertState) return { label: "CRITICAL", color: "#FF3B3B" }
    if (cpuValue > 70) return { label: "HIGH", color: "#FFB800" }
    if (cpuValue > 50) return { label: "MEDIUM", color: "#FFB800" }
    return { label: "LOW", color: "#00FF9C" }
  }
  
  const severity = getSeverity()
  
  const handleSubmit = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmitSuccess(true)
      setTimeout(() => {
        setSubmitSuccess(false)
        setAnalystId("")
        setObservedBehavior("")
        setRecommendedAction("")
        onClose()
      }, 2000)
    }, 500)
  }

  if (!isOpen) {
    return (
      <div className="h-full flex items-center justify-center bg-[#1C2333]/30 rounded-lg border border-dashed border-[#2A3450]">
        <span className="font-mono text-xs text-[#6B7280] text-center px-4">
          NO ACTIVE INCIDENTS<br />SYSTEM NOMINAL
        </span>
      </div>
    )
  }

  return (
    <div className={`h-full flex flex-col bg-[#1C2333] rounded-lg border border-[#2A3450] overflow-hidden ${isOpen ? 'slide-in-right' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2A3450]">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#00FF9C]" />
          <span className="font-sans text-sm font-semibold tracking-wider text-[#E0E0E0]">INCIDENT REPORT</span>
        </div>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-[#2A3450] rounded transition-colors"
        >
          <X className="w-4 h-4 text-[#6B7280]" />
        </button>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {submitSuccess ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="font-mono text-[#00FF9C] text-sm mb-2">✓ REPORT FILED</div>
              <div className="font-mono text-xs text-[#6B7280]">{reportId} LOGGED TO SIEM</div>
            </div>
          </div>
        ) : (
          <>
            {/* Auto-populated fields */}
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-[#6B7280] block">REPORT ID</label>
                <div className="font-mono text-xs text-[#00FF9C] bg-[#0A0E17] px-3 py-2 rounded border border-[#2A3450]">
                  {reportId}
                </div>
              </div>
              
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-[#6B7280] block">TIMESTAMP</label>
                <div className="font-mono text-xs text-[#E0E0E0] bg-[#0A0E17] px-3 py-2 rounded border border-[#2A3450]">
                  {timestamp}
                </div>
              </div>
              
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-[#6B7280] block">AFFECTED NODE</label>
                <div className="font-mono text-xs text-[#FFB800] bg-[#0A0E17] px-3 py-2 rounded border border-[#2A3450]">
                  {nodeLabel} ({nodeId})
                </div>
              </div>
              
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-[#6B7280] block">ANOMALY TYPE</label>
                <select 
                  value={anomalyType}
                  onChange={(e) => setAnomalyType(e.target.value)}
                  className="w-full font-mono text-xs text-[#E0E0E0] bg-[#0A0E17] px-3 py-2 rounded border border-[#2A3450] focus:border-[#00FF9C] focus:outline-none"
                >
                  {ANOMALY_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-[#6B7280] block">SEVERITY LEVEL</label>
                <div 
                  className="font-mono text-xs px-3 py-2 rounded border inline-block"
                  style={{ 
                    color: severity.color, 
                    borderColor: severity.color,
                    backgroundColor: `${severity.color}15`
                  }}
                >
                  {severity.label}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-mono text-[10px] text-[#6B7280] block">CPU AT INCIDENT</label>
                  <div className="font-mono text-xs text-[#E0E0E0] bg-[#0A0E17] px-3 py-2 rounded border border-[#2A3450]">
                    {cpuValue}%
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-mono text-[10px] text-[#6B7280] block">NETWORK I/O</label>
                  <div className="font-mono text-xs text-[#E0E0E0] bg-[#0A0E17] px-3 py-2 rounded border border-[#2A3450]">
                    {networkInbound}↓/{networkOutbound}↑
                  </div>
                </div>
              </div>
            </div>
            
            {/* Divider */}
            <div className="border-t border-dashed border-[#2A3450]" />
            
            {/* Analyst input fields */}
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-[#6B7280] block">ANALYST ID</label>
                <input 
                  type="text"
                  value={analystId}
                  onChange={(e) => setAnalystId(e.target.value)}
                  placeholder="Enter analyst ID..."
                  className="w-full font-mono text-xs text-[#E0E0E0] bg-[#0A0E17] px-3 py-2 rounded border border-[#2A3450] focus:border-[#00FF9C] focus:outline-none placeholder:text-[#4B5563]"
                />
              </div>
              
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-[#6B7280] block">OBSERVED BEHAVIOR</label>
                <textarea 
                  value={observedBehavior}
                  onChange={(e) => setObservedBehavior(e.target.value)}
                  placeholder="Describe what was observed during the incident window..."
                  rows={3}
                  className="w-full font-mono text-xs text-[#E0E0E0] bg-[#0A0E17] px-3 py-2 rounded border border-[#2A3450] focus:border-[#00FF9C] focus:outline-none placeholder:text-[#4B5563] resize-none"
                />
              </div>
              
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-[#6B7280] block">RECOMMENDED ACTION</label>
                <textarea 
                  value={recommendedAction}
                  onChange={(e) => setRecommendedAction(e.target.value)}
                  placeholder="Isolate node / Escalate to Tier 2 / Monitor and log..."
                  rows={3}
                  className="w-full font-mono text-xs text-[#E0E0E0] bg-[#0A0E17] px-3 py-2 rounded border border-[#2A3450] focus:border-[#00FF9C] focus:outline-none placeholder:text-[#4B5563] resize-none"
                />
              </div>
            </div>
          </>
        )}
      </div>
      
      {/* Submit button */}
      {!submitSuccess && (
        <div className="p-4 border-t border-[#2A3450]">
          <button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="relative w-full font-mono text-xs font-semibold text-[#0A0E17] bg-[#00FF9C] py-3 rounded hover:bg-[#00FF9C]/90 transition-colors overflow-hidden scan-hover disabled:opacity-50"
          >
            {isSubmitting ? "PROCESSING..." : "GENERATE REPORT"}
          </button>
        </div>
      )}
    </div>
  )
}
