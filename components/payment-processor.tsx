"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { CreditCardIcon, BanknoteIcon } from "lucide-react"

interface PaymentProcessorProps {
  orderId: string
  amount: number
  paymentMethod: string
  onPaymentComplete: (success: boolean, transactionId?: string) => void
}

export function PaymentProcessor({ orderId, amount, paymentMethod, onPaymentComplete }: PaymentProcessorProps) {
  const [processing, setProcessing] = useState(false)
  const [paymentData, setPaymentData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
  })
  const [selectedMethod, setSelectedMethod] = useState(paymentMethod)

  const handleInputChange = (field: string, value: string) => {
    setPaymentData((prev) => ({ ...prev, [field]: value }))
  }

  const processPayment = async () => {
    setProcessing(true)

    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000))

    if (selectedMethod === "online") {
      // Simulate online payment success/failure (90% success rate)
      const success = Math.random() > 0.1
      const transactionId = success ? `TXN-${Date.now()}` : undefined
      onPaymentComplete(success, transactionId)
    } else {
      // Offline payment is always marked as pending
      onPaymentComplete(true, `OFFLINE-${Date.now()}`)
    }

    setProcessing(false)
  }

  if (selectedMethod === "offline") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BanknoteIcon className="w-5 h-5" />
            Offline Payment
          </CardTitle>
          <CardDescription>Customer will pay at the shop</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-blue-800 font-medium">Payment Method: Pay at Shop</p>
            <p className="text-blue-700 text-sm mt-1">
              Customer will pay ${amount.toFixed(2)} when collecting the order
            </p>
          </div>
          <Button onClick={processPayment} disabled={processing} className="w-full">
            {processing ? "Processing..." : "Confirm Order"}
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCardIcon className="w-5 h-5" />
          Online Payment
        </CardTitle>
        <CardDescription>Process payment for order {orderId}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <Label>Payment Method</Label>
          <RadioGroup value={selectedMethod} onValueChange={setSelectedMethod}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="online" id="online" />
              <Label htmlFor="online" className="flex items-center gap-2">
                <CreditCardIcon className="w-4 h-4" />
                Credit/Debit Card
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="offline" id="offline" />
              <Label htmlFor="offline" className="flex items-center gap-2">
                <BanknoteIcon className="w-4 h-4" />
                Pay at Shop
              </Label>
            </div>
          </RadioGroup>
        </div>

        {selectedMethod === "online" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cardholderName">Cardholder Name</Label>
              <Input
                id="cardholderName"
                placeholder="John Doe"
                value={paymentData.cardholderName}
                onChange={(e) => handleInputChange("cardholderName", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card Number</Label>
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={paymentData.cardNumber}
                onChange={(e) => handleInputChange("cardNumber", e.target.value)}
                maxLength={19}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <Input
                  id="expiryDate"
                  placeholder="MM/YY"
                  value={paymentData.expiryDate}
                  onChange={(e) => handleInputChange("expiryDate", e.target.value)}
                  maxLength={5}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  placeholder="123"
                  value={paymentData.cvv}
                  onChange={(e) => handleInputChange("cvv", e.target.value)}
                  maxLength={4}
                />
              </div>
            </div>
          </div>
        )}

        <div className="bg-primary/5 p-4 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="font-medium">Total Amount:</span>
            <span className="text-xl font-bold text-primary">${amount.toFixed(2)}</span>
          </div>
        </div>

        <Button
          onClick={processPayment}
          disabled={processing || (selectedMethod === "online" && !paymentData.cardNumber)}
          className="w-full"
        >
          {processing ? "Processing Payment..." : `Pay $${amount.toFixed(2)}`}
        </Button>
      </CardContent>
    </Card>
  )
}
