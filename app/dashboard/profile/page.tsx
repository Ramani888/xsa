"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useAuth } from "@/components/auth-guard"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  QrCodeIcon,
  DownloadIcon,
  EditIcon,
  SaveIcon,
  XIcon,
  CopyIcon,
  MapPinIcon,
  PhoneIcon,
  MailIcon,
  DollarSignIcon,
} from "lucide-react"
import { QRCodeSVG } from "qrcode.react"

export default function ProfilePage() {
  const { shopOwner } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const qrRef = useRef<HTMLDivElement>(null)

  const [formData, setFormData] = useState({
    shopName: shopOwner?.shopName || "",
    ownerName: shopOwner?.ownerName || "",
    email: shopOwner?.email || "",
    phone: shopOwner?.phone || "",
    address: shopOwner?.address || "",
    blackWhitePrice: shopOwner?.blackWhitePrice || "0.10",
    colorPrice: shopOwner?.colorPrice || "0.50",
  })

  const qrCodeUrl = `${window.location.origin}/upload/${shopOwner?.qrCodeId || "demo-shop"}`

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSave = () => {
    const updatedShopOwner = {
      ...shopOwner,
      ...formData,
    }
    localStorage.setItem("shopOwner", JSON.stringify(updatedShopOwner))
    setIsEditing(false)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
    window.location.reload()
  }

  const handleCancel = () => {
    setFormData({
      shopName: shopOwner?.shopName || "",
      ownerName: shopOwner?.ownerName || "",
      email: shopOwner?.email || "",
      phone: shopOwner?.phone || "",
      address: shopOwner?.address || "",
      blackWhitePrice: shopOwner?.blackWhitePrice || "0.10",
      colorPrice: shopOwner?.colorPrice || "0.50",
    })
    setIsEditing(false)
  }

  const downloadQRCode = () => {
    const svg = qrRef.current?.querySelector("svg")
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg)
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      const img = new Image()

      canvas.width = 300
      canvas.height = 300

      img.onload = () => {
        ctx?.drawImage(img, 0, 0, 300, 300)
        const pngFile = canvas.toDataURL("image/png")

        const downloadLink = document.createElement("a")
        downloadLink.download = `${shopOwner?.shopName || "shop"}-qr-code.png`
        downloadLink.href = pngFile
        downloadLink.click()
      }

      img.src = "data:image/svg+xml;base64," + btoa(svgData)
    }
  }

  const copyQRUrl = async () => {
    try {
      await navigator.clipboard.writeText(qrCodeUrl)
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 2000)
    } catch (err) {
      console.error("Failed to copy URL:", err)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Shop Profile</h1>
          <p className="text-muted-foreground mt-1">Manage your shop information and QR code</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center gap-3">
          <ThemeToggle />
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="flex items-center gap-2">
              <EditIcon className="w-4 h-4" />
              Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex items-center gap-2">
                <SaveIcon className="w-4 h-4" />
                Save Changes
              </Button>
              <Button variant="outline" onClick={handleCancel} className="flex items-center gap-2 bg-transparent">
                <XIcon className="w-4 h-4" />
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>

      {showSuccess && (
        <Alert className="border-green-200 bg-green-50">
          <AlertDescription className="text-green-800">Profile updated successfully!</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Shop Information</CardTitle>
            <CardDescription>Your business details and contact information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="shopName">Shop Name</Label>
              {isEditing ? (
                <Input id="shopName" name="shopName" value={formData.shopName} onChange={handleInputChange} />
              ) : (
                <p className="text-lg font-medium">{shopOwner?.shopName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="ownerName">Owner Name</Label>
              {isEditing ? (
                <Input id="ownerName" name="ownerName" value={formData.ownerName} onChange={handleInputChange} />
              ) : (
                <p className="flex items-center gap-2">{shopOwner?.ownerName || "Not provided"}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              {isEditing ? (
                <Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} />
              ) : (
                <p className="flex items-center gap-2">
                  <MailIcon className="w-4 h-4 text-muted-foreground" />
                  {shopOwner?.email}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              {isEditing ? (
                <Input id="phone" name="phone" value={formData.phone} onChange={handleInputChange} />
              ) : (
                <p className="flex items-center gap-2">
                  <PhoneIcon className="w-4 h-4 text-muted-foreground" />
                  {shopOwner?.phone || "Not provided"}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Shop Address</Label>
              {isEditing ? (
                <Textarea id="address" name="address" value={formData.address} onChange={handleInputChange} rows={3} />
              ) : (
                <p className="flex items-start gap-2">
                  <MapPinIcon className="w-4 h-4 text-muted-foreground mt-1" />
                  <span>{shopOwner?.address || "Not provided"}</span>
                </p>
              )}
            </div>

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Account Status</Label>
                  <div className="mt-1">
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                  </div>
                </div>
                <div className="text-right">
                  <Label>Member Since</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {shopOwner?.createdAt ? new Date(shopOwner.createdAt).toLocaleDateString() : "Today"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCodeIcon className="w-5 h-5" />
              Your Shop QR Code
            </CardTitle>
            <CardDescription>Customers scan this code to upload documents for printing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              <div ref={qrRef} className="p-4 bg-white rounded-lg border-2 border-dashed border-primary/30">
                <QRCodeSVG
                  value={qrCodeUrl}
                  size={200}
                  bgColor="#ffffff"
                  fgColor="#3d5943"
                  level="M"
                  includeMargin={true}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label>QR Code URL</Label>
                <div className="flex gap-2 mt-1">
                  <Input value={qrCodeUrl} readOnly className="text-sm" />
                  <Button variant="outline" size="sm" onClick={copyQRUrl}>
                    <CopyIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={downloadQRCode} className="flex items-center gap-2 flex-1">
                  <DownloadIcon className="w-4 h-4" />
                  Download QR Code
                </Button>
                <Button variant="outline" className="flex-1 bg-transparent">
                  Print QR Code
                </Button>
              </div>
            </div>

            <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
              <h4 className="font-medium text-primary mb-2">How to use your QR Code:</h4>
              <ul className="text-sm text-primary/80 space-y-1">
                <li>• Print and display the QR code in your shop</li>
                <li>• Customers scan it with their phone camera</li>
                <li>• They can upload documents directly to your system</li>
                <li>• Orders appear instantly in your dashboard</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSignIcon className="w-5 h-5" />
            Pricing Settings
          </CardTitle>
          <CardDescription>Set your print prices for different types</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="blackWhitePrice">Black & White Print (per page)</Label>
              {isEditing ? (
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="blackWhitePrice"
                    name="blackWhitePrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.blackWhitePrice}
                    onChange={handleInputChange}
                    className="pl-8"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold text-primary">${shopOwner?.blackWhitePrice || "0.10"}</div>
                  <span className="text-muted-foreground">per page</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="colorPrice">Color Print (per page)</Label>
              {isEditing ? (
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="colorPrice"
                    name="colorPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.colorPrice}
                    onChange={handleInputChange}
                    className="pl-8"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold text-secondary">${shopOwner?.colorPrice || "0.50"}</div>
                  <span className="text-muted-foreground">per page</span>
                </div>
              )}
            </div>
          </div>

          {!isEditing && (
            <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <h4 className="font-medium text-primary mb-2">Pricing Information:</h4>
              <ul className="text-sm text-primary/80 space-y-1">
                <li>• These prices will be automatically calculated for customer orders</li>
                <li>• Customers will see the total cost before making payment</li>
                <li>• You can update prices anytime from this profile page</li>
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Shop Statistics</CardTitle>
          <CardDescription>Overview of your shop performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <div className="text-2xl font-bold text-primary">156</div>
              <div className="text-sm text-muted-foreground">Total Orders</div>
            </div>
            <div className="text-center p-4 bg-secondary/5 rounded-lg">
              <div className="text-2xl font-bold text-secondary">$1,234</div>
              <div className="text-sm text-muted-foreground">Total Revenue</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">98%</div>
              <div className="text-sm text-muted-foreground">Completion Rate</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">4.8</div>
              <div className="text-sm text-muted-foreground">Avg Rating</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
