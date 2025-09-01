"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Mic,
  ArrowUp,
  BarChart3,
  Check,
  Star,
  Menu,
  Phone,
  Calendar,
  MessageSquare,
  Users,
  TrendingUp,
  Shield,
  Maximize2,
  Minimize2,
  Globe,
  Building,
  QrCode,
  Search,
} from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/hooks/useSupabaseAuth"

type Message = {
  id: number
  text: string
  sender: "user" | "ai"
}

export default function LandingPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: "Hi! I'm X7, your AI assistant. How can I help you today?", sender: "ai" },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [typingText, setTypingText] = useState("")
  const [chatInput, setChatInput] = useState("")
  const [isChatExpanded, setIsChatExpanded] = useState(false)
  const [isFullScreen, setIsFullScreen] = useState(false)
  const [currentTypingText, setCurrentTypingText] = useState("")
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const [pulse, setPulse] = useState(false)
  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(true)
      setTimeout(() => setPulse(false), 300)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const typewriterEffect = (text: string, callback: () => void) => {
    const words = text.split(" ")
    let currentWordIndex = 0
    setCurrentTypingText("")

    const typeInterval = setInterval(() => {
      if (currentWordIndex < words.length) {
        setCurrentTypingText((prev) => prev + (currentWordIndex === 0 ? "" : " ") + words[currentWordIndex])
        currentWordIndex++
      } else {
        clearInterval(typeInterval)
        callback()
      }
    }, 120)
  }

  const handleSendMessage = () => {
    if (!chatInput.trim()) return

    const newMessage: Message = { id: messages.length + 1, text: chatInput, sender: "user" }
    setMessages([...messages, newMessage])
    setChatInput("")
    setIsTyping(true)
    setIsChatExpanded(true)

    setTimeout(() => {
      const aiResponseText =
        "I'll help you with that reservation right away! Let me check our availability and confirm your booking details. What's your preferred seating area?"

      typewriterEffect(aiResponseText, () => {
        setIsTyping(false)
        const aiResponse: Message = {
          id: messages.length + 2,
          text: aiResponseText,
          sender: "ai",
        }
        setMessages((prev) => [...prev, aiResponse])
        setCurrentTypingText("")

        setTimeout(() => {
          const chatContainer = document.getElementById("chat-messages")
          if (chatContainer) {
            chatContainer.scrollTop = chatContainer.scrollHeight
          }
        }, 100)
      })
    }, 800)
  }

  const handleChatFocus = () => {
    setIsChatExpanded(true)
  }

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen)
  }

  const handleMouseEnter = (elementId: string) => {
    const element = document.getElementById(elementId)
    if (element) {
      element.style.animationPlayState = "paused"
    }
  }

  const handleMouseLeave = (elementId: string) => {
    const element = document.getElementById(elementId)
    if (element) {
      element.style.animationPlayState = "running"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white overflow-x-hidden">
      {/* Full Screen Chat Overlay */}
      {isFullScreen && (
        <div className="fixed inset-0 z-50 bg-[#0A0A0A] flex flex-col">
          {/* Full Screen Chat Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/20">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-[#FFD700] to-[#B76E79] rounded-full flex items-center justify-center">
                <span className="text-black font-bold text-sm">X7</span>
              </div>
              <h2 className="text-xl font-bold text-[#FFD700]">X-SevenAI Assistant</h2>
            </div>
            <Button size="icon" onClick={toggleFullScreen} className="bg-white/20 text-white hover:bg-white/30">
              <Minimize2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Full Screen Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}
              >
                {message.sender === "ai" && (
                  <div className="w-8 h-8 bg-gradient-to-r from-[#FFD700] to-[#B76E79] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                    <span className="text-black font-bold text-xs">X7</span>
                  </div>
                )}
                <div
                  className={`max-w-2xl px-4 py-3 rounded-lg text-base ${
                    message.sender === "user" ? "bg-[#FFD700] text-black" : "bg-white/20 text-white backdrop-blur-sm"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="w-8 h-8 bg-gradient-to-r from-[#FFD700] to-[#B76E79] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <span className="text-black font-bold text-xs">X7</span>
                </div>
                <div className="bg-white/20 text-white backdrop-blur-sm px-4 py-3 rounded-lg max-w-2xl">
                  {currentTypingText && <span className="text-base">{currentTypingText}</span>}
                  {!currentTypingText && (
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Full Screen Chat Input */}
          <div className="p-4 border-t border-white/20">
            <div className="flex items-center space-x-4 max-w-4xl mx-auto">
              <Button
                size="icon"
                className="bg-[#FFD700] text-black hover:bg-[#FFD700]/90 hover:scale-110 transition-transform flex-shrink-0"
              >
                <Mic className="h-5 w-5" />
              </Button>
              <input
                type="text"
                placeholder="Type your message..."
                className="flex-1 bg-white/10 text-white placeholder-white/60 border border-white/20 rounded-lg px-4 py-3 outline-none focus:border-[#FFD700] text-lg"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              />
              <Button
                size="icon"
                onClick={handleSendMessage}
                className="bg-[#FFD700] text-black hover:bg-[#FFD700]/90 transition-all duration-300 flex-shrink-0"
              >
                <ArrowUp className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#FFD700]/20 via-transparent to-[#B76E79]/20"
          style={{ animation: "pulse 8s ease-in-out infinite" }}
        ></div>
        <div
          className="absolute top-1/4 left-1/4 w-48 h-48 md:w-96 md:h-96 bg-[#FFD700]/10 rounded-full blur-3xl"
          style={{ animation: "bounce 6s ease-in-out infinite" }}
        ></div>
        <div
          className="absolute bottom-1/4 right-1/4 w-40 h-40 md:w-80 md:h-80 bg-[#B76E79]/10 rounded-full blur-3xl"
          style={{ animation: "pulse 10s ease-in-out infinite" }}
        ></div>
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 p-4 md:p-6 backdrop-blur-sm bg-black/20">
        <div className="max-w-8xl mx-auto flex items-center justify-between">
          <div className="text-xl md:text-2xl font-bold bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
            X-SevenAI
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#models" className="text-white/80 hover:text-[#FFD700] transition-colors">
              Models
            </a>
            <a href="#features" className="text-white/80 hover:text-[#FFD700] transition-colors">
              Features
            </a>
            <a href="#pricing" className="text-white/80 hover:text-[#FFD700] transition-colors">
              Pricing
            </a>
            {user ? (
              <Link href="/dashboard" className="text-white/80 hover:text-[#FFD700] transition-colors">
                Dashboard
              </Link>
            ) : (
              <Link href="/auth" className="text-white/80 hover:text-[#FFD700] transition-colors">
                Login
              </Link>
            )}
            <Link href="/business-signup">
              <Button className="bg-[#FFD700] text-black hover:bg-[#FFD700]/90">Start Free Trial</Button>
            </Link>
          </div>
          <Button
            size="icon"
            className="md:hidden bg-[#FFD700] text-black"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 p-4 bg-black/90 backdrop-blur-sm rounded-lg border border-white/10">
            <div className="flex flex-col space-y-4">
              <a href="#models" className="text-white/80 hover:text-[#FFD700] transition-colors">
                Models
              </a>
              <a href="#features" className="text-white/80 hover:text-[#FFD700] transition-colors">
                Features
              </a>
              <a href="#pricing" className="text-white/80 hover:text-[#FFD700] transition-colors">
                Pricing
              </a>
              {user ? (
                <Link href="/dashboard" className="text-white/80 hover:text-[#FFD700] transition-colors">
                  Dashboard
                </Link>
              ) : (
                <Link href="/auth" className="text-white/80 hover:text-[#FFD700] transition-colors">
                  Login
                </Link>
              )}
              <Link href="/business-signup">
                <Button className="bg-[#FFD700] text-black hover:bg-[#FFD700]/90 w-full">Start Free Trial</Button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      <div className="pt-20">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center px-4 md:px-6">
          <div className="max-w-8xl mx-auto">
            <div className="text-center">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold mb-4 md:mb-6 bg-gradient-to-r from-white via-[#FFD700] to-[#B76E79] bg-clip-text text-transparent animate-pulse leading-tight">
                YOUR AI IS AWAKE
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl text-white/90 mb-6 md:mb-8 font-medium">
                No Waiting on Hold. No Busy Signals. Find, Chat, Call, and Book Nearby Businesses Instantly.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-8 md:mb-12">
                <Badge className="bg-[#FFD700]/20 text-[#FFD700] border border-[#FFD700]/30 px-4 py-3 text-sm md:text-base xl:text-lg">
                  €400+ daily from captured missed calls
                </Badge>
                <Badge className="bg-[#B76E79]/20 text-[#B76E79] border border-[#B76E79]/30 px-4 py-3 text-sm md:text-base xl:text-lg">
                  30% increase in bookings
                </Badge>
              </div>

              <div className="relative max-w-3xl mx-auto">
                <Card
                  className={`bg-white/20 backdrop-blur-md border-white/30 hover:bg-white/25 transition-all duration-500 hover:scale-105 hover:shadow-2xl ${
                    isChatExpanded ? "p-6 md:p-8" : "p-4 md:p-6"
                  }`}
                  style={{
                    transform: isChatExpanded ? "scale(1.05)" : "scale(1)",
                    minHeight: isChatExpanded ? "400px" : "auto",
                  }}
                >
                  <div className="absolute top-3 right-3">
                    <Button
                      size="icon"
                      onClick={toggleFullScreen}
                      className="bg-[#FFD700]/20 text-[#FFD700] hover:bg-[#FFD700] hover:text-black transition-all duration-300 w-8 h-8"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {isChatExpanded && (
                    <div id="chat-messages" className="mb-4 max-h-80 overflow-y-auto space-y-3 scroll-smooth">
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}
                        >
                          {message.sender === "ai" && (
                            <div className="w-6 h-6 bg-gradient-to-r from-[#FFD700] to-[#B76E79] rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                              <span className="text-black font-bold text-xs">X7</span>
                            </div>
                          )}
                          <div
                            className={`max-w-[280px] px-3 py-2 rounded-lg text-sm ${
                              message.sender === "user"
                                ? "bg-[#FFD700] text-black"
                                : "bg-white/20 text-white backdrop-blur-sm"
                            }`}
                          >
                            {message.text}
                          </div>
                        </div>
                      ))}
                      {isTyping && (
                        <div className="flex justify-start">
                          <div className="w-6 h-6 bg-gradient-to-r from-[#FFD700] to-[#B76E79] rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                            <span className="text-black font-bold text-xs">X7</span>
                          </div>
                          <div className="bg-white/20 text-white backdrop-blur-sm px-3 py-2 rounded-lg max-w-[280px]">
                            {currentTypingText && <span className="text-sm">{currentTypingText}</span>}
                            {!currentTypingText && (
                              <div className="flex space-x-1">
                                <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
                                <div
                                  className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                                  style={{ animationDelay: "0.1s" }}
                                ></div>
                                <div
                                  className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                                  style={{ animationDelay: "0.2s" }}
                                ></div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center space-x-2 md:space-x-4">
                    <Button
                      size="icon"
                      className="bg-[#FFD700] text-black hover:bg-[#FFD700]/90 hover:scale-110 transition-transform flex-shrink-0"
                    >
                      <Mic className="h-4 w-4" />
                    </Button>
                    <input
                      type="text"
                      placeholder={isChatExpanded ? "Type your message..." : "Book a table for 4 at 7pm tonight..."}
                      className="flex-1 bg-transparent text-white placeholder-white/60 border-none outline-none text-sm md:text-lg min-w-0"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                      onFocus={handleChatFocus}
                    />
                    <Button
                      size="icon"
                      onClick={handleSendMessage}
                      className={`bg-[#FFD700] text-black hover:bg-[#FFD700]/90 transition-all duration-300 flex-shrink-0 ${
                        pulse ? "scale-110 shadow-lg shadow-[#FFD700]/50" : ""
                      }`}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                  </div>

                  {isChatExpanded && (
                    <div className="mt-4 pt-4 border-t border-white/20">
                      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        <button
                          onClick={() => setChatInput("Find nearby restaurants")}
                          className="text-sm bg-gradient-to-r from-[#FFD700]/20 to-[#B76E79]/20 hover:from-[#FFD700]/30 hover:to-[#B76E79]/30 px-4 py-3 rounded-lg transition-all duration-300 whitespace-nowrap border border-[#FFD700]/30 hover:border-[#FFD700]/50 min-h-[3rem] flex items-center"
                        >
                          🍽️ Find nearby restaurants
                        </button>
                        <button
                          onClick={() => setChatInput("Book a table for tonight")}
                          className="text-sm bg-gradient-to-r from-[#FFD700]/20 to-[#B76E79]/20 hover:from-[#FFD700]/30 hover:to-[#B76E79]/30 px-4 py-3 rounded-lg transition-all duration-300 whitespace-nowrap border border-[#FFD700]/30 hover:border-[#FFD700]/50 min-h-[3rem] flex items-center"
                        >
                          📅 Book a table for tonight
                        </button>
                        <button
                          onClick={() => setChatInput("Make a reservation")}
                          className="text-sm bg-gradient-to-r from-[#FFD700]/20 to-[#B76E79]/20 hover:from-[#FFD700]/30 hover:to-[#B76E79]/30 px-4 py-3 rounded-lg transition-all duration-300 whitespace-nowrap border border-[#FFD700]/30 hover:border-[#FFD700]/50 min-h-[3rem] flex items-center"
                        >
                          ✨ Make a reservation
                        </button>
                        <button
                          onClick={() => setChatInput("Order food delivery")}
                          className="text-sm bg-gradient-to-r from-[#FFD700]/20 to-[#B76E79]/20 hover:from-[#FFD700]/30 hover:to-[#B76E79]/30 px-4 py-3 rounded-lg transition-all duration-300 whitespace-nowrap border border-[#FFD700]/30 hover:border-[#FFD700]/50 min-h-[3rem] flex items-center"
                        >
                          🚚 Order food delivery
                        </button>
                        <button
                          onClick={() => setChatInput("Schedule an appointment")}
                          className="text-sm bg-gradient-to-r from-[#FFD700]/20 to-[#B76E79]/20 hover:from-[#FFD700]/30 hover:to-[#B76E79]/30 px-4 py-3 rounded-lg transition-all duration-300 whitespace-nowrap border border-[#FFD700]/30 hover:border-[#FFD700]/50 min-h-[3rem] flex items-center"
                        >
                          💇 Schedule an appointment
                        </button>
                        <button
                          onClick={() => setChatInput("Check business hours")}
                          className="text-sm bg-gradient-to-r from-[#FFD700]/20 to-[#B76E79]/20 hover:from-[#FFD700]/30 hover:to-[#B76E79]/30 px-4 py-3 rounded-lg transition-all duration-300 whitespace-nowrap border border-[#FFD700]/30 hover:border-[#FFD700]/50 min-h-[3rem] flex items-center"
                        >
                          🕒 Check business hours
                        </button>
                      </div>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Built for Your Industry */}
        <section className="relative z-10 px-4 md:px-6 py-12 md:py-20">
          <div className="max-w-8xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-center mb-8 md:mb-12 bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
              Built for Your Industry
            </h2>
            <div className="text-center mb-12 md:mb-16">
              <p className="text-lg md:text-xl xl:text-2xl text-white/80 mb-4">
                Discover how we help you maximize revenue and optimize operations efficiently.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 md:gap-8 xl:gap-12">
              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-[#FFD700]/20 rounded-lg flex items-center justify-center mr-4 group-hover:bg-[#FFD700]/30 transition-colors">
                    <Users className="h-6 w-6 text-[#FFD700]" />
                  </div>
                  <h3 className="text-xl font-bold">Restaurants & Cafes</h3>
                </div>
                <p className="text-white/80 text-sm leading-relaxed">
                  Turn tables faster with AI QR ordering and instant reservations
                </p>
              </Card>

              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-[#B76E79]/20 rounded-lg flex items-center justify-center mr-4 group-hover:bg-[#B76E79]/30 transition-colors">
                    <Calendar className="h-6 w-6 text-[#B76E79]" />
                  </div>
                  <h3 className="text-xl font-bold">Beauty Salons</h3>
                </div>
                <p className="text-white/80 text-sm leading-relaxed">
                  Fill every appointment slot with smart booking and deposit collection
                </p>
              </Card>

              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-[#FFD700]/20 rounded-lg flex items-center justify-center mr-4 group-hover:bg-[#FFD700]/30 transition-colors">
                    <Phone className="h-6 w-6 text-[#FFD700]" />
                  </div>
                  <h3 className="text-xl font-bold">Auto Repair</h3>
                </div>
                <p className="text-white/80 text-sm leading-relaxed">
                  Keep bays busy while AI handles customer questions during repairs
                </p>
              </Card>

              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-[#B76E79]/20 rounded-lg flex items-center justify-center mr-4 group-hover:bg-[#B76E79]/30 transition-colors">
                    <Shield className="h-6 w-6 text-[#B76E79]" />
                  </div>
                  <h3 className="text-xl font-bold">Medical Clinics</h3>
                </div>
                <p className="text-white/80 text-sm leading-relaxed">
                  Reduce phone calls by 70% with intelligent appointment scheduling
                </p>
              </Card>

              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group xl:col-span-1 md:col-span-2 lg:col-span-1">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-[#FFD700]/20 rounded-lg flex items-center justify-center mr-4 group-hover:bg-[#FFD700]/30 transition-colors">
                    <TrendingUp className="h-6 w-6 text-[#FFD700]" />
                  </div>
                  <h3 className="text-xl font-bold">Local Services</h3>
                </div>
                <p className="text-white/80 text-sm leading-relaxed">
                  Coordinate mobile teams and recurring customers automatically
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* The Problems Costing You Money */}
        <section className="relative z-10 px-4 md:px-6 py-12 md:py-20">
          <div className="max-w-8xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16 xl:gap-24">
              <div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-8 text-[#B76E79] text-center lg:text-left">
                  The Problems Costing You Money
                </h2>
                <div
                  className="relative overflow-hidden h-96"
                  onMouseEnter={() => handleMouseEnter("problems-scroll")}
                  onMouseLeave={() => handleMouseLeave("problems-scroll")}
                  onTouchStart={() => handleMouseEnter("problems-scroll")}
                  onTouchEnd={() => handleMouseLeave("problems-scroll")}
                >
                  <div
                    id="problems-scroll"
                    className="flex flex-col gap-6 animate-scroll-up"
                    style={{
                      animation: "scroll-up 25s linear infinite",
                      height: "calc(120px * 10)", // 10 cards * 120px height
                    }}
                  >
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 md:p-8 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">
                        "Losing €2,000+ monthly from missed calls during busy hours"
                      </p>
                    </Card>
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">
                        "Staff interrupted every 3 minutes by booking questions"
                      </p>
                    </Card>
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Customers hanging up after 30 seconds on hold"</p>
                    </Card>
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Language barriers costing international customers"</p>
                    </Card>
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"No-shows eating 20% of daily revenue"</p>
                    </Card>
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Weekend and holiday bookings going to competitors"</p>
                    </Card>
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Manual booking errors causing double bookings"</p>
                    </Card>
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Customers frustrated with slow response times"</p>
                    </Card>
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Peak hour chaos overwhelming staff"</p>
                    </Card>
                    <Card className="bg-red-500/10 backdrop-blur-md border-red-500/20 p-6 hover:bg-red-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"After-hours inquiries going unanswered"</p>
                    </Card>
                  </div>
                </div>
              </div>

              {/* The AI Solution That Works */}
              <div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-8 text-[#FFD700] text-center lg:text-left">
                  The AI Solution That Works
                </h2>
                <div
                  className="relative overflow-hidden h-96"
                  onMouseEnter={() => handleMouseEnter("solutions-scroll")}
                  onMouseLeave={() => handleMouseLeave("solutions-scroll")}
                  onTouchStart={() => handleMouseEnter("solutions-scroll")}
                  onTouchEnd={() => handleMouseLeave("solutions-scroll")}
                >
                  <div
                    id="solutions-scroll"
                    className="flex flex-col gap-6 animate-scroll-up"
                    style={{
                      animation: "scroll-up 25s linear infinite",
                      height: "calc(120px * 10)", // 10 cards * 120px height
                    }}
                  >
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">
                        "AI answers in 2 seconds, books appointments instantly"
                      </p>
                    </Card>
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Handles 5 languages automatically"</p>
                    </Card>
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Works through WhatsApp, voice calls, and QR codes"</p>
                    </Card>
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Integrates with your existing systems"</p>
                    </Card>
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"24/7 availability captures every opportunity"</p>
                    </Card>
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Automated confirmations reduce no-shows by 60%"</p>
                    </Card>
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Smart upselling increases average order value"</p>
                    </Card>
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Real-time analytics track every interaction"</p>
                    </Card>
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Seamless handoff to human staff when needed"</p>
                    </Card>
                    <Card className="bg-green-500/10 backdrop-blur-md border-green-500/20 p-6 md:p-8 hover:bg-green-500/15 transition-all duration-300 min-h-[100px] flex-shrink-0">
                      <p className="text-white/90 font-medium">"Custom training for your specific business needs"</p>
                    </Card>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="relative z-10 px-4 md:px-6 py-12 md:py-20">
          <div className="max-w-8xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-center mb-8 md:mb-12 bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
              Features That Sell
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6 md:gap-8 xl:gap-10">
              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 md:p-8 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <Phone className="h-10 w-10 md:h-12 md:w-12 text-[#FFD700] mb-4 md:mb-6" />
                <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4">24/7 Customer Capture</h3>
                <p className="text-white/80 leading-relaxed text-sm md:text-base">
                  Your AI never sleeps, never gets sick, never misses a sale. Capture every opportunity while you focus
                  on serving customers.
                </p>
              </Card>
              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 md:p-8 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <MessageSquare className="h-10 w-10 md:h-12 md:w-12 text-[#FFD700] mb-4 md:mb-6" />
                <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4">Multi-Channel Integration</h3>
                <p className="text-white/80 leading-relaxed text-sm md:text-base">
                  QR codes on tables, voice calls, WhatsApp - customers reach you how they want, when they want.
                </p>
              </Card>
              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 md:p-8 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <TrendingUp className="h-10 w-10 md:h-12 md:w-12 text-[#FFD700] mb-4 md:mb-6" />
                <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4">Smart Order Management</h3>
                <p className="text-white/80 leading-relaxed text-sm md:text-base">
                  From "I want pizza" to confirmed order in under 60 seconds. Natural conversations that convert.
                </p>
              </Card>
              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 md:p-8 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <BarChart3 className="h-10 w-10 md:h-12 md:w-12 text-[#FFD700] mb-4 md:mb-6" />
                <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4">Real-Time Dashboard</h3>
                <p className="text-white/80 leading-relaxed text-sm md:text-base">
                  Watch bookings and orders flow in as your AI works. Real-time insights and automated reporting.
                </p>
              </Card>
            </div>
          </div>
        </section>

        <section className="relative z-10 px-4 md:px-6 py-12 md:py-20">
          <div className="max-w-8xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-center mb-8 md:mb-12 bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
              2 Main Customer Entry Points
            </h2>
            <p className="text-lg md:text-xl xl:text-2xl text-white/80 text-center mb-12 md:mb-16 max-w-4xl mx-auto">
              Your customers can reach you through two streamlined methods—one through X-SevenAI's global platform, and
              the other directly through your business channels.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 xl:gap-16">
              {/* Global Chat & Platform Access */}
              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 md:p-8 xl:p-10 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-[#FFD700]/20 rounded-lg flex items-center justify-center mr-4">
                    <Globe className="h-6 w-6 text-[#FFD700]" />
                  </div>
                  <h3 className="text-xl md:text-2xl xl:text-3xl font-bold">🌍 Global Chat & Platform Access</h3>
                </div>
                <p className="text-white/80 mb-6 text-sm md:text-base xl:text-lg leading-relaxed">
                  Customers connect via our universal platform where all local businesses are discoverable
                </p>

                <div className="space-y-4">
                  <h4 className="text-lg md:text-xl font-semibold text-[#FFD700] mb-3">Entry points include:</h4>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <MessageSquare className="h-4 w-4 text-[#FFD700] mr-3 flex-shrink-0" />
                      <span className="text-white/90 text-sm md:text-base">Global Chat on the website</span>
                    </div>
                    <div className="flex items-center">
                      <Search className="h-4 w-4 text-[#FFD700] mr-3 flex-shrink-0" />
                      <span className="text-white/90 text-sm md:text-base">Universal discovery portal</span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 text-[#FFD700] mr-3 flex-shrink-0" />
                      <span className="text-white/90 text-sm md:text-base">
                        WhatsApp integration through a number we provide or your own
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-[#FFD700]/10 rounded-lg border border-[#FFD700]/20">
                    <p className="text-[#FFD700] font-medium text-sm md:text-base">
                      <strong>Perfect for:</strong> New customer discovery, referrals, and online visibility
                    </p>
                  </div>
                </div>
              </Card>

              {/* Business Direct Integration */}
              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 md:p-8 xl:p-10 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-[#B76E79]/20 rounded-lg flex items-center justify-center mr-4">
                    <Building className="h-6 w-6 text-[#B76E79]" />
                  </div>
                  <h3 className="text-xl md:text-2xl xl:text-3xl font-bold">🏢 Business Direct Integration</h3>
                </div>
                <p className="text-white/80 mb-6 text-sm md:text-base xl:text-lg leading-relaxed">
                  Customers connect directly via your business-owned channels
                </p>

                <div className="space-y-4">
                  <h4 className="text-lg md:text-xl font-semibold text-[#B76E79] mb-3">Entry points include:</h4>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <QrCode className="h-4 w-4 text-[#B76E79] mr-3 flex-shrink-0" />
                      <span className="text-white/90 text-sm md:text-base">
                        QR codes (tables, menus, business cards, windows)
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 text-[#B76E79] mr-3 flex-shrink-0" />
                      <span className="text-white/90 text-sm md:text-base">
                        Your business phone numbers (existing or custom)
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Globe className="h-4 w-4 text-[#B76E79] mr-3 flex-shrink-0" />
                      <span className="text-white/90 text-sm md:text-base">Your website</span>
                    </div>
                    <div className="flex items-center">
                      <MessageSquare className="h-4 w-4 text-[#B76E79] mr-3 flex-shrink-0" />
                      <span className="text-white/90 text-sm md:text-base">WhatsApp integration for every number</span>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-[#B76E79]/10 rounded-lg border border-[#B76E79]/20">
                    <p className="text-[#B76E79] font-medium text-sm md:text-base">
                      <strong>Perfect for:</strong> In-person service, returning customers, and multi-department
                      businesses
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* AI Dashboard Preview */}
        <section className="relative z-10 px-4 md:px-6 py-12 md:py-20">
          <div className="max-w-8xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-center mb-8 md:mb-12 bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
              Your Business Intelligence Hub
            </h2>
            <Card className="bg-white/15 backdrop-blur-md border-white/20 p-4 md:p-8 xl:p-12">
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-6 xl:gap-12">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[#FFD700] mb-2">847</div>
                  <div className="text-white/80 text-sm md:text-base xl:text-lg">Appointments Scheduled</div>
                  <div className="w-full bg-white/20 rounded-full h-2 mt-2">
                    <div className="bg-[#FFD700] h-2 rounded-full w-3/4 animate-pulse"></div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[#B76E79] mb-2">
                    €400+
                  </div>
                  <div className="text-white/80 text-sm md:text-base xl:text-lg">Daily Revenue Captured</div>
                  <div className="w-full bg-white/20 rounded-full h-2 mt-2">
                    <div className="bg-[#B76E79] h-2 rounded-full w-4/5 animate-pulse"></div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[#FFD700] mb-2">
                    2 sec
                  </div>
                  <div className="text-white/80 text-sm md:text-base xl:text-lg">Average Response Time</div>
                  <div className="w-full bg-white/20 rounded-full h-2 mt-2">
                    <div className="bg-[#FFD700] h-2 rounded-full w-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="relative z-10 px-4 md:px-6 py-12 md:py-20">
          <div className="max-w-8xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-center mb-8 md:mb-12 bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
              Value-Based Pricing
            </h2>
            <div className="text-center mb-12 md:mb-16">
              <p className="text-lg md:text-xl xl:text-2xl text-white/80 mb-4">
                €75/month to capture €2,000+ in missed revenue
              </p>
              <p className="text-white/60 text-base lg:text-lg xl:text-xl">
                ROI typically pays for itself within 3 days
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 lg:gap-12 xl:gap-16 max-w-6xl mx-auto">
              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 md:p-8 hover:bg-white/20 transition-all duration-300">
                <h3 className="text-xl md:text-2xl font-bold mb-4">Starter</h3>
                <div className="text-3xl md:text-4xl font-bold text-[#FFD700] mb-6">
                  €29<span className="text-base md:text-lg text-white/60">/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#FFD700] mr-3 flex-shrink-0" />
                    500 AI interactions
                  </li>
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#FFD700] mr-3 flex-shrink-0" />
                    WhatsApp integration
                  </li>
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#FFD700] mr-3 flex-shrink-0" />
                    Basic booking system
                  </li>
                </ul>
                <Link href="/business-signup">
                  <Button className="w-full bg-white/20 text-white border border-[#FFD700] hover:bg-[#FFD700] hover:text-black text-sm md:text-base">
                    Start 7-Day Free Trial
                  </Button>
                </Link>
              </Card>
              <Card className="bg-white/15 backdrop-blur-md border-[#FFD700] border-2 p-6 md:p-8 hover:bg-white/20 transition-all duration-300 md:scale-105">
                <Badge className="bg-[#FFD700] text-black mb-4 text-xs md:text-sm">Most Popular</Badge>
                <h3 className="text-xl md:text-2xl font-bold mb-4">Business</h3>
                <div className="text-3xl md:text-4xl font-bold text-[#FFD700] mb-6">
                  €75<span className="text-base md:text-lg text-white/60">/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#FFD700] mr-3 flex-shrink-0" />
                    Unlimited AI interactions
                  </li>
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#FFD700] mr-3 flex-shrink-0" />
                    Multi-language support (5+ languages)
                  </li>
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#FFD700] mr-3 flex-shrink-0" />
                    Voice calls + WhatsApp + QR codes
                  </li>
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#FFD700] mr-3 flex-shrink-0" />
                    Real-time dashboard
                  </li>
                </ul>
                <Link href="/business-signup">
                  <Button className="w-full bg-[#FFD700] text-black hover:bg-[#FFD700]/90 text-sm md:text-base">
                    Start Free Trial
                  </Button>
                </Link>
              </Card>
              <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 md:p-8 hover:bg-white/20 transition-all duration-300">
                <h3 className="text-xl md:text-2xl font-bold mb-4">Enterprise</h3>
                <div className="text-3xl md:text-4xl font-bold text-[#B76E79] mb-6">Custom</div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#B76E79] mr-3 flex-shrink-0" />
                    Custom AI training
                  </li>
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#B76E79] mr-3 flex-shrink-0" />
                    White-label solution
                  </li>
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#B76E79] mr-3 flex-shrink-0" />
                    Dedicated support
                  </li>
                  <li className="flex items-center text-sm md:text-base">
                    <Check className="h-4 w-4 md:h-5 md:w-5 text-[#B76E79] mr-3 flex-shrink-0" />
                    SLA guarantee
                  </li>
                </ul>
                <Button className="w-full bg-white/20 text-white border border-[#B76E79] hover:bg-[#B76E79] hover:text-white text-sm md:text-base">
                  Contact Sales
                </Button>
              </Card>
            </div>

            <div className="text-center mt-12">
              <p className="text-white/80 text-lg lg:text-xl xl:text-2xl">
                30-day money-back guarantee - if it doesn't increase your bookings, it's free
              </p>
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <section className="relative z-10 px-4 md:px-6 py-12 md:py-20">
          <div className="max-w-8xl mx-auto">
            <div className="text-center mb-12 md:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-6 md:mb-8 bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
                Trusted by 500+ Businesses Across Europe
              </h2>

              <div
                className="relative overflow-hidden mb-12"
                onMouseEnter={() => handleMouseEnter("reviews-scroll")}
                onMouseLeave={() => handleMouseLeave("reviews-scroll")}
                onTouchStart={() => handleMouseEnter("reviews-scroll")}
                onTouchEnd={() => handleMouseLeave("reviews-scroll")}
              >
                <div
                  id="reviews-scroll"
                  className="flex gap-6 animate-scroll-left"
                  style={{
                    animation: "scroll-left 30s linear infinite",
                    width: "calc(400px * 12)", // 12 cards * 400px width
                  }}
                >
                  {/* First set of reviews */}
                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "Increased daily revenue by €400 from calls we used to miss"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Maria, Restaurant Owner</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "Our AI scheduled 847 appointments last month while we focused on customers"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— James, Salon Manager</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "Customers love the instant responses - no more phone tag"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Sarah, Clinic Director</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "AI handles 90% of our bookings now. Staff can focus on service quality"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Antonio, Pizzeria Owner</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "Never lose another customer to busy signals. Game changer!"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Lisa, Dental Practice</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "Multilingual support brought us 40% more international customers"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Carlos, Auto Repair Shop</cite>
                  </Card>

                  {/* Duplicate set for seamless loop */}
                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "ROI paid for itself in 3 days. Best investment we've made"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Emma, Beauty Salon</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "24/7 availability means we capture weekend and holiday bookings"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Michael, Fitness Studio</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "Setup took 15 minutes. Started getting bookings immediately"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Sophie, Spa Owner</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "Customers prefer chatting with AI over waiting on hold"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— David, Veterinary Clinic</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "Reduced no-shows by 60% with automated confirmations"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Rachel, Medical Center</cite>
                  </Card>

                  <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 min-w-[350px] flex-shrink-0">
                    <div className="flex items-center justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-[#FFD700] fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-white/90 mb-4 italic text-sm">
                      "AI upsells better than our staff - increased average order by 25%"
                    </blockquote>
                    <cite className="text-[#FFD700] font-semibold text-xs">— Marco, Italian Restaurant</cite>
                  </Card>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-6 md:gap-8 xl:gap-12 items-center opacity-60">
              <div className="text-center">
                <div className="text-xl md:text-2xl lg:text-3xl font-bold text-[#FFD700]">500+</div>
                <div className="text-white/80 text-sm md:text-base">Active Businesses</div>
              </div>
              <div className="text-center">
                <div className="text-xl md:text-2xl lg:text-3xl font-bold text-[#FFD700]">99.9%</div>
                <div className="text-white/80 text-sm md:text-base">Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-xl md:text-2xl lg:text-3xl font-bold text-[#FFD700]">50M+</div>
                <div className="text-white/80 text-sm md:text-base">Messages Processed</div>
              </div>
              <div className="text-center">
                <div className="text-xl md:text-2xl lg:text-3xl font-bold text-[#FFD700]">24/7</div>
                <div className="text-white/80 text-sm md:text-base">AI Availability</div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative z-10 px-4 md:px-6 py-12 md:py-20">
          <div className="max-w-7xl xl:max-w-8xl mx-auto text-center">
            <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 backdrop-blur-md border-orange-500/30 p-8 md:p-12 xl:p-16">
              <Card className="bg-[#0A0A0A] p-8 md:p-12 xl:p-16 rounded-xl">
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 md:mb-6 bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
                  See Your AI in Action
                </h2>
                <p className="text-lg md:text-xl lg:text-2xl xl:text-3xl text-white/80 mb-6 md:mb-8 max-w-4xl mx-auto">
                  Start with a 7-day free trial - see the bookings flow in. No credit card required.
                </p>
                <div className="space-y-4 lg:space-y-0 lg:space-x-4 lg:flex lg:justify-center lg:items-center">
                  <Link href="/business-signup">
                    <Button className="bg-gradient-to-r from-[#FFD700] to-[#B76E79] text-black text-base md:text-lg lg:text-xl xl:text-2xl px-6 md:px-8 xl:px-12 py-3 md:py-4 xl:py-6 hover:scale-105 transition-transform">
                      Get Your AI Working Today
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    className="border-[#FFD700] text-[#FFD700] hover:bg-[#FFD700] hover:text-black text-base md:text-lg lg:text-xl xl:text-2xl px-6 md:px-8 xl:px-12 py-3 md:py-4 xl:py-6 bg-transparent"
                  >
                    Watch Live Demo
                  </Button>
                </div>
                <p className="text-white/60 mt-6 text-sm md:text-base lg:text-lg xl:text-xl">
                  7-day free trial • 15-minute setup • 30-day money-back guarantee
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="relative z-10 px-4 md:px-6 py-8 md:py-12 border-t border-white/20">
          <div className="max-w-8xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-xl md:text-2xl font-bold bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
                X-SevenAI
              </div>
              <div className="hidden md:flex items-center space-x-8">
                <a href="#features" className="text-white/80 hover:text-[#FFD700] transition-colors">
                  Features
                </a>
                <a href="#pricing" className="text-white/80 hover:text-[#FFD700] transition-colors">
                  Pricing
                </a>
                <Link href="/auth" className="text-white/80 hover:text-[#FFD700] transition-colors">
                  Login
                </Link>
                <Link href="/business-signup">
                  <Button className="bg-[#FFD700] text-black hover:bg-[#FFD700]/90">Start Free Trial</Button>
                </Link>
              </div>
              <Button size="icon" className="md:hidden bg-[#FFD700] text-black">
                <Menu className="h-4 w-4" />
              </Button>
            </div>
            <div className="text-center text-white/40 mt-6 md:mt-8 text-sm md:text-base">
              © 2024 X-SevenAI. Never Miss Another Customer Again.
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
