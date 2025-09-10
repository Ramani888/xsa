"use client"

import type React from "react"

import { useState } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { UploadIcon, FileTextIcon, PrinterIcon, CreditCardIcon, BanknoteIcon } from "lucide-react"

// Static shop data for demo
const shopData = {
  "demo-shop": {
    name: "Quick Print Shop",
    address: "123 Main Street, City",
    phone: "+1234567890",
  },
}

export default function CustomerUploadPage() {
  const params = useParams()
  const shopId = params.shopId as string
  const shop = shopData[shopId as keyof typeof shopData] || shopData["demo-shop"]

  const [step, setStep] = useState(1)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    email: "",
    notes: "",
  })
  const [printOptions, setPrintOptions] = useState({
    type: "bw", // bw or color
    copies: 1,
    paperSize: "a4",
  })
  const [paymentMethod, setPaymentMethod] = useState("offline")
  const [totalPages, setTotalPages] = useState(0)
  const [totalPrice, setTotalPrice] = useState(0)

  // Pricing (static for demo)
  const pricing = {
    bw: 0.5, // per page
    color: 1.5, // per page
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setUploadedFiles(files)

    // Simulate page counting (in real app, you'd analyze the PDF)
    const estimatedPages = files.reduce((total, file) => {
      // Rough estimation: 1MB = ~10 pages for PDF
      return total + Math.max(1, Math.floor((file.size / (1024 * 1024)) * 10))
    }, 0)

    setTotalPages(estimatedPages)
    calculatePrice(estimatedPages, printOptions.type, printOptions.copies)
  }

  const calculatePrice = (pages: number, type: string, copies: number) => {
    const pricePerPage = pricing[type as keyof typeof pricing]
    const total = pages * copies * pricePerPage
    setTotalPrice(total)
  }

  const handlePrintOptionsChange = (field: string, value: string | number) => {
    const newOptions = { ...printOptions, [field]: value }
    setPrintOptions(newOptions)
    calculatePrice(totalPages, newOptions.type, newOptions.copies)
  }

  const handleCustomerInfoChange = (field: string, value: string) => {
    setCustomerInfo((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmitOrder = () => {
    // Create order object
    const order = {
      id: `ORD-${Date.now()}`,
      shopId,
      customer: customerInfo,
      files: uploadedFiles.map((f) => ({ name: f.name, size: f.size })),
      printOptions,
      totalPages,
      totalPrice,
      paymentMethod,
      status: "pending",
      createdAt: new Date().toISOString(),
    }

    // Store in localStorage for demo (in real app, send to API)
    const existingOrders = JSON.parse(localStorage.getItem("orders") || "[]")
    existingOrders.push(order)
    localStorage.setItem("orders", JSON.stringify(existingOrders))

    setStep(4) // Success step
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <PrinterIcon className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-primary mb-2">{shop.name}</h1>
          <p className="text-muted-foreground">{shop.address}</p>
          <p className="text-muted-foreground">{shop.phone}</p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            {[1, 2, 3, 4].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step >= stepNum ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {stepNum}
                </div>
                {stepNum < 4 && <div className={`w-12 h-0.5 ${step > stepNum ? "bg-primary" : "bg-muted"}`} />}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Upload Documents */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UploadIcon className="w-5 h-5" />
                Upload Your Documents
              </CardTitle>
              <CardDescription>Select the files you want to print</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <Label htmlFor="file-upload" className="cursor-pointer">
                  <div className="space-y-2">
                    <FileTextIcon className="w-12 h-12 text-muted-foreground mx-auto" />
                    <p className="text-lg font-medium">Click to upload files</p>
                    <p className="text-sm text-muted-foreground">PDF, DOC, DOCX, JPG, PNG files supported</p>
                  </div>
                </Label>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium">Uploaded Files:</h4>
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm">{file.name}</span>
                      <Badge variant="outline">{(file.size / 1024 / 1024).toFixed(2)} MB</Badge>
                    </div>
                  ))}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      Estimated pages: <strong>{totalPages}</strong>
                    </p>
                  </div>
                </div>
              )}

              <Button onClick={() => setStep(2)} className="w-full" disabled={uploadedFiles.length === 0}>
                Continue to Print Options
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Print Options */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Print Options</CardTitle>
              <CardDescription>Choose your printing preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>Print Type</Label>
                <RadioGroup
                  value={printOptions.type}
                  onValueChange={(value) => handlePrintOptionsChange("type", value)}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="bw" id="bw" />
                    <Label htmlFor="bw">Black & White - $0.50 per page</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="color" id="color" />
                    <Label htmlFor="color">Color - $1.50 per page</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="copies">Number of Copies</Label>
                <Input
                  id="copies"
                  type="number"
                  min="1"
                  max="100"
                  value={printOptions.copies}
                  onChange={(e) => handlePrintOptionsChange("copies", Number.parseInt(e.target.value))}
                />
              </div>

              <div className="space-y-3">
                <Label>Paper Size</Label>
                <RadioGroup
                  value={printOptions.paperSize}
                  onValueChange={(value) => handlePrintOptionsChange("paperSize", value)}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="a4" id="a4" />
                    <Label htmlFor="a4">A4</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="letter" id="letter" />
                    <Label htmlFor="letter">Letter</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Cost:</span>
                  <span className="text-2xl font-bold text-primary">${totalPrice.toFixed(2)}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {totalPages} pages × {printOptions.copies} copies × $
                  {pricing[printOptions.type as keyof typeof pricing]} per page
                </p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={() => setStep(3)} className="flex-1">
                  Continue to Payment
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Customer Info & Payment */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Customer Information & Payment</CardTitle>
              <CardDescription>Provide your details and choose payment method</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={customerInfo.name}
                    onChange={(e) => handleCustomerInfoChange("name", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={customerInfo.phone}
                    onChange={(e) => handleCustomerInfoChange("phone", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email (optional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) => handleCustomerInfoChange("email", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Special Instructions (optional)</Label>
                <Textarea
                  id="notes"
                  value={customerInfo.notes}
                  onChange={(e) => handleCustomerInfoChange("notes", e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-3">
                <Label>Payment Method</Label>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="offline" id="offline" />
                    <Label htmlFor="offline" className="flex items-center gap-2">
                      <BanknoteIcon className="w-4 h-4" />
                      Pay at Shop (Cash/Card)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="online" id="online" />
                    <Label htmlFor="online" className="flex items-center gap-2">
                      <CreditCardIcon className="w-4 h-4" />
                      Pay Online (Coming Soon)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="bg-card p-4 rounded-lg border">
                <h4 className="font-medium mb-2">Order Summary</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Files:</span>
                    <span>{uploadedFiles.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pages:</span>
                    <span>{totalPages}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Copies:</span>
                    <span>{printOptions.copies}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Type:</span>
                    <span>{printOptions.type === "bw" ? "Black & White" : "Color"}</span>
                  </div>
                  <div className="flex justify-between font-medium text-base pt-2 border-t">
                    <span>Total:</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  Back
                </Button>
                <Button
                  onClick={handleSubmitOrder}
                  className="flex-1"
                  disabled={!customerInfo.name || !customerInfo.phone}
                >
                  Place Order
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <Card>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary/20">
                <PrinterIcon className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-primary">Order Placed Successfully!</CardTitle>
              <CardDescription>Your print job has been sent to {shop.name}</CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                <p className="text-primary font-medium">Order Total: ${totalPrice.toFixed(2)}</p>
                <p className="text-primary/80 text-sm mt-1">
                  {paymentMethod === "offline" ? "Pay at the shop when you collect" : "Payment processed online"}
                </p>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Next Steps:</strong>
                  <br />• The shop owner will process your order
                  <br />• You'll receive a notification when it's ready
                  <br />• Visit the shop to collect your prints
                </AlertDescription>
              </Alert>

              <Button onClick={() => window.location.reload()} className="w-full">
                Place Another Order
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
