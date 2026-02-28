'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { GiCrystalBall, GiSwordman } from 'react-icons/gi'
import { FiLoader } from 'react-icons/fi'

interface MintedNFT {
  id: number
  name: string
  rarity: string
  power: number
  speed: number
  luck: number
  multiplier: number
}

interface MintSectionProps {
  tokens: number
  setTokens: React.Dispatch<React.SetStateAction<number>>
  mintedNFTs: MintedNFT[]
  setMintedNFTs: React.Dispatch<React.SetStateAction<MintedNFT[]>>
}

const NAMES = ['Cyber Ronin', 'Neon Phantom', 'Void Walker', 'Chrome Serpent', 'Pixel Samurai', 'Data Wraith', 'Quantum Fox', 'Ghost Protocol', 'Shadow Blade', 'Circuit Monk', 'Plasma Knight', 'Binary Witch']

const TIERS = [
  { name: 'Common', price: 50, color: 'border-muted-foreground/40 shadow-[0_0_10px_rgba(100,100,100,0.2)]', badgeClass: 'bg-muted text-muted-foreground', stats: [30, 60], mult: [1.0, 1.2] },
  { name: 'Rare', price: 150, color: 'border-primary/50 shadow-[0_0_15px_rgba(0,255,255,0.3)]', badgeClass: 'bg-primary/20 text-primary', stats: [50, 80], mult: [1.2, 1.5] },
  { name: 'Epic', price: 400, color: 'border-secondary/50 shadow-[0_0_15px_rgba(255,0,255,0.3)]', badgeClass: 'bg-secondary/20 text-secondary', stats: [70, 95], mult: [1.5, 2.0] },
  { name: 'Legendary', price: 1000, color: 'border-accent/50 shadow-[0_0_20px_rgba(255,255,0,0.3)]', badgeClass: 'bg-accent/20 text-accent', stats: [85, 100], mult: [2.0, 3.0] },
]

function randBetween(min: number, max: number) {
  return Math.floor(min + Math.random() * (max - min + 1))
}

function randFloat(min: number, max: number) {
  return parseFloat((min + Math.random() * (max - min)).toFixed(1))
}

export default function MintSection({ tokens, setTokens, mintedNFTs, setMintedNFTs }: MintSectionProps) {
  const [minting, setMinting] = useState<number | null>(null)
  const [justMinted, setJustMinted] = useState<MintedNFT | null>(null)
  const [mintMsg, setMintMsg] = useState<string | null>(null)

  const handleMint = (tierIndex: number) => {
    const tier = TIERS[tierIndex]
    if (tokens < tier.price) {
      setMintMsg('Not enough CQTokens!')
      setTimeout(() => setMintMsg(null), 2000)
      return
    }
    setMinting(tierIndex)
    setTokens(prev => prev - tier.price)

    setTimeout(() => {
      const nft: MintedNFT = {
        id: Date.now(),
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        rarity: tier.name,
        power: randBetween(tier.stats[0], tier.stats[1]),
        speed: randBetween(tier.stats[0], tier.stats[1]),
        luck: randBetween(tier.stats[0], tier.stats[1]),
        multiplier: randFloat(tier.mult[0], tier.mult[1]),
      }
      setMintedNFTs(prev => [nft, ...prev])
      setJustMinted(nft)
      setMinting(null)
      setTimeout(() => setJustMinted(null), 4000)
    }, 2000)
  }

  const getRarityBorder = (rarity: string) => {
    switch (rarity) {
      case 'Common': return 'border-muted-foreground/40'
      case 'Rare': return 'border-primary/50 shadow-[0_0_10px_rgba(0,255,255,0.2)]'
      case 'Epic': return 'border-secondary/50 shadow-[0_0_10px_rgba(255,0,255,0.2)]'
      case 'Legendary': return 'border-accent/50 shadow-[0_0_10px_rgba(255,255,0,0.2)]'
      default: return 'border-border/30'
    }
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <GiCrystalBall className="w-6 h-6 text-primary" /> Mint NFT Characters
      </h2>

      {mintMsg && <p className="text-destructive text-sm font-semibold">{mintMsg}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TIERS.map((tier, i) => (
          <Card key={i} className={`bg-card/80 backdrop-blur-xl border ${tier.color} rounded transition-all duration-300 hover:-translate-y-1`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-center text-foreground text-lg">{tier.name}</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-3">
              <div className="w-20 h-20 mx-auto rounded-full bg-muted/50 flex items-center justify-center">
                <GiSwordman className="w-10 h-10 text-foreground/60" />
              </div>
              <p className="text-sm text-muted-foreground">Stats Range: {tier.stats[0]}-{tier.stats[1]}</p>
              <p className="text-sm text-muted-foreground">Multiplier: {tier.mult[0]}x - {tier.mult[1]}x</p>
              <p className="font-bold font-mono text-accent">{tier.price} CQT</p>
              <Button
                onClick={() => handleMint(i)}
                disabled={minting !== null}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/80"
              >
                {minting === i ? (
                  <span className="flex items-center gap-2"><FiLoader className="w-4 h-4 animate-spin" /> Minting...</span>
                ) : (
                  'Mint Character'
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {justMinted && (
        <Card className={`bg-card/80 backdrop-blur-xl border ${getRarityBorder(justMinted.rarity)} rounded animate-bounce`} style={{ animationDuration: '1s', animationIterationCount: '3' }}>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded bg-muted/50 flex items-center justify-center shrink-0">
              <GiSwordman className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="font-bold text-foreground">{justMinted.name}</p>
              <Badge className="text-xs mb-1">{justMinted.rarity}</Badge>
              <div className="flex gap-3 text-xs text-muted-foreground font-mono">
                <span>PWR: {justMinted.power}</span>
                <span>SPD: {justMinted.speed}</span>
                <span>LCK: {justMinted.luck}</span>
              </div>
              <p className="text-xs text-accent font-mono">Multiplier: {justMinted.multiplier}x</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-3">Recent Mints</h3>
        {mintedNFTs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No NFTs minted yet. Choose a tier above to mint.</p>
        ) : (
          <ScrollArea className="h-64">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pr-3">
              {mintedNFTs.map(nft => (
                <Card key={nft.id} className={`bg-card/60 backdrop-blur border ${getRarityBorder(nft.rarity)} rounded`}>
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <GiSwordman className="w-5 h-5 text-foreground/60" />
                      <span className="font-semibold text-sm text-foreground">{nft.name}</span>
                    </div>
                    <Badge variant="outline" className="text-xs mb-1">{nft.rarity}</Badge>
                    <div className="flex gap-2 text-xs text-muted-foreground font-mono">
                      <span>P:{nft.power}</span><span>S:{nft.speed}</span><span>L:{nft.luck}</span>
                    </div>
                    <p className="text-xs text-accent font-mono mt-1">{nft.multiplier}x</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  )
}
