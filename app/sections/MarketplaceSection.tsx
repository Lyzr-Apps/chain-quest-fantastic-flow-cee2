'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GiSwordman, GiTwoCoins, GiShoppingCart } from 'react-icons/gi'
import { FiSearch } from 'react-icons/fi'

interface MarketListing {
  id: number
  name: string
  rarity: string
  power: number
  speed: number
  luck: number
  multiplier: number
  price: number
  seller: string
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

interface MarketplaceSectionProps {
  tokens: number
  setTokens: React.Dispatch<React.SetStateAction<number>>
  inventory: InventoryNFT[]
  setInventory: React.Dispatch<React.SetStateAction<InventoryNFT[]>>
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

const INITIAL_LISTINGS: MarketListing[] = [
  { id: 201, name: 'Storm Ninja', rarity: 'Epic', power: 82, speed: 78, luck: 74, multiplier: 1.8, price: 500, seller: '0x3cF1...aB2d' },
  { id: 202, name: 'Iron Golem', rarity: 'Rare', power: 68, speed: 55, luck: 60, multiplier: 1.3, price: 200, seller: '0xd82A...7e5F' },
  { id: 203, name: 'Neon Wraith', rarity: 'Legendary', power: 95, speed: 90, luck: 88, multiplier: 2.5, price: 1200, seller: '0x91Bc...4d3E' },
  { id: 204, name: 'Pixel Knight', rarity: 'Common', power: 42, speed: 38, luck: 45, multiplier: 1.1, price: 80, seller: '0xaB7D...1c9F' },
  { id: 205, name: 'Void Mage', rarity: 'Epic', power: 75, speed: 82, luck: 79, multiplier: 1.7, price: 450, seller: '0x5eF2...8aD1' },
  { id: 206, name: 'Data Samurai', rarity: 'Rare', power: 65, speed: 70, luck: 58, multiplier: 1.4, price: 250, seller: '0x2bC8...6fE3' },
  { id: 207, name: 'Chrome Demon', rarity: 'Legendary', power: 92, speed: 88, luck: 94, multiplier: 2.8, price: 1500, seller: '0xfA1D...3b7C' },
  { id: 208, name: 'Ghost Archer', rarity: 'Common', power: 48, speed: 50, luck: 40, multiplier: 1.0, price: 60, seller: '0x8dE4...2aF9' },
]

export default function MarketplaceSection({ tokens, setTokens, inventory, setInventory }: MarketplaceSectionProps) {
  const [listings, setListings] = useState<MarketListing[]>(INITIAL_LISTINGS)
  const [search, setSearch] = useState('')
  const [filterRarity, setFilterRarity] = useState('all')
  const [buyTarget, setBuyTarget] = useState<MarketListing | null>(null)
  const [listPrice, setListPrice] = useState<Record<number, string>>({})
  const [actionMsg, setActionMsg] = useState<string | null>(null)
  const [txHistory, setTxHistory] = useState<{ action: string; name: string; price: number; time: string }[]>([])

  const filtered = listings.filter(l => {
    if (filterRarity !== 'all' && l.rarity !== filterRarity) return false
    if (search && !l.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const handleBuy = () => {
    if (!buyTarget) return
    if (tokens < buyTarget.price) { setActionMsg('Not enough CQTokens!'); setBuyTarget(null); setTimeout(() => setActionMsg(null), 2000); return }
    setTokens(prev => prev - buyTarget.price)
    const nft: InventoryNFT = { id: buyTarget.id, name: buyTarget.name, rarity: buyTarget.rarity, power: buyTarget.power, speed: buyTarget.speed, luck: buyTarget.luck, multiplier: buyTarget.multiplier }
    setInventory(prev => [...prev, nft])
    setListings(prev => prev.filter(l => l.id !== buyTarget.id))
    setTxHistory(prev => [{ action: 'Bought', name: buyTarget.name, price: buyTarget.price, time: new Date().toLocaleTimeString() }, ...prev])
    setActionMsg(`Bought ${buyTarget.name} for ${buyTarget.price} CQT!`)
    setBuyTarget(null)
    setTimeout(() => setActionMsg(null), 2000)
  }

  const handleList = (nft: InventoryNFT) => {
    const price = parseInt(listPrice[nft.id] ?? '0')
    if (!price || price <= 0) { setActionMsg('Enter a valid price'); setTimeout(() => setActionMsg(null), 2000); return }
    const listing: MarketListing = { ...nft, price, seller: '0x7a3B...9f2E' }
    setListings(prev => [...prev, listing])
    setInventory(prev => prev.filter(n => n.id !== nft.id))
    setTxHistory(prev => [{ action: 'Listed', name: nft.name, price, time: new Date().toLocaleTimeString() }, ...prev])
    setActionMsg(`Listed ${nft.name} for ${price} CQT!`)
    setTimeout(() => setActionMsg(null), 2000)
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <GiShoppingCart className="w-6 h-6 text-primary" /> Marketplace
      </h2>

      {actionMsg && <p className="text-sm font-semibold text-accent">{actionMsg}</p>}

      <Tabs defaultValue="browse" className="w-full">
        <TabsList className="bg-muted border border-border/30">
          <TabsTrigger value="browse" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">Browse</TabsTrigger>
          <TabsTrigger value="mylistings" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">My Listings</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search NFTs..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-input border-border/30 text-foreground" />
            </div>
            <Select value={filterRarity} onValueChange={setFilterRarity}>
              <SelectTrigger className="w-32 bg-input border-border/30 text-foreground"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-popover border-border/30">
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="Common">Common</SelectItem>
                <SelectItem value="Rare">Rare</SelectItem>
                <SelectItem value="Epic">Epic</SelectItem>
                <SelectItem value="Legendary">Legendary</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <ScrollArea className="h-[calc(100vh-360px)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pr-3">
              {filtered.map(l => (
                <Card key={l.id} className={`bg-card/80 backdrop-blur-xl border ${getRarityBorder(l.rarity)} rounded transition-all hover:-translate-y-1`}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <GiSwordman className="w-6 h-6 text-foreground/60" />
                      <span className="font-bold text-foreground">{l.name}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">{l.rarity}</Badge>
                    <div className="grid grid-cols-3 gap-1 text-xs font-mono text-muted-foreground">
                      <span>P:{l.power}</span><span>S:{l.speed}</span><span>L:{l.luck}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Seller: {l.seller}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-bold font-mono text-accent">{l.price} CQT</span>
                      <Button size="sm" onClick={() => setBuyTarget(l)} className="bg-primary text-primary-foreground">Buy</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="mylistings" className="mt-4 space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Your Inventory - List for Sale</h3>
          <ScrollArea className="h-64">
            <div className="space-y-3 pr-3">
              {inventory.length === 0 ? (
                <p className="text-sm text-muted-foreground">No NFTs to list. Mint or buy some first.</p>
              ) : inventory.map(nft => (
                <Card key={nft.id} className={`bg-card/60 border ${getRarityBorder(nft.rarity)} rounded`}>
                  <CardContent className="p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <GiSwordman className="w-5 h-5 text-foreground/60 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{nft.name}</p>
                        <Badge variant="outline" className="text-xs">{nft.rarity}</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Input
                        type="number"
                        placeholder="Price"
                        value={listPrice[nft.id] ?? ''}
                        onChange={e => setListPrice(prev => ({ ...prev, [nft.id]: e.target.value }))}
                        className="w-20 bg-input border-border/30 text-foreground text-sm"
                      />
                      <Button size="sm" onClick={() => handleList(nft)} className="bg-secondary text-secondary-foreground text-xs">List</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>

          {txHistory.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Transaction History</h3>
              <div className="space-y-2">
                {txHistory.slice(0, 10).map((tx, i) => (
                  <div key={i} className="flex items-center justify-between text-sm text-muted-foreground bg-muted/30 rounded p-2">
                    <span>{tx.action}: {tx.name}</span>
                    <span className="font-mono text-accent">{tx.price} CQT - {tx.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!buyTarget} onOpenChange={() => setBuyTarget(null)}>
        <DialogContent className="bg-card border border-border/30">
          <DialogHeader>
            <DialogTitle className="text-foreground">Confirm Purchase</DialogTitle>
            <DialogDescription className="text-muted-foreground">Buy this NFT from the marketplace?</DialogDescription>
          </DialogHeader>
          {buyTarget && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <GiSwordman className="w-8 h-8 text-foreground/60" />
                <div>
                  <p className="font-bold text-foreground">{buyTarget.name}</p>
                  <Badge variant="outline" className="text-xs">{buyTarget.rarity}</Badge>
                </div>
              </div>
              <p className="text-lg font-bold font-mono text-accent">{buyTarget.price} CQT</p>
              <p className="text-sm text-muted-foreground">Your balance: {tokens} CQT</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setBuyTarget(null)} className="border-border/30">Cancel</Button>
            <Button onClick={handleBuy} className="bg-primary text-primary-foreground">Confirm Buy</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
