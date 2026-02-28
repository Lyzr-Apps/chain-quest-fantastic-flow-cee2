'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GiTwoCoins, GiSwordman, GiPodiumWinner } from 'react-icons/gi'

interface LandingSectionProps {
  onConnect: () => void
}

export default function LandingSection({ onConnect }: LandingSectionProps) {
  const features = [
    {
      icon: <GiTwoCoins className="w-10 h-10 text-primary drop-shadow-[0_0_10px_rgba(0,255,255,0.5)]" />,
      title: 'Earn CQTokens',
      desc: 'Click, stake, and compete to earn CQTokens. Every action counts towards your earnings.',
    },
    {
      icon: <GiSwordman className="w-10 h-10 text-secondary drop-shadow-[0_0_10px_rgba(255,0,255,0.5)]" />,
      title: 'Mint NFT Characters',
      desc: 'Mint unique characters across 4 rarity tiers. Fuse them to create legendary warriors.',
    },
    {
      icon: <GiPodiumWinner className="w-10 h-10 text-accent drop-shadow-[0_0_10px_rgba(255,255,0,0.5)]" />,
      title: 'Compete & Climb',
      desc: 'Rise through the leaderboard ranks. Top players earn massive multiplier bonuses.',
    },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4">
      <div className="absolute inset-0 bg-gradient-to-br from-[hsl(260,30%,6%)] via-[hsl(280,30%,8%)] to-[hsl(260,30%,6%)] animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 text-center max-w-4xl mx-auto">
        <h1 className="text-6xl md:text-8xl font-bold font-mono tracking-wider text-primary drop-shadow-[0_0_30px_rgba(0,255,255,0.6)] mb-4">
          ChainQuest
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground mb-10 tracking-wide">
          Play. Earn. Conquer the Chain.
        </p>

        <Button
          onClick={onConnect}
          size="lg"
          className="text-lg px-10 py-6 bg-primary text-primary-foreground font-bold tracking-wider shadow-[0_0_30px_rgba(0,255,255,0.4)] hover:shadow-[0_0_50px_rgba(0,255,255,0.6)] transition-all duration-300 hover:scale-105 rounded"
        >
          Connect Wallet
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          {features.map((f, i) => (
            <Card
              key={i}
              className="bg-card/80 backdrop-blur-xl border border-border/30 rounded shadow-[0_0_15px_rgba(0,255,255,0.15)] hover:shadow-[0_0_25px_rgba(0,255,255,0.3)] transition-all duration-300 hover:-translate-y-1"
            >
              <CardContent className="p-6 text-center">
                <div className="flex justify-center mb-4">{f.icon}</div>
                <h3 className="text-lg font-bold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
