'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { GiSwordman, GiTwoCoins, GiPadlock } from 'react-icons/gi'
import { FiArrowRight, FiArrowLeft } from 'react-icons/fi'

export interface StakableNFT {
  id: number
  name: string
  rarity: string
  power: number
  speed: number
  luck: number
  multiplier: number
}

export interface StakedNFT extends StakableNFT {
  stakedAt: number
  accrued: number
  cooldownEnd: number
}

interface StakingSectionProps {
  available: StakableNFT[]
  staked: StakedNFT[]
  setAvailable: React.Dispatch<React.SetStateAction<StakableNFT[]>>
  setStaked: React.Dispatch<React.SetStateAction<StakedNFT[]>>
  tokens: number
  setTokens: React.Dispatch<React.SetStateAction<number>>
}

function getRarityBorder(rarity: string) {
  switch (rarity) {
    case 'Common': return 'border-muted-foreground/40'
    case 'Rare': return 'border-primary/50 shadow-[0_0_8px_rgba(0,255,255,0.15)]'
    case 'Epic': return 'border-secondary/50 shadow-[0_0_8px_rgba(255,0,255,0.15)]'
    case 'Legendary': return 'border-accent/50 shadow-[0_0_10px_rgba(255,255,0,0.2)]'
    default: return 'border-border/30'
  }
}

export default function StakingSection({ available, staked, setAvailable, setStaked, tokens, setTokens }: StakingSectionProps) {
  const [now, setNow] = useState(Date.now())
  const [actionMsg, setActionMsg] = useState<string | null>(null)

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [])

  const totalStaked = staked.length
  const dailyRate = staked.reduce((s, n) => s + n.multiplier * 10, 0)
  const totalAccrued = staked.reduce((s, n) => {
    const elapsed = (now - n.stakedAt) / 1000
    return s + n.accrued + (n.multiplier * elapsed * 0.01)
  }, 0)

  const handleStake = (nft: StakableNFT) => {
    setAvailable(prev => prev.filter(n => n.id !== nft.id))
    const stakedNft: StakedNFT = { ...nft, stakedAt: Date.now(), accrued: 0, cooldownEnd: Date.now() + 60000 }
    setStaked(prev => [...prev, stakedNft])
    setActionMsg(`Staked ${nft.name}!`)
    setTimeout(() => setActionMsg(null), 2000)
  }

  const handleUnstake = (nft: StakedNFT) => {
    if (now < nft.cooldownEnd) { setActionMsg('Cooldown not finished yet!'); setTimeout(() => setActionMsg(null), 2000); return }
    setStaked(prev => prev.filter(n => n.id !== nft.id))
    const base: StakableNFT = { id: nft.id, name: nft.name, rarity: nft.rarity, power: nft.power, speed: nft.speed, luck: nft.luck, multiplier: nft.multiplier }
    setAvailable(prev => [...prev, base])
    setActionMsg(`Unstaked ${nft.name}!`)
    setTimeout(() => setActionMsg(null), 2000)
  }

  const handleClaim = (nft: StakedNFT) => {
    const elapsed = (now - nft.stakedAt) / 1000
    const earned = Math.floor(nft.accrued + nft.multiplier * elapsed * 0.01)
    if (earned < 1) { setActionMsg('Nothing to claim yet'); setTimeout(() => setActionMsg(null), 2000); return }
    setTokens(prev => prev + earned)
    setStaked(prev => prev.map(n => n.id === nft.id ? { ...n, accrued: 0, stakedAt: Date.now() } : n))
    setActionMsg(`Claimed ${earned} CQT!`)
    setTimeout(() => setActionMsg(null), 2000)
  }

  const formatTime = (ms: number) => {
    if (ms <= 0) return 'Ready'
    const sec = Math.floor(ms / 1000)
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}m ${s}s`
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <GiPadlock className="w-6 h-6 text-primary" /> Staking
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Total Staked</p>
            <p className="text-2xl font-bold font-mono text-primary">{totalStaked}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Daily Earn Rate</p>
            <p className="text-2xl font-bold font-mono text-accent">{dailyRate.toFixed(1)} CQT</p>
          </CardContent>
        </Card>
        <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Total Accrued</p>
            <p className="text-2xl font-bold font-mono text-secondary">{totalAccrued.toFixed(2)} CQT</p>
          </CardContent>
        </Card>
      </div>

      {actionMsg && <p className="text-sm font-semibold text-accent">{actionMsg}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <FiArrowRight className="w-4 h-4 text-primary" /> Available to Stake ({available.length})
          </h3>
          <ScrollArea className="h-80">
            <div className="space-y-3 pr-3">
              {available.length === 0 ? (
                <p className="text-sm text-muted-foreground">No unstaked NFTs. Mint or unstake to get some.</p>
              ) : available.map(nft => (
                <Card key={nft.id} className={`bg-card/60 backdrop-blur border ${getRarityBorder(nft.rarity)} rounded`}>
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <GiSwordman className="w-6 h-6 text-foreground/60" />
                      <div>
                        <p className="font-semibold text-sm text-foreground">{nft.name}</p>
                        <div className="flex gap-2">
                          <Badge variant="outline" className="text-xs">{nft.rarity}</Badge>
                          <span className="text-xs text-accent font-mono">{nft.multiplier}x</span>
                        </div>
                      </div>
                    </div>
                    <Button size="sm" onClick={() => handleStake(nft)} className="bg-primary text-primary-foreground">
                      Stake
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <FiArrowLeft className="w-4 h-4 text-secondary" /> Staked NFTs ({staked.length})
          </h3>
          <ScrollArea className="h-80">
            <div className="space-y-3 pr-3">
              {staked.length === 0 ? (
                <p className="text-sm text-muted-foreground">No staked NFTs. Stake some to earn rewards.</p>
              ) : staked.map(nft => {
                const elapsed = (now - nft.stakedAt) / 1000
                const earned = nft.accrued + nft.multiplier * elapsed * 0.01
                const cooldownRemaining = nft.cooldownEnd - now
                const cooldownPct = Math.min(100, Math.max(0, ((60000 - cooldownRemaining) / 60000) * 100))
                return (
                  <Card key={nft.id} className={`bg-card/60 backdrop-blur border ${getRarityBorder(nft.rarity)} rounded`}>
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <GiSwordman className="w-5 h-5 text-foreground/60" />
                          <span className="font-semibold text-sm text-foreground">{nft.name}</span>
                          <Badge variant="outline" className="text-xs">{nft.rarity}</Badge>
                        </div>
                        <span className="text-sm font-mono text-accent">{earned.toFixed(2)} CQT</span>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Cooldown</span>
                          <span>{formatTime(cooldownRemaining)}</span>
                        </div>
                        <Progress value={cooldownPct} className="h-1.5" />
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleClaim(nft)} className="bg-accent text-accent-foreground text-xs flex-1">
                          <GiTwoCoins className="w-3 h-3 mr-1" /> Claim
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleUnstake(nft)} disabled={now < nft.cooldownEnd} className="text-xs flex-1 border-border/30">
                          Unstake
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}
