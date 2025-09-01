"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Mail, Lock, User, Eye, EyeOff } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

// Set NEXT_PUBLIC_DASHBOARD_URL environment variable for production
export default function AuthPage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (loading) return
    
    // Validate form data
    if (!formData.email || !formData.password) {
      toast.error("Please fill in all required fields")
      return
    }
    
    if (!isLogin && formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match")
      return
    }
    
    setLoading(true)
    
    try {
      if (isLogin) {
        // Sign in
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email.trim(),
          password: formData.password,
        })
        
        if (error) throw error
        
        toast.success("Welcome back!")
        // Update redirect to dashboard using env variable
        router.push(process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:5173/dashboard');
      } else {
        // Sign up
        const { data, error } = await supabase.auth.signUp({
          email: formData.email.trim(),
          password: formData.password,
          options: {
            data: {
              full_name: formData.name.trim(),
            }
          }
        })
        
        if (error) throw error
        
        if (data.user) {
          toast.success("Account created successfully!")
          // Update redirect to dashboard using env variable
          router.push(process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:5173/dashboard');
        } else {
          toast.success("Please check your email to confirm your account")
        }
      }
    } catch (error: any) {
      console.error("Authentication error:", error)
      toast.error(error.message || "An error occurred during authentication")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white overflow-hidden">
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
      <nav className="relative z-10 p-4 md:p-6 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 text-white/80 hover:text-[#FFD700] transition-colors">
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Home</span>
          </Link>
          <div className="text-xl md:text-2xl font-bold bg-gradient-to-r from-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
            X-SevenAI
          </div>
          <div className="w-24"></div> {/* Spacer for centering */}
        </div>
      </nav>

      {/* Auth Form */}
      <section className="relative z-10 px-4 md:px-6 py-12 md:py-20">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-white via-[#FFD700] to-[#B76E79] bg-clip-text text-transparent">
              {isLogin ? "Welcome Back" : "Join X-SevenAI"}
            </h1>
            <p className="text-white/80 text-lg">
              {isLogin ? "Sign in to your liquid intelligence" : "Start your AI journey today"}
            </p>
          </div>

          <Card className="bg-white/15 backdrop-blur-md border-white/20 p-6 md:p-8 hover:bg-white/20 transition-all duration-300">
            <form onSubmit={handleSubmit} className="space-y-6">
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-white/90 flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>Full Name</span>
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    required={!isLogin}
                    value={formData.name}
                    onChange={handleInputChange}
                    className="bg-white/10 border-white/20 text-white placeholder-white/60 focus:border-[#FFD700] focus:ring-[#FFD700]"
                    placeholder="Enter your full name"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/90 flex items-center space-x-2">
                  <Mail className="h-4 w-4" />
                  <span>Email</span>
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="bg-white/10 border-white/20 text-white placeholder-white/60 focus:border-[#FFD700] focus:ring-[#FFD700]"
                  placeholder="Enter your email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/90 flex items-center space-x-2">
                  <Lock className="h-4 w-4" />
                  <span>Password</span>
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    className="bg-white/10 border-white/20 text-white placeholder-white/60 focus:border-[#FFD700] focus:ring-[#FFD700] pr-10"
                    placeholder="Enter your password"
                  />
                  <Button
                    type="button"
                    size="icon"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-transparent hover:bg-white/10 text-white/60 hover:text-white h-8 w-8"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-white/90 flex items-center space-x-2">
                    <Lock className="h-4 w-4" />
                    <span>Confirm Password</span>
                  </Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    required={!isLogin}
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="bg-white/10 border-white/20 text-white placeholder-white/60 focus:border-[#FFD700] focus:ring-[#FFD700]"
                    placeholder="Confirm your password"
                  />
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#FFD700] to-[#B76E79] text-black text-lg py-3 hover:scale-105 transition-transform font-semibold disabled:opacity-50"
              >
                {loading ? "Processing..." : isLogin ? "Sign In" : "Start Free Trial"}
              </Button>

              {isLogin && (
                <div className="text-center">
                  <Link href="#" className="text-[#FFD700] hover:text-[#FFD700]/80 text-sm">
                    Forgot your password?
                  </Link>
                </div>
              )}
            </form>

            <div className="mt-8 pt-6 border-t border-white/20 text-center">
              <p className="text-white/80 mb-4">{isLogin ? "Don't have an account?" : "Already have an account?"}</p>
              <Button
                onClick={() => setIsLogin(!isLogin)}
                className="bg-white/10 text-white border border-white/20 hover:bg-white/20 hover:border-[#FFD700] transition-all"
              >
                {isLogin ? "Create Account" : "Sign In Instead"}
              </Button>
            </div>

            {!isLogin && (
              <div className="mt-6 text-center">
                <Card className="bg-white/10 backdrop-blur-md border-white/20 p-4">
                  <p className="text-white/80 text-sm mb-2">✨ What you get with your free trial:</p>
                  <ul className="text-white/70 text-sm space-y-1">
                    <li>• 100 AI interactions</li>
                    <li>• WhatsApp integration</li>
                    <li>• 14 days free access</li>
                    <li>• No credit card required</li>
                  </ul>
                </Card>
              </div>
            )}
          </Card>

          {!isLogin && (
            <div className="mt-8 text-center">
              <Card className="bg-white/10 backdrop-blur-md border-white/20 p-4">
                <p className="text-white/80 text-sm mb-2">✨ What you get with your free trial:</p>
                <ul className="text-white/70 text-sm space-y-1">
                  <li>• 100 AI interactions</li>
                  <li>• WhatsApp integration</li>
                  <li>• 14 days free access</li>
                  <li>• No credit card required</li>
                </ul>
              </Card>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
