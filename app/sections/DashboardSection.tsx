'use client'

import React, { useState, useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { callAIAgent } from '@/lib/aiAgent'
import { GiTwoCoins, GiSwordman, GiCrystalBall, GiLightningTrio, GiRank3 } from 'react-icons/gi'
import { HiOutlineLightBulb, HiOutlinePaperAirplane } from 'react-icons/hi2'
import { FiZap, FiTarget, FiTrendingUp } from 'react-icons/fi'

const STRATEGY_AGENT_ID = '69a28e47dd5a942ec2a6e6cb'

interface NFTItem {
  name: string
  rarity: string
  multiplier: number
}

interface DashboardSectionProps {
  tokens: number
  setTokens: React.Dispatch<React.SetStateAction<number>>
  onNavigate: (page: string) => void
  activeNFTs: NFTItem[]
  setActiveAgent: (id: string | null) => void
}

interface StrategyResponse {
  strategy_overview?: string
  earning_tips?: string[]
  nft_recommendations?: string[]
  staking_advice?: string
  leaderboard_strategy?: string
  priority_actions?: string[]
}

export default function DashboardSection({ tokens, setTokens, onNavigate, activeNFTs, setActiveAgent }: DashboardSectionProps) {
  const [clickEffects, setClickEffects] = useState<{ id: number; x: number; y: number }[]>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [strategyInput, setStrategyInput] = useState('')
  const [strategyLoading, setStrategyLoading] = useState(false)
  const [strategyData, setStrategyData] = useState<StrategyResponse | null>(null)
  const [strategyError, setStrategyError] = useState<string | null>(null)
  const effectIdRef = useRef(0)

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = effectIdRef.current++
    setTokens(prev => prev + 1)
    setClickEffects(prev => [...prev, { id, x, y }])
    setTimeout(() => {
      setClickEffects(prev => prev.filter(ef => ef.id !== id))
    }, 1000)
  }, [setTokens])

  const handleStrategyCall = async () => {
    if (!strategyInput.trim()) return
    setStrategyLoading(true)
    setStrategyError(null)
    setActiveAgent(STRATEGY_AGENT_ID)
    try {
      const result = await callAIAgent(strategyInput, STRATEGY_AGENT_ID)
      if (result.success && result?.response?.result) {
        setStrategyData(result.response.result as StrategyResponse)
      } else {
        setStrategyError(result?.error ?? 'Failed to get strategy advice')
      }
    } catch {
      setStrategyError('Network error')
    }
    setStrategyLoading(false)
    setActiveAgent(null)
  }

  const earnRate = activeNFTs.reduce((sum, n) => sum + n.multiplier, 1)

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
          <CardContent className="p-4 flex items-center gap-3">
            <GiTwoCoins className="w-8 h-8 text-accent drop-shadow-[0_0_8px_rgba(255,255,0,0.5)]" />
            <div>
              <p className="text-xs text-muted-foreground">CQToken Balance</p>
              <p className="text-2xl font-bold font-mono text-accent">{tokens.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
          <CardContent className="p-4 flex items-center gap-3">
            <FiZap className="w-8 h-8 text-primary drop-shadow-[0_0_8px_rgba(0,255,255,0.5)]" />
            <div>
              <p className="text-xs text-muted-foreground">Earn Rate / Click</p>
              <p className="text-2xl font-bold font-mono text-primary">{earnRate}x</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
          <CardContent className="p-4 flex items-center gap-3">
            <GiRank3 className="w-8 h-8 text-secondary drop-shadow-[0_0_8px_rgba(255,0,255,0.5)]" />
            <div>
              <p className="text-xs text-muted-foreground">Current Rank</p>
              <p className="text-2xl font-bold font-mono text-secondary">#47</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col items-center">
          <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)] w-full">
            <CardHeader><CardTitle className="text-center text-foreground">Click Zone</CardTitle></CardHeader>
            <CardContent className="flex justify-center pb-8">
              <div
                onClick={handleClick}
                className="relative w-48 h-48 md:w-64 md:h-64 rounded-full cursor-pointer select-none flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20 border-2 border-primary/50 shadow-[0_0_40px_rgba(0,255,255,0.3)] hover:shadow-[0_0_60px_rgba(0,255,255,0.5)] transition-all duration-200 active:scale-95"
              >
                <GiLightningTrio className="w-16 h-16 md:w-20 md:h-20 text-primary drop-shadow-[0_0_15px_rgba(0,255,255,0.6)]" />
                {clickEffects.map(ef => (
                  <span
                    key={ef.id}
                    className="absolute text-accent font-bold font-mono text-lg pointer-events-none animate-bounce"
                    style={{ left: ef.x - 15, top: ef.y - 20, animationDuration: '0.6s' }}
                  >
                    +1 CQT
                  </span>
                ))}
                <div className="absolute inset-0 rounded-full border border-primary/20 animate-ping" style={{ animationDuration: '2s' }} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
            <CardHeader><CardTitle className="text-sm text-foreground">Active NFT Boosts</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {activeNFTs.length === 0 ? (
                <p className="text-xs text-muted-foreground">No NFTs boosting. Stake NFTs for multipliers.</p>
              ) : (
                activeNFTs.map((nft, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded bg-muted/50 border border-border/20">
                    <div className="flex items-center gap-2">
                      <GiSwordman className="w-5 h-5 text-primary" />
                      <span className="text-sm text-foreground">{nft.name}</span>
                    </div>
                    <Badge variant="outline" className="text-accent border-accent/30 text-xs">+{nft.multiplier}x</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Mint NFTs', icon: <GiCrystalBall className="w-6 h-6" />, page: 'mint' },
          { label: 'Stake NFTs', icon: <FiTarget className="w-6 h-6" />, page: 'staking' },
          { label: 'Marketplace', icon: <FiTrendingUp className="w-6 h-6" />, page: 'marketplace' },
        ].map((item, i) => (
          <Card
            key={i}
            onClick={() => onNavigate(item.page)}
            className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_10px_rgba(0,255,255,0.1)] hover:shadow-[0_0_20px_rgba(0,255,255,0.3)] cursor-pointer transition-all duration-300 hover:-translate-y-1"
          >
            <CardContent className="p-4 flex items-center gap-3 text-foreground">
              {item.icon}
              <span className="font-semibold">{item.label}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button
        onClick={() => setDrawerOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-primary text-primary-foreground shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:shadow-[0_0_30px_rgba(0,255,255,0.6)] rounded-full px-4 py-3"
      >
        <HiOutlineLightBulb className="w-5 h-5 mr-2" /> Get Strategy Tips
      </Button>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md bg-card border-l border-border/30 overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-foreground">Strategy Advisor</SheetTitle>
            <SheetDescription className="text-muted-foreground">AI-powered game strategy tips</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Ask about strategy..."
                value={strategyInput}
                onChange={e => setStrategyInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleStrategyCall()}
                className="bg-input border-border/30 text-foreground"
              />
              <Button onClick={handleStrategyCall} disabled={strategyLoading} size="sm" className="bg-primary text-primary-foreground">
                <HiOutlinePaperAirplane className="w-4 h-4" />
              </Button>
            </div>

            {strategyLoading && (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full bg-muted" />
                <Skeleton className="h-4 w-3/4 bg-muted" />
                <Skeleton className="h-4 w-5/6 bg-muted" />
                <Skeleton className="h-20 w-full bg-muted" />
              </div>
            )}

            {strategyError && <p className="text-destructive text-sm">{strategyError}</p>}

            {strategyData && (
              <ScrollArea className="h-[calc(100vh-200px)]">
                <div className="space-y-4 pr-3">
                  {strategyData.strategy_overview && (
                    <div>
                      <h4 className="text-sm font-bold text-primary mb-1">Strategy Overview</h4>
                      <p className="text-sm text-foreground/80">{strategyData.strategy_overview}</p>
                    </div>
                  )}
                  {Array.isArray(strategyData.earning_tips) && strategyData.earning_tips.length > 0 && (
                    <div>
                      <h4 className="text-sm font-bold text-accent mb-1">Earning Tips</h4>
                      <ul className="space-y-1">
                        {strategyData.earning_tips.map((t, i) => (
                          <li key={i} className="text-sm text-foreground/80 flex gap-2"><FiZap className="w-3 h-3 mt-1 text-accent shrink-0" />{t}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {Array.isArray(strategyData.nft_recommendations) && strategyData.nft_recommendations.length > 0 && (
                    <div>
                      <h4 className="text-sm font-bold text-secondary mb-1">NFT Recommendations</h4>
                      <ul className="space-y-1">
                        {strategyData.nft_recommendations.map((r, i) => (
                          <li key={i} className="text-sm text-foreground/80 flex gap-2"><GiSwordman className="w-3 h-3 mt-1 text-secondary shrink-0" />{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {strategyData.staking_advice && (
                    <div>
                      <h4 className="text-sm font-bold text-primary mb-1">Staking Advice</h4>
                      <p className="text-sm text-foreground/80">{strategyData.staking_advice}</p>
                    </div>
                  )}
                  {strategyData.leaderboard_strategy && (
                    <div>
                      <h4 className="text-sm font-bold text-primary mb-1">Leaderboard Strategy</h4>
                      <p className="text-sm text-foreground/80">{strategyData.leaderboard_strategy}</p>
                    </div>
                  )}
                  {Array.isArray(strategyData.priority_actions) && strategyData.priority_actions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-bold text-accent mb-1">Priority Actions</h4>
                      <ol className="space-y-1">
                        {strategyData.priority_actions.map((a, i) => (
                          <li key={i} className="text-sm text-foreground/80 flex gap-2"><span className="text-accent font-mono shrink-0">{i + 1}.</span>{a}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              </ScrollArea>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
