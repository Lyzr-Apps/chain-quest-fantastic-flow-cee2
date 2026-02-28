'use client'

import React, { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { GiSwordman, GiFireRing, GiMeltingIceCube } from 'react-icons/gi'
import { FiFilter } from 'react-icons/fi'
import { BiMerge } from 'react-icons/bi'

export interface InventoryNFT {
  id: number
  name: string
  rarity: string
  power: number
  speed: number
  luck: number
  multiplier: number
}

interface InventorySectionProps {
  inventory: InventoryNFT[]
  setInventory: React.Dispatch<React.SetStateAction<InventoryNFT[]>>
}

const RARITY_ORDER = ['Common', 'Rare', 'Epic', 'Legendary']
const UPGRADE_MAP: Record<string, string> = { Common: 'Rare', Rare: 'Epic', Epic: 'Legendary', Legendary: 'Legendary' }

function getRarityBorder(rarity: string) {
  switch (rarity) {
    case 'Common': return 'border-muted-foreground/40'
    case 'Rare': return 'border-primary/50 shadow-[0_0_10px_rgba(0,255,255,0.2)]'
    case 'Epic': return 'border-secondary/50 shadow-[0_0_10px_rgba(255,0,255,0.2)]'
    case 'Legendary': return 'border-accent/50 shadow-[0_0_15px_rgba(255,255,0,0.3)]'
    default: return 'border-border/30'
  }
}

function getRarityBadge(rarity: string) {
  switch (rarity) {
    case 'Common': return 'bg-muted text-muted-foreground'
    case 'Rare': return 'bg-primary/20 text-primary border-primary/30'
    case 'Epic': return 'bg-secondary/20 text-secondary border-secondary/30'
    case 'Legendary': return 'bg-accent/20 text-accent border-accent/30'
    default: return ''
  }
}

export default function InventorySection({ inventory, setInventory }: InventorySectionProps) {
  const [selected, setSelected] = useState<number[]>([])
  const [filterRarity, setFilterRarity] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [detailNFT, setDetailNFT] = useState<InventoryNFT | null>(null)
  const [fuseMsg, setFuseMsg] = useState<string | null>(null)

  const filtered = useMemo(() => {
    let items = [...inventory]
    if (filterRarity !== 'all') items = items.filter(n => n.rarity === filterRarity)
    if (sortBy === 'power') items.sort((a, b) => b.power - a.power)
    else if (sortBy === 'multiplier') items.sort((a, b) => b.multiplier - a.multiplier)
    else items.sort((a, b) => a.name.localeCompare(b.name))
    return items
  }, [inventory, filterRarity, sortBy])

  const toggleSelect = (id: number) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 2 ? [...prev, id] : prev)
  }

  const handleFuse = () => {
    if (selected.length !== 2) { setFuseMsg('Select exactly 2 NFTs to fuse'); setTimeout(() => setFuseMsg(null), 2000); return }
    const nft1 = inventory.find(n => n.id === selected[0])
    const nft2 = inventory.find(n => n.id === selected[1])
    if (!nft1 || !nft2) return
    const higherRarity = RARITY_ORDER.indexOf(nft1.rarity) >= RARITY_ORDER.indexOf(nft2.rarity) ? nft1.rarity : nft2.rarity
    const newRarity = UPGRADE_MAP[higherRarity] ?? higherRarity
    const fused: InventoryNFT = {
      id: Date.now(),
      name: `${nft1.name.split(' ')[0]} ${nft2.name.split(' ')[1] ?? 'Prime'}`,
      rarity: newRarity,
      power: Math.min(100, Math.max(nft1.power, nft2.power) + 10),
      speed: Math.min(100, Math.max(nft1.speed, nft2.speed) + 10),
      luck: Math.min(100, Math.max(nft1.luck, nft2.luck) + 10),
      multiplier: parseFloat((Math.max(nft1.multiplier, nft2.multiplier) + 0.3).toFixed(1)),
    }
    setInventory(prev => [fused, ...prev.filter(n => !selected.includes(n.id))])
    setSelected([])
    setFuseMsg(`Fused into ${fused.name} (${fused.rarity})!`)
    setTimeout(() => setFuseMsg(null), 3000)
  }

  const handleBurn = () => {
    if (selected.length === 0) return
    setInventory(prev => prev.filter(n => !selected.includes(n.id)))
    setSelected([])
    setFuseMsg('NFT(s) burned successfully')
    setTimeout(() => setFuseMsg(null), 2000)
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <GiSwordman className="w-6 h-6 text-primary" /> NFT Inventory ({inventory.length})
      </h2>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <FiFilter className="w-4 h-4 text-muted-foreground" />
          <Select value={filterRarity} onValueChange={setFilterRarity}>
            <SelectTrigger className="w-32 bg-input border-border/30 text-foreground text-sm"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-popover border-border/30">
              <SelectItem value="all">All Rarities</SelectItem>
              <SelectItem value="Common">Common</SelectItem>
              <SelectItem value="Rare">Rare</SelectItem>
              <SelectItem value="Epic">Epic</SelectItem>
              <SelectItem value="Legendary">Legendary</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-36 bg-input border-border/30 text-foreground text-sm"><SelectValue /></SelectTrigger>
          <SelectContent className="bg-popover border-border/30">
            <SelectItem value="name">Sort by Name</SelectItem>
            <SelectItem value="power">Sort by Power</SelectItem>
            <SelectItem value="multiplier">Sort by Multiplier</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-2 ml-auto">
          <Button onClick={handleFuse} disabled={selected.length !== 2} size="sm" className="bg-secondary text-secondary-foreground">
            <BiMerge className="w-4 h-4 mr-1" /> Fuse (2)
          </Button>
          <Button onClick={handleBurn} disabled={selected.length === 0} variant="destructive" size="sm">
            <GiFireRing className="w-4 h-4 mr-1" /> Burn
          </Button>
        </div>
      </div>

      {fuseMsg && <p className="text-sm font-semibold text-accent">{fuseMsg}</p>}

      <ScrollArea className="h-[calc(100vh-280px)]">
        {filtered.length === 0 ? (
          <p className="text-muted-foreground text-sm">No NFTs found. Mint some characters first!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pr-3">
            {filtered.map(nft => (
              <Card
                key={nft.id}
                className={`bg-card/80 backdrop-blur-xl border ${getRarityBorder(nft.rarity)} rounded cursor-pointer transition-all duration-200 hover:-translate-y-1 ${selected.includes(nft.id) ? 'ring-2 ring-primary' : ''}`}
                onClick={() => setDetailNFT(nft)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={selected.includes(nft.id)}
                        onCheckedChange={() => toggleSelect(nft.id)}
                        onClick={e => e.stopPropagation()}
                        className="border-border"
                      />
                      <GiSwordman className="w-6 h-6 text-foreground/60" />
                    </div>
                    <Badge variant="outline" className={`text-xs ${getRarityBadge(nft.rarity)}`}>{nft.rarity}</Badge>
                  </div>
                  <p className="font-bold text-foreground mb-2">{nft.name}</p>
                  <div className="space-y-1 text-xs font-mono text-muted-foreground">
                    <div className="flex justify-between"><span>Power</span><span className="text-foreground">{nft.power}</span></div>
                    <div className="flex justify-between"><span>Speed</span><span className="text-foreground">{nft.speed}</span></div>
                    <div className="flex justify-between"><span>Luck</span><span className="text-foreground">{nft.luck}</span></div>
                  </div>
                  <p className="text-xs text-accent font-mono mt-2">Earn: {nft.multiplier}x</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      <Sheet open={!!detailNFT} onOpenChange={() => setDetailNFT(null)}>
        <SheetContent side="right" className="w-full sm:max-w-sm bg-card border-l border-border/30">
          <SheetHeader>
            <SheetTitle className="text-foreground">{detailNFT?.name ?? 'NFT Detail'}</SheetTitle>
            <SheetDescription className="text-muted-foreground">Character Details</SheetDescription>
          </SheetHeader>
          {detailNFT && (
            <div className="mt-6 space-y-4">
              <div className="w-24 h-24 mx-auto rounded-full bg-muted/50 flex items-center justify-center">
                <GiSwordman className="w-12 h-12 text-foreground/60" />
              </div>
              <div className="text-center">
                <Badge variant="outline" className={`${getRarityBadge(detailNFT.rarity)} text-sm`}>{detailNFT.rarity}</Badge>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Power', val: detailNFT.power },
                  { label: 'Speed', val: detailNFT.speed },
                  { label: 'Luck', val: detailNFT.luck },
                ].map(s => (
                  <div key={s.label}>
                    <div className="flex justify-between text-sm mb-1"><span className="text-muted-foreground">{s.label}</span><span className="text-foreground font-mono">{s.val}/100</span></div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full transition-all" style={{ width: `${s.val}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="text-center p-3 rounded bg-muted/50 border border-border/20">
                <p className="text-xs text-muted-foreground">Earning Multiplier</p>
                <p className="text-2xl font-bold font-mono text-accent">{detailNFT.multiplier}x</p>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
