'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FiSend, FiMapPin, FiDollarSign, FiHeart, FiStar, FiMessageCircle, FiTrendingUp, FiUsers, FiCalendar, FiHome, FiHelpCircle, FiBarChart2, FiChevronDown, FiChevronUp, FiX, FiCheck, FiAlertTriangle, FiArrowRight, FiCompass, FiSun, FiMoon, FiCoffee, FiPlus, FiMinus, FiSearch, FiLoader } from 'react-icons/fi'

// ===================== CONSTANTS =====================

const TRAVEL_PLANNER_AGENT_ID = "699be053419f90a626c419d6"
const PROPERTY_RECOMMENDATION_AGENT_ID = "699be09253a334d5ec0bf197"
const BUDGET_OPTIMIZATION_AGENT_ID = "699be092336f11cbaf47f265"
const CUSTOMER_SUPPORT_AGENT_ID = "699be093419f90a626c41a12"
const HOST_ASSISTANT_AGENT_ID = "699be093419f90a626c41a14"
const ANALYTICS_INSIGHTS_AGENT_ID = "699be0937edd52ed49053ad7"

const AGENTS_INFO = [
  { id: TRAVEL_PLANNER_AGENT_ID, name: "Travel Planner", purpose: "Day-wise itineraries & area suggestions" },
  { id: PROPERTY_RECOMMENDATION_AGENT_ID, name: "Property Recommender", purpose: "Ranked property recommendations" },
  { id: BUDGET_OPTIMIZATION_AGENT_ID, name: "Budget Optimizer", purpose: "Budget breakdowns & savings tips" },
  { id: CUSTOMER_SUPPORT_AGENT_ID, name: "Customer Support", purpose: "Booking queries & issue resolution" },
  { id: HOST_ASSISTANT_AGENT_ID, name: "Host Assistant", purpose: "Pricing & improvement tips for hosts" },
  { id: ANALYTICS_INSIGHTS_AGENT_ID, name: "Analytics & Insights", purpose: "Trends, popular locations & data insights" },
]

// ===================== TYPES =====================

interface ChatMessage {
  role: 'user' | 'agent'
  content: string
  data?: any
}

interface ItineraryDay {
  day: number
  title: string
  morning: string
  afternoon: string
  evening: string
  area: string
  tips: string
}

interface TravelPlannerResponse {
  message?: string
  itinerary?: ItineraryDay[]
  suggested_areas?: string[]
  has_itinerary?: boolean
}

interface PropertyItem {
  name: string
  type: string
  price_per_night: string
  rating: number
  relevance_score: number
  amenities: string[]
  neighborhood: string
  why_recommended: string
}

interface PropertyResponse {
  message?: string
  properties?: PropertyItem[]
  has_recommendations?: boolean
}

interface BudgetCategory {
  category: string
  amount: string
  percentage: number
  tips: string
}

interface SavingsTip {
  tip: string
  potential_savings: string
}

interface BudgetResponse {
  message?: string
  budget_breakdown?: BudgetCategory[]
  savings_tips?: SavingsTip[]
  budget_score?: number
  has_breakdown?: boolean
}

interface FAQItem {
  question: string
  answer: string
}

interface SupportResponse {
  message?: string
  category?: string
  resolved?: boolean
  escalated?: boolean
  faq_items?: FAQItem[]
}

interface PricingSuggestion {
  suggestion: string
  reasoning: string
  priority: string
}

interface ImprovementTip {
  tip: string
  impact: string
  priority: string
}

interface HostResponse {
  message?: string
  pricing_suggestions?: PricingSuggestion[]
  improvement_tips?: ImprovementTip[]
  has_suggestions?: boolean
}

interface TrendItem {
  trend: string
  detail: string
  impact: string
}

interface AnalyticsResponse {
  message?: string
  trends?: TrendItem[]
  popular_locations?: string[]
  recommendations?: string[]
  has_insights?: boolean
}

// ===================== SAMPLE DATA =====================

const SAMPLE_TRAVEL: TravelPlannerResponse = {
  message: "Here's your 3-day Florence itinerary! I've curated a blend of art, culture, and culinary experiences in the heart of Tuscany.",
  has_itinerary: true,
  suggested_areas: ["Duomo Area", "Oltrarno", "Santa Croce", "San Lorenzo"],
  itinerary: [
    { day: 1, title: "Renaissance Treasures", morning: "Visit the Uffizi Gallery to see Botticelli's Birth of Venus and works by Leonardo da Vinci", afternoon: "Explore the Duomo complex -- climb Brunelleschi's dome for panoramic views of Florence", evening: "Dinner at a traditional trattoria in the Oltrarno district, try the bistecca alla fiorentina", area: "Duomo / Centro Storico", tips: "Book Uffizi tickets online in advance to skip the line. Wear comfortable shoes for the dome climb (463 steps)." },
    { day: 2, title: "Art & Gardens", morning: "Tour the Accademia Gallery to see Michelangelo's David, then stroll through San Lorenzo Market", afternoon: "Cross the Ponte Vecchio and spend the afternoon in the Boboli Gardens and Pitti Palace", evening: "Sunset aperitivo at Piazzale Michelangelo with breathtaking views of the city skyline", area: "Oltrarno / Boboli", tips: "The Boboli Gardens are extensive -- bring water and sunscreen. San Lorenzo market is great for leather goods." },
    { day: 3, title: "Hidden Gems & Farewell", morning: "Visit the lesser-known Bargello Museum for Renaissance sculptures, then explore the Santa Croce basilica", afternoon: "Take a cooking class to learn handmade pasta and traditional Tuscan sauces", evening: "Final passeggiata along the Arno river, gelato at Vivoli -- one of Florence's oldest gelaterias", area: "Santa Croce", tips: "Book the cooking class at least a week in advance. Vivoli has been making gelato since 1930." },
  ]
}

const SAMPLE_PROPERTIES: PropertyResponse = {
  message: "Based on your preferences for a romantic getaway in Paris, here are my top property recommendations with excellent locations and amenities.",
  has_recommendations: true,
  properties: [
    { name: "Le Marais Luxury Apartment", type: "Entire Apartment", price_per_night: "$185", rating: 4.9, relevance_score: 95, amenities: ["WiFi", "Kitchen", "Washer", "Air Conditioning", "Balcony"], neighborhood: "Le Marais, 4th Arr.", why_recommended: "Perfect location in the historic Le Marais district, walking distance to Notre-Dame and Centre Pompidou. The balcony offers charming Parisian rooftop views." },
    { name: "Saint-Germain Boutique Studio", type: "Studio", price_per_night: "$145", rating: 4.8, relevance_score: 90, amenities: ["WiFi", "Coffee Machine", "Heating", "Elevator"], neighborhood: "Saint-Germain-des-Pres, 6th Arr.", why_recommended: "Located in the literary heart of Paris, surrounded by charming cafes and bookshops. Ideal for couples seeking a quintessential Parisian experience." },
    { name: "Montmartre Artist's Loft", type: "Loft", price_per_night: "$160", rating: 4.7, relevance_score: 87, amenities: ["WiFi", "Kitchen", "Workspace", "City View"], neighborhood: "Montmartre, 18th Arr.", why_recommended: "Bohemian charm with stunning views of Sacre-Coeur. The artistic neighborhood is perfect for evening strolls and discovering local restaurants." },
  ]
}

const SAMPLE_BUDGET: BudgetResponse = {
  message: "I've optimized your $3,000 budget for a 7-day trip to Tokyo. Here's a detailed breakdown with smart savings strategies to maximize your experience.",
  has_breakdown: true,
  budget_score: 8,
  budget_breakdown: [
    { category: "Accommodation", amount: "$980", percentage: 33, tips: "Consider staying in Shinjuku for central access. Mix 4 nights in a hotel with 3 nights in a traditional ryokan for a unique experience." },
    { category: "Transportation", amount: "$450", percentage: 15, tips: "Get a 7-day Japan Rail Pass ($280) plus a Suica card for subway rides. Much cheaper than individual tickets." },
    { category: "Food & Dining", amount: "$630", percentage: 21, tips: "Eat at local ramen shops and conveyor belt sushi for lunch ($8-15). Save splurge meals for dinner at izakayas." },
    { category: "Activities & Attractions", amount: "$540", percentage: 18, tips: "Many temples and shrines are free. Book teamLab Borderless and Robot Restaurant in advance for best prices." },
    { category: "Miscellaneous", amount: "$400", percentage: 13, tips: "Set aside for shopping in Akihabara, souvenirs, and pocket WiFi rental. Currency exchange at airport ATMs has the best rates." },
  ],
  savings_tips: [
    { tip: "Book flights 6-8 weeks in advance and fly mid-week for 20-30% savings", potential_savings: "$200-400" },
    { tip: "Use convenience stores (konbini) for affordable, quality breakfast options", potential_savings: "$120" },
    { tip: "Visit free observation decks at Tokyo Metropolitan Government Building instead of paid ones", potential_savings: "$30-50" },
  ]
}

const SAMPLE_SUPPORT: SupportResponse = {
  message: "I understand you'd like to check on your refund status. I've located your booking #HH-78432. Your refund of $345 was processed on Feb 15th and should appear in your account within 5-7 business days. If you don't see it by Feb 22nd, please reach out again and we'll escalate with our payment team.",
  category: "refund",
  resolved: true,
  escalated: false,
  faq_items: [
    { question: "How long do refunds typically take?", answer: "Refunds are processed within 3-5 business days. Bank processing may add an additional 2-3 business days depending on your financial institution." },
    { question: "Can I get a full refund if I cancel?", answer: "Full refunds are available for cancellations made at least 48 hours before check-in. Cancellations within 48 hours may incur a fee depending on the host's cancellation policy." },
    { question: "What if my refund is delayed?", answer: "If your refund hasn't appeared after 10 business days, contact us and we'll initiate a trace with our payment processor. Have your booking number ready." },
  ]
}

const SAMPLE_HOST: HostResponse = {
  message: "Based on your property analysis in downtown Austin, here are actionable pricing strategies and improvement recommendations to boost your bookings and revenue.",
  has_suggestions: true,
  pricing_suggestions: [
    { suggestion: "Increase weekend rates by 15-20% during SXSW and Austin City Limits festival periods", reasoning: "Event-driven demand consistently pushes occupancy above 95% in your area. Current pricing leaves significant revenue on the table during peak events.", priority: "high" },
    { suggestion: "Offer a 10% discount for stays of 7+ nights", reasoning: "Long-stay guests reduce turnover costs and cleaning frequency. Your area attracts remote workers who prefer weekly bookings.", priority: "medium" },
    { suggestion: "Implement dynamic pricing with seasonal adjustments -- lower rates in January and August (slow months)", reasoning: "Filling gaps in low-demand periods maintains consistent income. A 15% reduction in slow months can increase occupancy by 25%.", priority: "low" },
  ],
  improvement_tips: [
    { tip: "Add a dedicated workspace with ergonomic chair and monitor", impact: "Could increase bookings by 20% from remote workers -- the fastest growing segment", priority: "high" },
    { tip: "Install a smart lock for seamless self-check-in", impact: "Eliminates key handoff logistics and earns a 'Self Check-in' badge, boosting search visibility", priority: "medium" },
    { tip: "Create a digital guidebook with local restaurant recommendations", impact: "Improves guest experience and can lead to 0.2-0.4 star rating improvement on average", priority: "low" },
  ]
}

const SAMPLE_ANALYTICS: AnalyticsResponse = {
  message: "Here's your Q1 2025 platform analytics summary. Key highlights include a 23% increase in bookings compared to Q4 2024, driven by strong demand in coastal and mountain destinations.",
  has_insights: true,
  trends: [
    { trend: "Remote Work Travel Surge", detail: "Bookings for properties with dedicated workspaces increased 45% year-over-year. Average stay duration for these properties is 12.3 nights vs. 4.1 nights for standard listings.", impact: "Properties with workspace amenities earn 2.3x more revenue per month" },
    { trend: "Sustainable Travel Premium", detail: "Eco-certified properties command an 18% price premium and maintain 12% higher occupancy rates. Guest reviews mentioning sustainability increased 67%.", impact: "Adding eco-friendly features can justify higher pricing without reducing demand" },
    { trend: "Last-Minute Booking Growth", detail: "Bookings made within 48 hours of check-in grew 32%. Mobile bookings now account for 71% of last-minute reservations.", impact: "Hosts with flexible check-in and instant booking see 28% more last-minute revenue" },
  ],
  popular_locations: ["Lisbon, Portugal", "Bali, Indonesia", "Tulum, Mexico", "Kyoto, Japan", "Amalfi Coast, Italy"],
  recommendations: [
    "Expand property listings in Lisbon and Tulum -- both showing 40%+ demand growth with limited supply",
    "Introduce a 'Work-Friendly' certification badge to capture the remote work segment",
    "Launch seasonal pricing recommendations to help hosts optimize rates during shoulder seasons",
    "Invest in mobile app UX for last-minute bookings -- conversion rate is 15% lower than desktop",
  ]
}

// ===================== HELPERS =====================

function safeParseResult(result: any): any {
  if (!result) return {}
  if (typeof result === 'string') {
    try { return JSON.parse(result) } catch { return { message: result } }
  }
  if (typeof result === 'object') {
    if (result.message || result.itinerary || result.properties || result.budget_breakdown || result.trends || result.pricing_suggestions || result.faq_items) {
      return result
    }
    for (const key of Object.keys(result)) {
      if (typeof result[key] === 'string') {
        try {
          const parsed = JSON.parse(result[key])
          if (typeof parsed === 'object') return parsed
        } catch { /* continue */ }
      }
    }
    return result
  }
  return {}
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getPriorityColor(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'bg-red-100 text-red-800 border-red-200'
  if (p === 'medium') return 'bg-amber-100 text-amber-800 border-amber-200'
  return 'bg-green-100 text-green-800 border-green-200'
}

function renderStars(rating: number) {
  const stars = []
  const r = rating ?? 0
  for (let i = 0; i < 5; i++) {
    stars.push(
      <FiStar
        key={i}
        className={`w-3.5 h-3.5 ${i < Math.round(r) ? 'fill-amber-500 text-amber-500' : 'text-muted-foreground/40'}`}
      />
    )
  }
  return <div className="flex items-center gap-0.5">{stars}</div>
}

// ===================== ERROR BOUNDARY =====================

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
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ===================== SUB-COMPONENTS =====================

function SkeletonCard() {
  return (
    <div className="bg-card rounded-lg border border-[hsl(35,20%,85%)] p-4 space-y-3 animate-pulse">
      <div className="h-4 bg-muted rounded w-3/4" />
      <div className="h-3 bg-muted rounded w-1/2" />
      <div className="h-3 bg-muted rounded w-full" />
      <div className="h-3 bg-muted rounded w-2/3" />
    </div>
  )
}

function SkeletonChat() {
  return (
    <div className="flex items-start gap-3 animate-pulse">
      <div className="w-8 h-8 rounded-full bg-muted flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2" />
        <div className="h-3 bg-muted rounded w-2/3" />
      </div>
    </div>
  )
}

function ChatBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${isUser ? 'bg-primary text-primary-foreground rounded-br-md' : 'bg-card text-card-foreground border border-[hsl(35,20%,85%)] rounded-bl-md'}`}>
        <div className="text-sm font-sans">{renderMarkdown(msg.content)}</div>
      </div>
    </div>
  )
}

function ChatInput({ value, onChange, onSend, loading, placeholder }: { value: string; onChange: (v: string) => void; onSend: () => void; loading: boolean; placeholder?: string }) {
  return (
    <div className="flex items-center gap-2 p-3 bg-card border-t border-[hsl(35,20%,85%)]">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend() } }}
        placeholder={placeholder ?? "Type your message..."}
        className="flex-1 bg-background border-[hsl(35,20%,85%)] font-sans text-sm"
        disabled={loading}
      />
      <button
        onClick={onSend}
        disabled={loading || !value.trim()}
        className="p-2.5 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiSend className="w-4 h-4" />}
      </button>
    </div>
  )
}

function QuickChips({ chips, onSelect }: { chips: string[]; onSelect: (chip: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 px-3 py-2">
      {chips.map((chip) => (
        <button
          key={chip}
          onClick={() => onSelect(chip)}
          className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-full text-xs font-sans hover:bg-primary hover:text-primary-foreground transition-all duration-200"
        >
          {chip}
        </button>
      ))}
    </div>
  )
}

// ===================== PLAN TRIP TAB =====================

function PlanTripTab({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [travelData, setTravelData] = useState<TravelPlannerResponse | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const sessionId = useRef(`tp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)

  useEffect(() => {
    if (showSample) {
      setTravelData(SAMPLE_TRAVEL)
      setMessages([
        { role: 'user', content: "Plan a 3-day trip to Florence, Italy. I love art, history, and great food!" },
        { role: 'agent', content: SAMPLE_TRAVEL.message ?? '' }
      ])
    } else {
      setTravelData(null)
      setMessages([])
    }
  }, [showSample])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(async (text?: string) => {
    const msg = text ?? input.trim()
    if (!msg) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    setActiveAgentId(TRAVEL_PLANNER_AGENT_ID)

    try {
      const result = await callAIAgent(msg, TRAVEL_PLANNER_AGENT_ID, { session_id: sessionId.current })
      if (result.success) {
        const data = safeParseResult(result?.response?.result) as TravelPlannerResponse
        setTravelData(data)
        setMessages(prev => [...prev, { role: 'agent', content: data?.message ?? 'Here are your travel suggestions.' }])
      } else {
        setMessages(prev => [...prev, { role: 'agent', content: result?.error ?? 'Sorry, something went wrong. Please try again.' }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'agent', content: 'An unexpected error occurred. Please try again.' }])
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [input, setActiveAgentId])

  const itinerary = Array.isArray(travelData?.itinerary) ? travelData.itinerary : []
  const suggestedAreas = Array.isArray(travelData?.suggested_areas) ? travelData.suggested_areas : []

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      {/* Chat Panel */}
      <div className="flex-[3] flex flex-col bg-card rounded-lg border border-[hsl(35,20%,85%)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[hsl(35,20%,85%)] bg-card">
          <h3 className="font-serif text-lg font-semibold flex items-center gap-2"><FiCompass className="w-5 h-5 text-primary" /> Trip Planner</h3>
          <p className="text-xs text-muted-foreground font-sans">Tell me about your dream trip and I will craft the perfect itinerary</p>
        </div>
        <ScrollArea className="flex-1 p-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <FiCompass className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <h4 className="font-serif text-lg text-muted-foreground mb-2">Tell me where you would like to go!</h4>
              <p className="text-xs text-muted-foreground font-sans max-w-sm">Share your destination, travel dates, budget, and interests. I will create a personalized day-by-day itinerary.</p>
            </div>
          )}
          {messages.map((msg, i) => <ChatBubble key={i} msg={msg} />)}
          {loading && <SkeletonChat />}
          <div ref={chatEndRef} />
        </ScrollArea>
        <QuickChips chips={["Plan a vacation", "Work trip itinerary", "Family holiday", "Adventure travel", "Weekend getaway"]} onSelect={(c) => handleSend(c)} />
        <ChatInput value={input} onChange={setInput} onSend={() => handleSend()} loading={loading} placeholder="Where would you like to travel?" />
      </div>

      {/* Itinerary Panel */}
      <div className="flex-[2] flex flex-col bg-card rounded-lg border border-[hsl(35,20%,85%)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[hsl(35,20%,85%)]">
          <h3 className="font-serif text-lg font-semibold flex items-center gap-2"><FiCalendar className="w-5 h-5 text-primary" /> Itinerary</h3>
        </div>
        <ScrollArea className="flex-1 p-4">
          {suggestedAreas.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-muted-foreground font-sans mb-2">Suggested Areas</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestedAreas.map((area, i) => (
                  <Badge key={i} variant="secondary" className="text-xs font-sans"><FiMapPin className="w-3 h-3 mr-1" />{area}</Badge>
                ))}
              </div>
            </div>
          )}
          {itinerary.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <FiCalendar className="w-10 h-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground font-sans">Your day-by-day itinerary will appear here</p>
            </div>
          )}
          {loading && itinerary.length === 0 && (
            <div className="space-y-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}
          <div className="space-y-3">
            {itinerary.map((day, i) => (
              <Card key={i} className="border-[hsl(35,20%,85%)] shadow-sm">
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center justify-between">
                    <Badge className="text-xs font-sans">Day {day?.day ?? (i + 1)}</Badge>
                    <Badge variant="outline" className="text-xs font-sans"><FiMapPin className="w-3 h-3 mr-1" />{day?.area ?? ''}</Badge>
                  </div>
                  <CardTitle className="text-base font-serif mt-1">{day?.title ?? ''}</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <FiSun className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground font-sans">Morning</p>
                      <p className="text-sm font-sans">{day?.morning ?? ''}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <FiCoffee className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground font-sans">Afternoon</p>
                      <p className="text-sm font-sans">{day?.afternoon ?? ''}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <FiMoon className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground font-sans">Evening</p>
                      <p className="text-sm font-sans">{day?.evening ?? ''}</p>
                    </div>
                  </div>
                  {day?.tips && (
                    <div className="mt-2 p-2 bg-secondary/50 rounded-md">
                      <p className="text-xs text-muted-foreground font-sans"><strong>Tip:</strong> {day.tips}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}

// ===================== FIND PROPERTIES TAB =====================

function FindPropertiesTab({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [propertyData, setPropertyData] = useState<PropertyResponse | null>(null)
  const [wishlist, setWishlist] = useState<Set<string>>(new Set())
  const [compareList, setCompareList] = useState<PropertyItem[]>([])
  const [showCompare, setShowCompare] = useState(false)
  const [showChat, setShowChat] = useState(true)
  const [expandedCard, setExpandedCard] = useState<string | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const sessionId = useRef(`pr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)

  useEffect(() => {
    if (showSample) {
      setPropertyData(SAMPLE_PROPERTIES)
      setMessages([
        { role: 'user', content: "Find romantic apartments in Paris for a couple, budget around $150-200/night" },
        { role: 'agent', content: SAMPLE_PROPERTIES.message ?? '' }
      ])
    } else {
      setPropertyData(null)
      setMessages([])
    }
  }, [showSample])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(async (text?: string) => {
    const msg = text ?? input.trim()
    if (!msg) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    setActiveAgentId(PROPERTY_RECOMMENDATION_AGENT_ID)

    try {
      const result = await callAIAgent(msg, PROPERTY_RECOMMENDATION_AGENT_ID, { session_id: sessionId.current })
      if (result.success) {
        const data = safeParseResult(result?.response?.result) as PropertyResponse
        setPropertyData(data)
        setMessages(prev => [...prev, { role: 'agent', content: data?.message ?? 'Here are my recommendations.' }])
      } else {
        setMessages(prev => [...prev, { role: 'agent', content: result?.error ?? 'Something went wrong.' }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'agent', content: 'An unexpected error occurred.' }])
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [input, setActiveAgentId])

  const properties = Array.isArray(propertyData?.properties) ? propertyData.properties : []

  const toggleWishlist = (name: string) => {
    setWishlist(prev => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const toggleCompare = (prop: PropertyItem) => {
    setCompareList(prev => {
      const exists = prev.find(p => p.name === prop.name)
      if (exists) return prev.filter(p => p.name !== prop.name)
      if (prev.length >= 3) return prev
      return [...prev, prop]
    })
  }

  const gradients = [
    'from-amber-800/20 via-amber-600/10 to-orange-700/20',
    'from-emerald-800/20 via-teal-600/10 to-green-700/20',
    'from-indigo-800/20 via-purple-600/10 to-blue-700/20',
    'from-rose-800/20 via-pink-600/10 to-red-700/20',
    'from-cyan-800/20 via-sky-600/10 to-blue-700/20',
    'from-violet-800/20 via-fuchsia-600/10 to-purple-700/20',
  ]

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      {/* Properties Grid */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-serif text-lg font-semibold">Properties</h3>
            <p className="text-xs text-muted-foreground font-sans">{properties.length > 0 ? `${properties.length} recommendations found` : 'Ask for recommendations to see results'}</p>
          </div>
          <div className="flex items-center gap-2">
            {compareList.length > 0 && (
              <button onClick={() => setShowCompare(true)} className="px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-sans hover:opacity-90 transition-all flex items-center gap-1">
                Compare ({compareList.length})
              </button>
            )}
            <button onClick={() => setShowChat(!showChat)} className="p-2 bg-secondary rounded-lg hover:bg-primary hover:text-primary-foreground transition-all">
              <FiMessageCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
        <ScrollArea className="flex-1">
          {properties.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <FiSearch className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <h4 className="font-serif text-lg text-muted-foreground mb-2">Ask for property recommendations</h4>
              <p className="text-xs text-muted-foreground font-sans max-w-sm">Tell us your destination, budget, group size, and preferences to see results here.</p>
            </div>
          )}
          {loading && properties.length === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
            {properties.map((prop, i) => (
              <Card key={i} className="border-[hsl(35,20%,85%)] shadow-sm overflow-hidden hover:shadow-md transition-all duration-200">
                <div className={`h-32 bg-gradient-to-br ${gradients[i % gradients.length]} flex items-center justify-center relative`}>
                  <FiHome className="w-10 h-10 text-muted-foreground/30" />
                  <button onClick={() => toggleWishlist(prop?.name ?? '')} className="absolute top-2 right-2 p-1.5 bg-white/80 rounded-full hover:bg-white transition-all">
                    <FiHeart className={`w-4 h-4 ${wishlist.has(prop?.name ?? '') ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
                  </button>
                  <div className="absolute top-2 left-2">
                    <input type="checkbox" checked={compareList.some(p => p.name === prop.name)} onChange={() => toggleCompare(prop)} className="w-4 h-4 rounded accent-primary cursor-pointer" title="Select to compare" />
                  </div>
                </div>
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif font-semibold text-sm truncate">{prop?.name ?? 'Unnamed Property'}</h4>
                      <p className="text-xs text-muted-foreground font-sans flex items-center gap-1"><FiMapPin className="w-3 h-3" />{prop?.neighborhood ?? ''}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs font-sans flex-shrink-0 ml-2">{prop?.type ?? ''}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {renderStars(prop?.rating ?? 0)}
                      <span className="text-xs text-muted-foreground font-sans ml-1">{prop?.rating ?? 0}</span>
                    </div>
                    <span className="font-serif font-bold text-primary text-sm">{prop?.price_per_night ?? ''}<span className="text-xs font-normal text-muted-foreground">/night</span></span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge className="text-xs font-sans bg-accent text-accent-foreground">Score: {prop?.relevance_score ?? 0}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {Array.isArray(prop?.amenities) && prop.amenities.slice(0, 4).map((a, j) => (
                      <span key={j} className="px-1.5 py-0.5 bg-secondary text-secondary-foreground rounded text-[10px] font-sans">{a}</span>
                    ))}
                    {Array.isArray(prop?.amenities) && prop.amenities.length > 4 && (
                      <span className="px-1.5 py-0.5 bg-secondary text-secondary-foreground rounded text-[10px] font-sans">+{prop.amenities.length - 4}</span>
                    )}
                  </div>
                  <button onClick={() => setExpandedCard(expandedCard === prop.name ? null : prop.name)} className="text-xs text-primary font-sans flex items-center gap-1 hover:underline">
                    Why recommended {expandedCard === prop.name ? <FiChevronUp className="w-3 h-3" /> : <FiChevronDown className="w-3 h-3" />}
                  </button>
                  {expandedCard === prop.name && (
                    <p className="text-xs text-muted-foreground font-sans p-2 bg-secondary/50 rounded">{prop?.why_recommended ?? ''}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Sidebar */}
      {showChat && (
        <div className="w-80 flex flex-col bg-card rounded-lg border border-[hsl(35,20%,85%)] overflow-hidden flex-shrink-0">
          <div className="px-3 py-2.5 border-b border-[hsl(35,20%,85%)] flex items-center justify-between">
            <h4 className="font-serif text-sm font-semibold flex items-center gap-1.5"><FiSearch className="w-4 h-4 text-primary" /> Property Finder</h4>
            <button onClick={() => setShowChat(false)} className="p-1 hover:bg-secondary rounded"><FiX className="w-4 h-4" /></button>
          </div>
          <ScrollArea className="flex-1 p-3">
            {messages.length === 0 && (
              <div className="text-center py-10">
                <FiHome className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground font-sans">Describe your ideal stay</p>
              </div>
            )}
            {messages.map((msg, i) => <ChatBubble key={i} msg={msg} />)}
            {loading && <SkeletonChat />}
            <div ref={chatEndRef} />
          </ScrollArea>
          <ChatInput value={input} onChange={setInput} onSend={() => handleSend()} loading={loading} placeholder="Describe your ideal property..." />
        </div>
      )}

      {/* Compare Dialog */}
      <Dialog open={showCompare} onOpenChange={setShowCompare}>
        <DialogContent className="max-w-3xl bg-background">
          <DialogHeader>
            <DialogTitle className="font-serif">Compare Properties</DialogTitle>
            <DialogDescription className="font-sans text-sm">Side-by-side comparison of selected properties</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-4 mt-2">
            {compareList.map((prop, i) => (
              <div key={i} className="space-y-3 p-3 bg-card rounded-lg border border-[hsl(35,20%,85%)]">
                <h4 className="font-serif font-semibold text-sm">{prop?.name ?? ''}</h4>
                <div className="space-y-1.5 text-xs font-sans">
                  <div className="flex justify-between"><span className="text-muted-foreground">Type</span><span>{prop?.type ?? ''}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-semibold text-primary">{prop?.price_per_night ?? ''}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Rating</span><span>{prop?.rating ?? 0}/5</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Score</span><span>{prop?.relevance_score ?? 0}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Area</span><span>{prop?.neighborhood ?? ''}</span></div>
                  <div><span className="text-muted-foreground">Amenities</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {Array.isArray(prop?.amenities) && prop.amenities.map((a, j) => (
                        <span key={j} className="px-1.5 py-0.5 bg-secondary rounded text-[10px]">{a}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ===================== BUDGET TAB =====================

function BudgetTab({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [loading, setLoading] = useState(false)
  const [budgetData, setBudgetData] = useState<BudgetResponse | null>(null)
  const [form, setForm] = useState({ budget: '3000', destination: 'Tokyo, Japan', dateFrom: '', dateTo: '', groupSize: 2 })
  const sessionId = useRef(`bo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)

  useEffect(() => {
    if (showSample) {
      setBudgetData(SAMPLE_BUDGET)
    } else {
      setBudgetData(null)
    }
  }, [showSample])

  const handleOptimize = async () => {
    const msg = `Optimize a $${form.budget} budget for a trip to ${form.destination} for ${form.groupSize} ${form.groupSize === 1 ? 'person' : 'people'}${form.dateFrom ? ` from ${form.dateFrom}` : ''}${form.dateTo ? ` to ${form.dateTo}` : ''}`
    setLoading(true)
    setActiveAgentId(BUDGET_OPTIMIZATION_AGENT_ID)
    try {
      const result = await callAIAgent(msg, BUDGET_OPTIMIZATION_AGENT_ID, { session_id: sessionId.current })
      if (result.success) {
        const data = safeParseResult(result?.response?.result) as BudgetResponse
        setBudgetData(data)
      }
    } catch { /* handled */ } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const breakdown = Array.isArray(budgetData?.budget_breakdown) ? budgetData.budget_breakdown : []
  const savingsTips = Array.isArray(budgetData?.savings_tips) ? budgetData.savings_tips : []
  const budgetScore = budgetData?.budget_score ?? 0

  const categoryIcons: Record<string, React.ReactNode> = {
    accommodation: <FiHome className="w-4 h-4" />,
    transportation: <FiCompass className="w-4 h-4" />,
    food: <FiCoffee className="w-4 h-4" />,
    activities: <FiStar className="w-4 h-4" />,
    miscellaneous: <FiDollarSign className="w-4 h-4" />,
  }

  const getCategoryIcon = (cat: string) => {
    const key = (cat ?? '').toLowerCase()
    for (const [k, v] of Object.entries(categoryIcons)) {
      if (key.includes(k)) return v
    }
    return <FiDollarSign className="w-4 h-4" />
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      {/* Input Form */}
      <div className="w-80 flex-shrink-0">
        <Card className="border-[hsl(35,20%,85%)] shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg flex items-center gap-2"><FiDollarSign className="w-5 h-5 text-primary" /> Budget Details</CardTitle>
            <CardDescription className="font-sans text-xs">Enter your trip details for optimization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs font-sans text-muted-foreground">Total Budget ($)</Label>
              <Input type="number" value={form.budget} onChange={(e) => setForm(prev => ({ ...prev, budget: e.target.value }))} className="font-sans border-[hsl(35,20%,85%)] mt-1" placeholder="3000" />
            </div>
            <div>
              <Label className="text-xs font-sans text-muted-foreground">Destination</Label>
              <Input value={form.destination} onChange={(e) => setForm(prev => ({ ...prev, destination: e.target.value }))} className="font-sans border-[hsl(35,20%,85%)] mt-1" placeholder="Tokyo, Japan" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs font-sans text-muted-foreground">From</Label>
                <Input type="date" value={form.dateFrom} onChange={(e) => setForm(prev => ({ ...prev, dateFrom: e.target.value }))} className="font-sans border-[hsl(35,20%,85%)] mt-1 text-xs" />
              </div>
              <div>
                <Label className="text-xs font-sans text-muted-foreground">To</Label>
                <Input type="date" value={form.dateTo} onChange={(e) => setForm(prev => ({ ...prev, dateTo: e.target.value }))} className="font-sans border-[hsl(35,20%,85%)] mt-1 text-xs" />
              </div>
            </div>
            <div>
              <Label className="text-xs font-sans text-muted-foreground">Group Size</Label>
              <div className="flex items-center gap-3 mt-1">
                <button onClick={() => setForm(prev => ({ ...prev, groupSize: Math.max(1, prev.groupSize - 1) }))} className="p-1.5 bg-secondary rounded hover:bg-primary hover:text-primary-foreground transition-all"><FiMinus className="w-4 h-4" /></button>
                <span className="font-serif text-lg font-semibold w-8 text-center">{form.groupSize}</span>
                <button onClick={() => setForm(prev => ({ ...prev, groupSize: prev.groupSize + 1 }))} className="p-1.5 bg-secondary rounded hover:bg-primary hover:text-primary-foreground transition-all"><FiPlus className="w-4 h-4" /></button>
                <FiUsers className="w-4 h-4 text-muted-foreground ml-1" />
              </div>
            </div>
            <button onClick={handleOptimize} disabled={loading || !form.budget || !form.destination} className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg font-sans text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <><FiLoader className="w-4 h-4 animate-spin" /> Optimizing...</> : <><FiDollarSign className="w-4 h-4" /> Optimize Budget</>}
            </button>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {!budgetData && !loading && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <FiDollarSign className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <h4 className="font-serif text-lg text-muted-foreground mb-2">Enter your budget details</h4>
              <p className="text-xs text-muted-foreground font-sans max-w-sm">Fill in the form and click Optimize Budget to get a detailed breakdown with savings tips.</p>
            </div>
          )}
          {loading && !budgetData && (
            <div className="space-y-4">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}
          {budgetData && (
            <div className="space-y-4 pb-4">
              {/* Budget Score & Message */}
              <Card className="border-[hsl(35,20%,85%)] shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-16 h-16 rounded-full bg-primary flex items-center justify-center">
                      <span className="text-xl font-serif font-bold text-primary-foreground">{budgetScore}<span className="text-xs">/10</span></span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif font-semibold text-sm mb-1">Budget Score</h4>
                      <div className="text-sm font-sans text-muted-foreground">{renderMarkdown(budgetData?.message ?? '')}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Breakdown */}
              {breakdown.length > 0 && (
                <Card className="border-[hsl(35,20%,85%)] shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="font-serif text-base">Category Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {breakdown.map((cat, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-primary">{getCategoryIcon(cat?.category ?? '')}</span>
                            <span className="font-sans text-sm font-medium">{cat?.category ?? ''}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-semibold text-sm">{cat?.amount ?? ''}</span>
                            <Badge variant="secondary" className="text-xs font-sans">{cat?.percentage ?? 0}%</Badge>
                          </div>
                        </div>
                        <Progress value={cat?.percentage ?? 0} className="h-2" />
                        {cat?.tips && <p className="text-xs text-muted-foreground font-sans pl-6">{cat.tips}</p>}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Savings Tips */}
              {savingsTips.length > 0 && (
                <Card className="border-[hsl(35,20%,85%)] shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="font-serif text-base flex items-center gap-2"><FiTrendingUp className="w-4 h-4 text-accent" /> Savings Tips</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {savingsTips.map((tip, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg">
                        <FiCheck className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm font-sans">{tip?.tip ?? ''}</p>
                          <Badge variant="outline" className="text-xs font-sans mt-1">Save {tip?.potential_savings ?? ''}</Badge>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}

// ===================== SUPPORT TAB =====================

function SupportTab({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [supportData, setSupportData] = useState<SupportResponse | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const sessionId = useRef(`cs_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)

  useEffect(() => {
    if (showSample) {
      setSupportData(SAMPLE_SUPPORT)
      setMessages([
        { role: 'user', content: "I'd like to check the status of my refund for booking #HH-78432" },
        { role: 'agent', content: SAMPLE_SUPPORT.message ?? '' }
      ])
    } else {
      setSupportData(null)
      setMessages([])
    }
  }, [showSample])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(async (text?: string) => {
    const msg = text ?? input.trim()
    if (!msg) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    setActiveAgentId(CUSTOMER_SUPPORT_AGENT_ID)

    try {
      const result = await callAIAgent(msg, CUSTOMER_SUPPORT_AGENT_ID, { session_id: sessionId.current })
      if (result.success) {
        const data = safeParseResult(result?.response?.result) as SupportResponse
        setSupportData(data)
        setMessages(prev => [...prev, { role: 'agent', content: data?.message ?? 'How can I help you further?' }])
      } else {
        setMessages(prev => [...prev, { role: 'agent', content: result?.error ?? 'Something went wrong.' }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'agent', content: 'An unexpected error occurred.' }])
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [input, setActiveAgentId])

  const faqItems = Array.isArray(supportData?.faq_items) ? supportData.faq_items : []

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      {/* Chat */}
      <div className="flex-[3] flex flex-col bg-card rounded-lg border border-[hsl(35,20%,85%)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[hsl(35,20%,85%)]">
          <h3 className="font-serif text-lg font-semibold flex items-center gap-2"><FiHelpCircle className="w-5 h-5 text-primary" /> Customer Support</h3>
          <p className="text-xs text-muted-foreground font-sans">We are here to help with booking queries, cancellations, and more</p>
        </div>

        {/* Escalation Banner */}
        {supportData?.escalated && (
          <div className="mx-4 mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2">
            <FiAlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <p className="text-xs font-sans text-amber-800">This issue has been escalated to our specialist team for further investigation.</p>
          </div>
        )}

        {/* Status Indicators */}
        {supportData && (
          <div className="flex items-center gap-3 px-4 pt-3">
            {supportData?.category && <Badge variant="secondary" className="text-xs font-sans capitalize">{supportData.category}</Badge>}
            {supportData?.resolved && <Badge className="text-xs font-sans bg-green-100 text-green-800 border-green-200"><FiCheck className="w-3 h-3 mr-1" />Resolved</Badge>}
            {supportData?.escalated && <Badge className="text-xs font-sans bg-amber-100 text-amber-800 border-amber-200"><FiAlertTriangle className="w-3 h-3 mr-1" />Escalated</Badge>}
          </div>
        )}

        <ScrollArea className="flex-1 p-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <FiHelpCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <h4 className="font-serif text-lg text-muted-foreground mb-2">How can we help?</h4>
              <p className="text-xs text-muted-foreground font-sans max-w-sm">Ask about bookings, cancellations, refunds, or any other questions.</p>
            </div>
          )}
          {messages.map((msg, i) => <ChatBubble key={i} msg={msg} />)}
          {loading && <SkeletonChat />}
          <div ref={chatEndRef} />
        </ScrollArea>
        <QuickChips chips={["Cancel booking", "Refund status", "General query", "Payment issue", "Contact host"]} onSelect={(c) => handleSend(c)} />
        <ChatInput value={input} onChange={setInput} onSend={() => handleSend()} loading={loading} placeholder="Describe your issue..." />
      </div>

      {/* FAQ Panel */}
      <div className="flex-[2] flex flex-col bg-card rounded-lg border border-[hsl(35,20%,85%)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[hsl(35,20%,85%)]">
          <h3 className="font-serif text-lg font-semibold flex items-center gap-2"><FiMessageCircle className="w-5 h-5 text-primary" /> FAQ</h3>
        </div>
        <ScrollArea className="flex-1 p-4">
          {faqItems.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <FiMessageCircle className="w-10 h-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground font-sans">Related FAQs will appear here based on your questions</p>
            </div>
          )}
          {faqItems.length > 0 && (
            <Accordion type="multiple" className="w-full">
              {faqItems.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border-[hsl(35,20%,85%)]">
                  <AccordionTrigger className="text-sm font-sans hover:no-underline">{faq?.question ?? ''}</AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground font-sans">{faq?.answer ?? ''}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}

// ===================== HOST DASHBOARD TAB =====================

function HostDashboardTab({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [hostData, setHostData] = useState<HostResponse | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const sessionId = useRef(`ha_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)

  useEffect(() => {
    if (showSample) {
      setHostData(SAMPLE_HOST)
      setMessages([
        { role: 'user', content: "I have a 2-bedroom apartment in downtown Austin. How can I optimize my pricing and improve my listing?" },
        { role: 'agent', content: SAMPLE_HOST.message ?? '' }
      ])
    } else {
      setHostData(null)
      setMessages([])
    }
  }, [showSample])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(async (text?: string) => {
    const msg = text ?? input.trim()
    if (!msg) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    setActiveAgentId(HOST_ASSISTANT_AGENT_ID)

    try {
      const result = await callAIAgent(msg, HOST_ASSISTANT_AGENT_ID, { session_id: sessionId.current })
      if (result.success) {
        const data = safeParseResult(result?.response?.result) as HostResponse
        setHostData(data)
        setMessages(prev => [...prev, { role: 'agent', content: data?.message ?? 'Here are my suggestions.' }])
      } else {
        setMessages(prev => [...prev, { role: 'agent', content: result?.error ?? 'Something went wrong.' }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'agent', content: 'An unexpected error occurred.' }])
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [input, setActiveAgentId])

  const pricingSuggestions = Array.isArray(hostData?.pricing_suggestions) ? hostData.pricing_suggestions : []
  const improvementTips = Array.isArray(hostData?.improvement_tips) ? hostData.improvement_tips : []

  return (
    <div className="space-y-4 h-[calc(100vh-8rem)] flex flex-col overflow-hidden">
      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4 flex-shrink-0">
        <Card className="border-[hsl(35,20%,85%)] shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-lg"><FiBarChart2 className="w-5 h-5 text-primary" /></div>
            <div>
              <p className="text-xs text-muted-foreground font-sans">Occupancy Rate</p>
              <p className="font-serif text-xl font-bold">{showSample ? '78%' : '--'}</p>
              {showSample && <p className="text-xs text-green-600 font-sans flex items-center gap-0.5"><FiTrendingUp className="w-3 h-3" /> +5.2%</p>}
            </div>
          </CardContent>
        </Card>
        <Card className="border-[hsl(35,20%,85%)] shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-accent/10 rounded-lg"><FiDollarSign className="w-5 h-5 text-accent" /></div>
            <div>
              <p className="text-xs text-muted-foreground font-sans">Avg Nightly Rate</p>
              <p className="font-serif text-xl font-bold">{showSample ? '$142' : '--'}</p>
              {showSample && <p className="text-xs text-green-600 font-sans flex items-center gap-0.5"><FiTrendingUp className="w-3 h-3" /> +8.1%</p>}
            </div>
          </CardContent>
        </Card>
        <Card className="border-[hsl(35,20%,85%)] shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-green-100 rounded-lg"><FiCalendar className="w-5 h-5 text-green-700" /></div>
            <div>
              <p className="text-xs text-muted-foreground font-sans">Booking Trend</p>
              <p className="font-serif text-xl font-bold">{showSample ? '23' : '--'}</p>
              {showSample && <p className="text-xs text-green-600 font-sans flex items-center gap-0.5"><FiTrendingUp className="w-3 h-3" /> +12.3%</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* Chat */}
        <div className="flex-1 flex flex-col bg-card rounded-lg border border-[hsl(35,20%,85%)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[hsl(35,20%,85%)]">
            <h3 className="font-serif text-base font-semibold flex items-center gap-2"><FiHome className="w-4 h-4 text-primary" /> Host Assistant</h3>
          </div>
          <ScrollArea className="flex-1 p-4">
            {messages.length === 0 && (
              <div className="text-center py-10">
                <FiHome className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground font-sans">Ask about pricing strategies, property improvements, or listing optimization</p>
              </div>
            )}
            {messages.map((msg, i) => <ChatBubble key={i} msg={msg} />)}
            {loading && <SkeletonChat />}
            <div ref={chatEndRef} />
          </ScrollArea>
          <QuickChips chips={["Pricing strategy", "Improve listing", "Boost visibility", "Demand forecast"]} onSelect={(c) => handleSend(c)} />
          <ChatInput value={input} onChange={setInput} onSend={() => handleSend()} loading={loading} placeholder="Ask about your property..." />
        </div>

        {/* Suggestions Panel */}
        <div className="w-96 flex flex-col bg-card rounded-lg border border-[hsl(35,20%,85%)] overflow-hidden flex-shrink-0">
          <div className="px-4 py-3 border-b border-[hsl(35,20%,85%)]">
            <h3 className="font-serif text-base font-semibold">Suggestions & Tips</h3>
          </div>
          <ScrollArea className="flex-1 p-4">
            {pricingSuggestions.length === 0 && improvementTips.length === 0 && !loading && (
              <div className="text-center py-10">
                <FiTrendingUp className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground font-sans">Actionable suggestions will appear here</p>
              </div>
            )}
            {loading && <div className="space-y-3"><SkeletonCard /><SkeletonCard /></div>}

            {pricingSuggestions.length > 0 && (
              <div className="mb-4">
                <h4 className="font-serif text-sm font-semibold mb-3 flex items-center gap-2"><FiDollarSign className="w-4 h-4 text-primary" /> Pricing Suggestions</h4>
                <div className="space-y-3">
                  {pricingSuggestions.map((s, i) => (
                    <div key={i} className="p-3 bg-secondary/50 rounded-lg space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-sans font-medium">{s?.suggestion ?? ''}</p>
                        <Badge className={`text-xs font-sans flex-shrink-0 ${getPriorityColor(s?.priority ?? '')}`}>{s?.priority ?? ''}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground font-sans">{s?.reasoning ?? ''}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {improvementTips.length > 0 && (
              <div>
                <h4 className="font-serif text-sm font-semibold mb-3 flex items-center gap-2"><FiStar className="w-4 h-4 text-accent" /> Improvement Tips</h4>
                <div className="space-y-3">
                  {improvementTips.map((t, i) => (
                    <div key={i} className="p-3 bg-secondary/50 rounded-lg space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-sans font-medium">{t?.tip ?? ''}</p>
                        <Badge className={`text-xs font-sans flex-shrink-0 ${getPriorityColor(t?.priority ?? '')}`}>{t?.priority ?? ''}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground font-sans">{t?.impact ?? ''}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}

// ===================== ANALYTICS TAB =====================

function AnalyticsTab({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [analyticsData, setAnalyticsData] = useState<AnalyticsResponse | null>(null)
  const [expandedTrend, setExpandedTrend] = useState<number | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const sessionId = useRef(`an_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)

  useEffect(() => {
    if (showSample) {
      setAnalyticsData(SAMPLE_ANALYTICS)
      setMessages([
        { role: 'user', content: "Show me the latest platform booking trends and popular destinations for Q1 2025" },
        { role: 'agent', content: SAMPLE_ANALYTICS.message ?? '' }
      ])
    } else {
      setAnalyticsData(null)
      setMessages([])
    }
  }, [showSample])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(async (text?: string) => {
    const msg = text ?? input.trim()
    if (!msg) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    setActiveAgentId(ANALYTICS_INSIGHTS_AGENT_ID)

    try {
      const result = await callAIAgent(msg, ANALYTICS_INSIGHTS_AGENT_ID, { session_id: sessionId.current })
      if (result.success) {
        const data = safeParseResult(result?.response?.result) as AnalyticsResponse
        setAnalyticsData(data)
        setMessages(prev => [...prev, { role: 'agent', content: data?.message ?? 'Here are the analytics insights.' }])
      } else {
        setMessages(prev => [...prev, { role: 'agent', content: result?.error ?? 'Something went wrong.' }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'agent', content: 'An unexpected error occurred.' }])
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [input, setActiveAgentId])

  const trends = Array.isArray(analyticsData?.trends) ? analyticsData.trends : []
  const popularLocations = Array.isArray(analyticsData?.popular_locations) ? analyticsData.popular_locations : []
  const recommendations = Array.isArray(analyticsData?.recommendations) ? analyticsData.recommendations : []

  return (
    <div className="space-y-4 h-[calc(100vh-8rem)] flex flex-col overflow-hidden">
      {/* Trend Summary Cards */}
      {trends.length > 0 && (
        <div className="grid grid-cols-3 gap-4 flex-shrink-0">
          {trends.slice(0, 3).map((trend, i) => (
            <Card key={i} className="border-[hsl(35,20%,85%)] shadow-sm cursor-pointer hover:shadow-md transition-all" onClick={() => setExpandedTrend(expandedTrend === i ? null : i)}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <FiTrendingUp className="w-5 h-5 text-primary" />
                  {expandedTrend === i ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                </div>
                <h4 className="font-serif text-sm font-semibold mb-1">{trend?.trend ?? ''}</h4>
                {expandedTrend === i && (
                  <div className="mt-2 space-y-1.5">
                    <p className="text-xs text-muted-foreground font-sans">{trend?.detail ?? ''}</p>
                    <Badge variant="secondary" className="text-xs font-sans">{trend?.impact ?? ''}</Badge>
                  </div>
                )}
                {expandedTrend !== i && (
                  <p className="text-xs text-muted-foreground font-sans line-clamp-2">{trend?.detail ?? ''}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* Chat */}
        <div className="flex-1 flex flex-col bg-card rounded-lg border border-[hsl(35,20%,85%)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[hsl(35,20%,85%)]">
            <h3 className="font-serif text-base font-semibold flex items-center gap-2"><FiBarChart2 className="w-4 h-4 text-primary" /> Analytics Chat</h3>
          </div>
          <ScrollArea className="flex-1 p-4">
            {messages.length === 0 && (
              <div className="text-center py-10">
                <FiBarChart2 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground font-sans">Ask about trends, market data, or performance metrics</p>
              </div>
            )}
            {messages.map((msg, i) => <ChatBubble key={i} msg={msg} />)}
            {loading && <SkeletonChat />}
            <div ref={chatEndRef} />
          </ScrollArea>
          <QuickChips chips={["Booking trends", "Popular destinations", "Revenue insights", "Seasonal patterns"]} onSelect={(c) => handleSend(c)} />
          <ChatInput value={input} onChange={setInput} onSend={() => handleSend()} loading={loading} placeholder="Ask about analytics..." />
        </div>

        {/* Insights Panel */}
        <div className="w-96 flex flex-col bg-card rounded-lg border border-[hsl(35,20%,85%)] overflow-hidden flex-shrink-0">
          <div className="px-4 py-3 border-b border-[hsl(35,20%,85%)]">
            <h3 className="font-serif text-base font-semibold">Insights</h3>
          </div>
          <ScrollArea className="flex-1 p-4">
            {!analyticsData && !loading && (
              <div className="text-center py-10">
                <FiTrendingUp className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground font-sans">Ask a question to see insights</p>
              </div>
            )}
            {loading && <div className="space-y-3"><SkeletonCard /><SkeletonCard /></div>}

            {/* Popular Locations */}
            {popularLocations.length > 0 && (
              <div className="mb-4">
                <h4 className="font-serif text-sm font-semibold mb-2 flex items-center gap-2"><FiMapPin className="w-4 h-4 text-primary" /> Popular Locations</h4>
                <div className="flex flex-wrap gap-1.5">
                  {popularLocations.map((loc, i) => (
                    <Badge key={i} variant="secondary" className="text-xs font-sans"><FiMapPin className="w-3 h-3 mr-1" />{loc}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <div>
                <h4 className="font-serif text-sm font-semibold mb-2 flex items-center gap-2"><FiCheck className="w-4 h-4 text-accent" /> Recommendations</h4>
                <div className="space-y-2">
                  {recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 bg-secondary/50 rounded-lg">
                      <FiArrowRight className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-xs font-sans">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}

// ===================== AGENT STATUS =====================

function AgentStatus({ activeAgentId }: { activeAgentId: string | null }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen && (
        <Card className="mb-2 w-72 border-[hsl(35,20%,85%)] shadow-lg">
          <CardHeader className="pb-2 pt-3 px-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-serif text-sm">AI Agents</CardTitle>
              <button onClick={() => setIsOpen(false)} className="p-0.5 hover:bg-secondary rounded"><FiX className="w-3.5 h-3.5" /></button>
            </div>
          </CardHeader>
          <CardContent className="px-3 pb-3">
            <div className="space-y-1.5">
              {AGENTS_INFO.map(agent => (
                <div key={agent.id} className="flex items-center gap-2 py-1">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-sans font-medium truncate">{agent.name}</p>
                    <p className="text-[10px] text-muted-foreground font-sans truncate">{agent.purpose}</p>
                  </div>
                  {activeAgentId === agent.id && <FiLoader className="w-3 h-3 text-primary animate-spin flex-shrink-0" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      <button onClick={() => setIsOpen(!isOpen)} className={`p-3 rounded-full shadow-lg transition-all duration-200 ${activeAgentId ? 'bg-primary text-primary-foreground animate-pulse' : 'bg-card text-foreground border border-[hsl(35,20%,85%)]'} hover:shadow-xl`}>
        <FiUsers className="w-5 h-5" />
      </button>
    </div>
  )
}

// ===================== MAIN PAGE =====================

export default function Page() {
  const [role, setRole] = useState<'guest' | 'host'>('guest')
  const [activeTab, setActiveTab] = useState('plan-trip')
  const [showSample, setShowSample] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const guestTabs = [
    { id: 'plan-trip', label: 'Plan Trip', icon: <FiCompass className="w-4 h-4" /> },
    { id: 'properties', label: 'Find Properties', icon: <FiHome className="w-4 h-4" /> },
    { id: 'budget', label: 'Budget', icon: <FiDollarSign className="w-4 h-4" /> },
    { id: 'support', label: 'Support', icon: <FiHelpCircle className="w-4 h-4" /> },
  ]

  const hostTabs = [
    { id: 'host-dashboard', label: 'Dashboard', icon: <FiBarChart2 className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <FiTrendingUp className="w-4 h-4" /> },
  ]

  const currentTabs = role === 'guest' ? guestTabs : hostTabs

  useEffect(() => {
    if (role === 'guest') setActiveTab('plan-trip')
    else setActiveTab('host-dashboard')
  }, [role])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        {/* Top Navigation */}
        <header className="bg-card border-b border-[hsl(35,20%,85%)] sticky top-0 z-40">
          <div className="max-w-[1440px] mx-auto px-6 py-3 flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <FiHome className="w-4 h-4 text-primary-foreground" />
              </div>
              <h1 className="font-serif text-xl font-bold tracking-tight">HomelyHub <span className="text-primary">AI</span></h1>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex items-center gap-1">
              {currentTabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-sans transition-all duration-200 ${activeTab === tab.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-4">
              {/* Sample Data Toggle */}
              <div className="flex items-center gap-2">
                <Label className="text-xs font-sans text-muted-foreground cursor-pointer" htmlFor="sample-toggle">Sample Data</Label>
                <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
              </div>
              {/* Role Switcher */}
              <div className="flex items-center gap-2 bg-secondary rounded-lg p-1">
                <button onClick={() => setRole('guest')} className={`px-3 py-1.5 rounded-md text-xs font-sans transition-all ${role === 'guest' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Guest</button>
                <button onClick={() => setRole('host')} className={`px-3 py-1.5 rounded-md text-xs font-sans transition-all ${role === 'host' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Host</button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-[1440px] mx-auto px-6 py-4">
          {activeTab === 'plan-trip' && <PlanTripTab showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
          {activeTab === 'properties' && <FindPropertiesTab showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
          {activeTab === 'budget' && <BudgetTab showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
          {activeTab === 'support' && <SupportTab showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
          {activeTab === 'host-dashboard' && <HostDashboardTab showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
          {activeTab === 'analytics' && <AnalyticsTab showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
        </main>

        {/* Agent Status FAB */}
        <AgentStatus activeAgentId={activeAgentId} />
      </div>
    </ErrorBoundary>
  )
}
