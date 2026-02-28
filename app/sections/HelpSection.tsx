'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { callAIAgent } from '@/lib/aiAgent'
import { GiHelp } from 'react-icons/gi'
import { FiAlertTriangle, FiExternalLink, FiCheckCircle } from 'react-icons/fi'
import { HiOutlinePaperAirplane } from 'react-icons/hi2'
import { BiChip } from 'react-icons/bi'

const CONTRACT_AGENT_ID = '69a28e48dd5a942ec2a6e6cd'

interface ContractResponse {
  explanation?: string
  technical_details?: string[]
  gas_tips?: string[]
  security_warnings?: string[]
  step_by_step?: string[]
  helpful_links?: string[]
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  data?: ContractResponse
}

interface HelpSectionProps {
  setActiveAgent: (id: string | null) => void
}

const FAQ_ITEMS = [
  { q: 'What is ChainQuest?', a: 'ChainQuest is a play-to-earn browser game where you click to earn CQTokens, mint NFT characters, stake them for passive income, trade on the marketplace, and compete on the leaderboard.' },
  { q: 'How do I earn CQTokens?', a: 'You earn CQTokens by clicking in the Dashboard click zone. Your earning rate is multiplied by active NFT boosts and staking rewards. Higher leaderboard rank also increases your multiplier.' },
  { q: 'What are NFT rarities?', a: 'There are 4 rarity tiers: Common (basic stats), Rare (better stats, cyan glow), Epic (high stats, purple glow), and Legendary (best stats, gold glow). Higher rarity means better earning multipliers.' },
  { q: 'How does NFT fusion work?', a: 'Select 2 NFTs in your Inventory and click Fuse. The resulting NFT inherits the best stats from both parents plus a bonus, and its rarity may increase by one tier.' },
  { q: 'What is staking?', a: 'Staking locks your NFTs to passively earn CQTokens. Each staked NFT has a cooldown period. After cooldown, you can claim accrued rewards or unstake.' },
  { q: 'How does the marketplace work?', a: 'Browse and buy NFTs listed by other players, or list your own NFTs for sale. Prices are in CQTokens. All transactions are reflected in your token balance and inventory.' },
]

const SUGGESTED_QUESTIONS = [
  'How does minting work?',
  'Gas optimization tips',
  'Explain staking rewards',
  'NFT fusion mechanics',
]

export default function HelpSection({ setActiveAgent }: HelpSectionProps) {
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatLoading, setChatLoading] = useState(false)

  const handleSend = async (msg?: string) => {
    const text = msg ?? chatInput.trim()
    if (!text) return
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', content: text }])
    setChatLoading(true)
    setActiveAgent(CONTRACT_AGENT_ID)
    try {
      const result = await callAIAgent(text, CONTRACT_AGENT_ID)
      if (result.success && result?.response?.result) {
        const data = result.response.result as ContractResponse
        setChatMessages(prev => [...prev, { role: 'assistant', content: data.explanation ?? 'Here is the information:', data }])
      } else {
        setChatMessages(prev => [...prev, { role: 'assistant', content: result?.error ?? 'Sorry, an error occurred.' }])
      }
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Network error. Please try again.' }])
    }
    setChatLoading(false)
    setActiveAgent(null)
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <GiHelp className="w-6 h-6 text-primary" /> Help & Contract Advisor
      </h2>

      <Accordion type="single" collapsible className="space-y-2">
        {FAQ_ITEMS.map((item, i) => (
          <AccordionItem key={i} value={`faq-${i}`} className="bg-card/80 backdrop-blur-xl border border-border/30 rounded px-4">
            <AccordionTrigger className="text-foreground text-sm hover:no-underline">{item.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground text-sm">{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Card className="bg-card/80 backdrop-blur-xl border border-border/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-2">
            <BiChip className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-foreground">Smart Contract Advisor</h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q, i) => (
              <Button key={i} variant="outline" size="sm" onClick={() => handleSend(q)} className="text-xs border-border/30 text-foreground hover:bg-primary/10 hover:text-primary">
                {q}
              </Button>
            ))}
          </div>

          <ScrollArea className="h-80 border border-border/20 rounded p-3 bg-background/50">
            <div className="space-y-4">
              {chatMessages.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">Ask a question about smart contracts, gas, or game mechanics.</p>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  {msg.role === 'user' ? (
                    <div className="inline-block bg-primary/20 text-foreground rounded px-3 py-2 text-sm max-w-[80%]">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="bg-muted/30 border border-border/20 rounded p-3 space-y-3 max-w-[90%]">
                      {msg.content && <p className="text-sm text-foreground/90">{msg.content}</p>}
                      {msg.data && (
                        <>
                          {Array.isArray(msg.data.technical_details) && msg.data.technical_details.length > 0 && (
                            <div>
                              <h5 className="text-xs font-bold text-primary mb-1">Technical Details</h5>
                              <ul className="space-y-1">
                                {msg.data.technical_details.map((d, j) => (
                                  <li key={j} className="text-xs text-foreground/80 flex gap-2">
                                    <BiChip className="w-3 h-3 mt-0.5 text-primary shrink-0" />{d}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {Array.isArray(msg.data.gas_tips) && msg.data.gas_tips.length > 0 && (
                            <div>
                              <h5 className="text-xs font-bold text-accent mb-1">Gas Tips</h5>
                              <ul className="space-y-1">
                                {msg.data.gas_tips.map((g, j) => (
                                  <li key={j} className="text-xs text-foreground/80 flex gap-2">
                                    <FiCheckCircle className="w-3 h-3 mt-0.5 text-accent shrink-0" />{g}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {Array.isArray(msg.data.security_warnings) && msg.data.security_warnings.length > 0 && (
                            <div>
                              <h5 className="text-xs font-bold text-destructive mb-1">Security Warnings</h5>
                              <ul className="space-y-1">
                                {msg.data.security_warnings.map((w, j) => (
                                  <li key={j} className="text-xs text-destructive/90 flex gap-2">
                                    <FiAlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />{w}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {Array.isArray(msg.data.step_by_step) && msg.data.step_by_step.length > 0 && (
                            <div>
                              <h5 className="text-xs font-bold text-primary mb-1">Step by Step</h5>
                              <ol className="space-y-1">
                                {msg.data.step_by_step.map((s, j) => (
                                  <li key={j} className="text-xs text-foreground/80 flex gap-2">
                                    <span className="text-primary font-mono shrink-0">{j + 1}.</span>{s}
                                  </li>
                                ))}
                              </ol>
                            </div>
                          )}
                          {Array.isArray(msg.data.helpful_links) && msg.data.helpful_links.length > 0 && (
                            <div>
                              <h5 className="text-xs font-bold text-primary mb-1">Helpful Links</h5>
                              <ul className="space-y-1">
                                {msg.data.helpful_links.map((l, j) => (
                                  <li key={j} className="text-xs text-primary/80 flex items-center gap-1">
                                    <FiExternalLink className="w-3 h-3 shrink-0" />{l}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {chatLoading && (
                <div className="space-y-2 max-w-[80%]">
                  <Skeleton className="h-4 w-full bg-muted" />
                  <Skeleton className="h-4 w-3/4 bg-muted" />
                  <Skeleton className="h-4 w-5/6 bg-muted" />
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="flex gap-2">
            <Input
              placeholder="Ask about contracts, gas, security..."
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              className="bg-input border-border/30 text-foreground"
            />
            <Button onClick={() => handleSend()} disabled={chatLoading || !chatInput.trim()} className="bg-primary text-primary-foreground">
              <HiOutlinePaperAirplane className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
