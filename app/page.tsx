'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { GiTwoCoins, GiSwordman, GiCrystalBall, GiPadlock, GiShoppingCart, GiPodiumWinner, GiHelp } from 'react-icons/gi'
import { FiHome, FiMenu, FiX, FiCpu } from 'react-icons/fi'

import LandingSection from './sections/LandingSection'
import DashboardSection from './sections/DashboardSection'
import MintSection from './sections/MintSection'
import InventorySection from './sections/InventorySection'
import StakingSection from './sections/StakingSection'
import MarketplaceSection from './sections/MarketplaceSection'
import LeaderboardSection from './sections/LeaderboardSection'
import HelpSection from './sections/HelpSection'

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

interface InventoryNFT {
  id: number
  name: string
  rarity: string
  power: number
  speed: number
  luck: number
  multiplier: number
}

interface StakedNFT extends InventoryNFT {
  stakedAt: number
  accrued: number
  cooldownEnd: number
}

const INITIAL_NFTS: InventoryNFT[] = [
  { id: 1, name: 'Cyber Ronin', rarity: 'Epic', power: 78, speed: 82, luck: 71, multiplier: 1.7 },
  { id: 2, name: 'Neon Phantom', rarity: 'Rare', power: 62, speed: 68, luck: 55, multiplier: 1.3 },
  { id: 3, name: 'Void Walker', rarity: 'Legendary', power: 92, speed: 88, luck: 95, multiplier: 2.4 },
  { id: 4, name: 'Chrome Serpent', rarity: 'Common', power: 45, speed: 40, luck: 50, multiplier: 1.1 },
  { id: 5, name: 'Pixel Samurai', rarity: 'Rare', power: 65, speed: 70, luck: 60, multiplier: 1.4 },
  { id: 6, name: 'Data Wraith', rarity: 'Epic', power: 80, speed: 75, luck: 78, multiplier: 1.8 },
]

function getInitialStaked(): StakedNFT[] {
  const now = Date.now()
  return [
    { id: 7, name: 'Quantum Fox', rarity: 'Rare', power: 60, speed: 72, luck: 58, multiplier: 1.3, stakedAt: now - 30000, accrued: 5, cooldownEnd: now - 5000 },
    { id: 8, name: 'Ghost Protocol', rarity: 'Epic', power: 85, speed: 80, luck: 82, multiplier: 1.9, stakedAt: now - 45000, accrued: 12, cooldownEnd: now + 30000 },
  ]
}

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-5 h-5" /> },
  { key: 'mint', label: 'Mint', icon: <GiCrystalBall className="w-5 h-5" /> },
  { key: 'inventory', label: 'Inventory', icon: <GiSwordman className="w-5 h-5" /> },
  { key: 'staking', label: 'Staking', icon: <GiPadlock className="w-5 h-5" /> },
  { key: 'marketplace', label: 'Marketplace', icon: <GiShoppingCart className="w-5 h-5" /> },
  { key: 'leaderboard', label: 'Leaderboard', icon: <GiPodiumWinner className="w-5 h-5" /> },
  { key: 'help', label: 'Help', icon: <GiHelp className="w-5 h-5" /> },
]

const AGENTS = [
  { id: '69a28e47dd5a942ec2a6e6cb', name: 'Strategy Advisor', purpose: 'Game strategy tips & earning optimization' },
  { id: '69a28e48dd5a942ec2a6e6cd', name: 'Contract Advisor', purpose: 'Smart contract help & security guidance' },
  { id: '69a28e4800b22915dd81e1cd', name: 'Leaderboard Analyst', purpose: 'Rank analysis & climbing strategies' },
]

export default function Page() {
  const [connected, setConnected] = useState(false)
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [tokens, setTokens] = useState(1250)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const [inventory, setInventory] = useState<InventoryNFT[]>(INITIAL_NFTS)
  const [mintedNFTs, setMintedNFTs] = useState<InventoryNFT[]>([])
  const [stakedAvailable, setStagedAvailable] = useState<InventoryNFT[]>([])
  const [stakedNFTs, setStakedNFTs] = useState<StakedNFT[]>(() => getInitialStaked())

  useEffect(() => {
    setStagedAvailable(inventory)
  }, [inventory])

  const activeBoosts = stakedNFTs.map(n => ({ name: n.name, rarity: n.rarity, multiplier: n.multiplier }))

  const handleConnect = () => setConnected(true)

  if (!connected) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-background text-foreground">
          <LandingSection onConnect={handleConnect} />
        </div>
      </ErrorBoundary>
    )
  }

  const renderSection = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardSection tokens={tokens} setTokens={setTokens} onNavigate={setCurrentPage} activeNFTs={activeBoosts} setActiveAgent={setActiveAgentId} />
      case 'mint':
        return <MintSection tokens={tokens} setTokens={setTokens} mintedNFTs={mintedNFTs} setMintedNFTs={(val) => { setMintedNFTs(val); if (typeof val === 'function') { const updated = val(mintedNFTs); if (Array.isArray(updated) && updated.length > mintedNFTs.length) { const newest = updated[0]; if (newest) setInventory(prev => [...prev, newest]); } } }} />
      case 'inventory':
        return <InventorySection inventory={inventory} setInventory={setInventory} />
      case 'staking':
        return <StakingSection available={stakedAvailable} staked={stakedNFTs} setAvailable={(val) => { if (typeof val === 'function') { setStagedAvailable(val); setInventory(val); } else { setStagedAvailable(val); setInventory(val); } }} setStaked={setStakedNFTs} tokens={tokens} setTokens={setTokens} />
      case 'marketplace':
        return <MarketplaceSection tokens={tokens} setTokens={setTokens} inventory={inventory} setInventory={setInventory} />
      case 'leaderboard':
        return <LeaderboardSection setActiveAgent={setActiveAgentId} />
      case 'help':
        return <HelpSection setActiveAgent={setActiveAgentId} />
      default:
        return <DashboardSection tokens={tokens} setTokens={setTokens} onNavigate={setCurrentPage} activeNFTs={activeBoosts} setActiveAgent={setActiveAgentId} />
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <header className="sticky top-0 z-50 border-b border-border/30 bg-card/90 backdrop-blur-xl shadow-[0_0_15px_rgba(0,255,255,0.1)]">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" className="lg:hidden text-foreground" onClick={() => setSidebarOpen(!sidebarOpen)}>
                {sidebarOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
              </Button>
              <h1 className="text-xl font-bold font-mono text-primary drop-shadow-[0_0_10px_rgba(0,255,255,0.5)] tracking-wider cursor-pointer" onClick={() => setCurrentPage('dashboard')}>
                ChainQuest
              </h1>
            </div>

            <div className="hidden md:flex items-center gap-4">
              {NAV_ITEMS.slice(0, 4).map(item => (
                <Button key={item.key} variant="ghost" size="sm" onClick={() => setCurrentPage(item.key)} className={`text-xs ${currentPage === item.key ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'}`}>
                  {item.label}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-muted/50 rounded px-3 py-1.5 border border-border/20">
                <GiTwoCoins className="w-4 h-4 text-accent" />
                <span className="font-mono font-bold text-accent text-sm">{tokens.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground">CQT</span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 bg-muted/50 rounded px-3 py-1.5 border border-border/20">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="font-mono text-xs text-foreground">0x7a3B...9f2E</span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-56 lg:w-48 bg-card/95 backdrop-blur-xl border-r border-border/30 pt-16 lg:pt-0 transition-transform duration-300`}>
            <ScrollArea className="h-full">
              <nav className="p-3 space-y-1">
                {NAV_ITEMS.map(item => (
                  <button
                    key={item.key}
                    onClick={() => { setCurrentPage(item.key); setSidebarOpen(false) }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-all duration-200 ${currentPage === item.key ? 'bg-primary/15 text-primary shadow-[0_0_8px_rgba(0,255,255,0.15)]' : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'}`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>

              <div className="p-3 mt-4 border-t border-border/20">
                <div className="flex items-center gap-2 mb-2">
                  <FiCpu className="w-4 h-4 text-primary" />
                  <span className="text-xs font-semibold text-foreground">AI Agents</span>
                </div>
                <div className="space-y-2">
                  {AGENTS.map(agent => (
                    <div key={agent.id} className="flex items-start gap-2 text-xs">
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${activeAgentId === agent.id ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground/40'}`} />
                      <div>
                        <p className="text-foreground/80 font-medium">{agent.name}</p>
                        <p className="text-muted-foreground/60 text-[10px]">{agent.purpose}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </aside>

          {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

          <main className="flex-1 overflow-y-auto">
            {renderSection()}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
