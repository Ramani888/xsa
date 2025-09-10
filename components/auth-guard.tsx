"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

interface ShopOwner {
  id: string
  email: string
  shopName: string
  ownerName?: string
  address?: string
  phone?: string
  qrCodeId?: string
  createdAt?: string
}

interface AuthGuardProps {
  children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const shopOwner = localStorage.getItem("shopOwner")
    if (shopOwner) {
      setIsAuthenticated(true)
    } else {
      router.push("/auth/login")
    }
    setLoading(false)
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}

export function useAuth() {
  const [shopOwner, setShopOwner] = useState<ShopOwner | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem("shopOwner")
    if (stored) {
      setShopOwner(JSON.parse(stored))
    }
  }, [])

  const logout = () => {
    localStorage.removeItem("shopOwner")
    setShopOwner(null)
    window.location.href = "/auth/login"
  }

  return { shopOwner, logout }
}
