'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { callAIAgent } from '@/lib/aiAgent'
import { GiPodiumWinner, GiTrophy, GiLaurelsTrophy } from 'react-icons/gi'
import { FiBarChart2, FiTarget } from 'react-icons/fi'
import { HiOutlinePaperAirplane } from 'react-icons/hi2'

const ANALYST_AGENT_ID = '69a28e4800b22915dd81e1cd'

interface LeaderboardEntry {
  rank: number
  address: string
  earnings: number
  multiplier: number
  tier: string
}

interface AnalystResponse {
  rank_analysis?: string
  current_tier?: string
  next_tier_gap?: string
  climbing_strategies?: string[]
  nft_optimization?: string[]
  time_projection?: string
  recommended_focus?: string
}

interface LeaderboardSectionProps {
  setActiveAgent: (id: string | null) => void
}

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, address: '0xfA1D...3b7C', earnings: 98500, multiplier: 3.0, tier: 'Top 10' },
  { rank: 2, address: '0x91Bc...4d3E', earnings: 87200, multiplier: 3.0, tier: 'Top 10' },
  { rank: 3, address: '0x3cF1...aB2d', earnings: 76800, multiplier: 3.0, tier: 'Top 10' },
  { rank: 4, address: '0xd82A...7e5F', earnings: 68400, multiplier: 3.0, tier: 'Top 10' },
  { rank: 5, address: '0x5eF2...8aD1', earnings: 61200, multiplier: 3.0, tier: 'Top 10' },
  { rank: 8, address: '0x2bC8...6fE3', earnings: 52100, multiplier: 3.0, tier: 'Top 10' },
  { rank: 12, address: '0xaB7D...1c9F', earnings: 44300, multiplier: 2.0, tier: 'Top 50' },
  { rank: 18, address: '0x8dE4...2aF9', earnings: 38700, multiplier: 2.0, tier: 'Top 50' },
  { rank: 25, address: '0xc7A3...5bE8', earnings: 32100, multiplier: 2.0, tier: 'Top 50' },
  { rank: 31, address: '0x4fD9...9cA2', earnings: 28400, multiplier: 2.0, tier: 'Top 50' },
  { rank: 38, address: '0xe1B6...7dF4', earnings: 24800, multiplier: 2.0, tier: 'Top 50' },
  { rank: 42, address: '0x6aC5...8eG1', earnings: 22300, multiplier: 2.0, tier: 'Top 50' },
  { rank: 47, address: '0x7a3B...9f2E', earnings: 18900, multiplier: 1.5, tier: 'Top 100' },
  { rank: 55, address: '0xb3E7...1fH6', earnings: 16200, multiplier: 1.5, tier: 'Top 100' },
  { rank: 63, address: '0x9dC2...4gI3', earnings: 14500, multiplier: 1.5, tier: 'Top 100' },
  { rank: 71, address: '0xf5A8...2hJ7', earnings: 12100, multiplier: 1.5, tier: 'Top 100' },
  { rank: 82, address: '0x1eB4...6iK9', earnings: 10400, multiplier: 1.5, tier: 'Top 100' },
  { rank: 91, address: '0xa2F6...3jL5', earnings: 8700, multiplier: 1.5, tier: 'Top 100' },
  { rank: 105, address: '0xd8G3...7kM2', earnings: 6200, multiplier: 1.0, tier: 'Standard' },
  { rank: 142, address: '0xc4H1...9lN8', earnings: 3800, multiplier: 1.0, tier: 'Standard' },
]

const PLAYER_RANK = 47

function getTierStyle(tier: string) {
  switch (tier) {
    case 'Top 10': return 'bg-accent/20 text-accent border-accent/30'
    case 'Top 50': return 'bg-secondary/20 text-secondary border-secondary/30'
    case 'Top 100': return 'bg-primary/20 text-primary border-primary/30'
    default: return 'bg-muted text-muted-foreground'
  }
}

export default function LeaderboardSection({ setActiveAgent }: LeaderboardSectionProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [analystInput, setAnalystInput] = useState('')
  const [analystLoading, setAnalystLoading] = useState(false)
  const [analystData, setAnalystData] = useState<AnalystResponse | null>(null)
  const [analystError, setAnalystError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    const msg = analystInput.trim() || 'Analyze my current rank #47 and suggest strategies to climb the leaderboard'
    setAnalystLoading(true)
    setAnalystError(null)
    setActiveAgent(ANALYST_AGENT_ID)
    try {
      const result = await callAIAgent(msg, ANALYST_AGENT_ID)
      if (result.success && result?.response?.result) {
        setAnalystData(result.response.result as AnalystResponse)
      } else {
        setAnalystError(result?.error ?? 'Failed to analyze')
      }
    } catch {
      setAnalystError('Network error')
    }
    setAnalystLoading(false)
    setActiveAgent(null)
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <GiPodiumWinner className="w-6 h-6 text-primary" /> Leaderboard
        </h2>
        <Button onClick={() => { setDrawerOpen(true); handleAnalyze() }} className="bg-primary text-primary-foreground shadow-[0_0_15px_rgba(0,255,255,0.3)]">
          <FiBarChart2 className="w-4 h-4 mr-2" /> Analyze My Rank
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card/80 backdrop-blur-xl border border-accent/30 shadow-[0_0_15px_rgba(255,255,0,0.15)]">
          <CardContent className="p-3 flex items-center gap-3">
            <GiTrophy className="w-6 h-6 text-accent" />
            <div><p className="text-xs text-muted-foreground">Top 10</p><p className="font-bold font-mono text-accent">3x Multiplier</p></div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 backdrop-blur-xl border border-secondary/30 shadow-[0_0_15px_rgba(255,0,255,0.15)]">
          <CardContent className="p-3 flex items-center gap-3">
            <GiLaurelsTrophy className="w-6 h-6 text-secondary" />
            <div><p className="text-xs text-muted-foreground">Top 50</p><p className="font-bold font-mono text-secondary">2x Multiplier</p></div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 backdrop-blur-xl border border-primary/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
          <CardContent className="p-3 flex items-center gap-3">
            <FiTarget className="w-6 h-6 text-primary" />
            <div><p className="text-xs text-muted-foreground">Top 100</p><p className="font-bold font-mono text-primary">1.5x Multiplier</p></div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
        <ScrollArea className="h-[calc(100vh-380px)]">
          <Table>
            <TableHeader>
              <TableRow className="border-border/30 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Rank</TableHead>
                <TableHead className="text-muted-foreground">Player</TableHead>
                <TableHead className="text-muted-foreground text-right">Earnings</TableHead>
                <TableHead className="text-muted-foreground text-right">Multiplier</TableHead>
                <TableHead className="text-muted-foreground">Tier</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_LEADERBOARD.map(entry => (
                <TableRow key={entry.rank} className={`border-border/20 ${entry.rank === PLAYER_RANK ? 'bg-primary/10 border-l-2 border-l-primary' : 'hover:bg-muted/30'}`}>
                  <TableCell className="font-mono font-bold text-foreground">#{entry.rank}</TableCell>
                  <TableCell className="font-mono text-sm text-foreground">
                    {entry.address}
                    {entry.rank === PLAYER_RANK && <Badge className="ml-2 text-xs bg-primary/20 text-primary">YOU</Badge>}
                  </TableCell>
                  <TableCell className="text-right font-mono text-accent">{entry.earnings.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-mono text-foreground">{entry.multiplier}x</TableCell>
                  <TableCell><Badge variant="outline" className={`text-xs ${getTierStyle(entry.tier)}`}>{entry.tier}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md bg-card border-l border-border/30 overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-foreground">Rank Analyst</SheetTitle>
            <SheetDescription className="text-muted-foreground">AI-powered rank analysis and strategies</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <div className="flex gap-2">
              <Input placeholder="Ask about your rank..." value={analystInput} onChange={e => setAnalystInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAnalyze()} className="bg-input border-border/30 text-foreground" />
              <Button onClick={handleAnalyze} disabled={analystLoading} size="sm" className="bg-primary text-primary-foreground">
                <HiOutlinePaperAirplane className="w-4 h-4" />
              </Button>
            </div>
            {analystLoading && <div className="space-y-3"><Skeleton className="h-4 w-full bg-muted" /><Skeleton className="h-4 w-3/4 bg-muted" /><Skeleton className="h-20 w-full bg-muted" /></div>}
            {analystError && <p className="text-destructive text-sm">{analystError}</p>}
            {analystData && (
              <ScrollArea className="h-[calc(100vh-220px)]">
                <div className="space-y-4 pr-3">
                  {analystData.rank_analysis && <div><h4 className="text-sm font-bold text-primary mb-1">Rank Analysis</h4><p className="text-sm text-foreground/80">{analystData.rank_analysis}</p></div>}
                  {analystData.current_tier && <div className="flex gap-2"><Badge className="bg-primary/20 text-primary">{analystData.current_tier}</Badge></div>}
                  {analystData.next_tier_gap && <div><h4 className="text-sm font-bold text-accent mb-1">Next Tier Gap</h4><p className="text-sm text-foreground/80">{analystData.next_tier_gap}</p></div>}
                  {Array.isArray(analystData.climbing_strategies) && analystData.climbing_strategies.length > 0 && (
                    <div><h4 className="text-sm font-bold text-secondary mb-1">Climbing Strategies</h4><ul className="space-y-1">{analystData.climbing_strategies.map((s, i) => <li key={i} className="text-sm text-foreground/80 flex gap-2"><FiTarget className="w-3 h-3 mt-1 text-secondary shrink-0" />{s}</li>)}</ul></div>
                  )}
                  {Array.isArray(analystData.nft_optimization) && analystData.nft_optimization.length > 0 && (
                    <div><h4 className="text-sm font-bold text-primary mb-1">NFT Optimization</h4><ul className="space-y-1">{analystData.nft_optimization.map((n, i) => <li key={i} className="text-sm text-foreground/80 flex gap-2"><FiBarChart2 className="w-3 h-3 mt-1 text-primary shrink-0" />{n}</li>)}</ul></div>
                  )}
                  {analystData.time_projection && <div><h4 className="text-sm font-bold text-accent mb-1">Time Projection</h4><p className="text-sm text-foreground/80">{analystData.time_projection}</p></div>}
                  {analystData.recommended_focus && <div><h4 className="text-sm font-bold text-primary mb-1">Recommended Focus</h4><p className="text-sm text-foreground/80">{analystData.recommended_focus}</p></div>}
                </div>
              </ScrollArea>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
