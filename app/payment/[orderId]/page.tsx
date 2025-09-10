"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { PaymentProcessor } from "@/components/payment-processor"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircleIcon, XCircleIcon } from "lucide-react"

interface Order {
  id: string
  customer: { name: string; phone: string; email: string }
  totalPrice: number
  paymentMethod: string
  paymentStatus?: "pending" | "completed" | "failed"
  transactionId?: string
}

export default function PaymentPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.orderId as string

  const [order, setOrder] = useState<Order | null>(null)
  const [paymentResult, setPaymentResult] = useState<{
    success: boolean
    transactionId?: string
  } | null>(null)

  useEffect(() => {
    // Load order from localStorage
    const orders = JSON.parse(localStorage.getItem("orders") || "[]")
    const foundOrder = orders.find((o: Order) => o.id === orderId)
    setOrder(foundOrder)
  }, [orderId])

  const handlePaymentComplete = (success: boolean, transactionId?: string) => {
    setPaymentResult({ success, transactionId })

    if (order) {
      // Update order with payment status
      const orders = JSON.parse(localStorage.getItem("orders") || "[]")
      const updatedOrders = orders.map((o: Order) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: success ? "completed" : "failed",
              transactionId,
            }
          : o,
      )
      localStorage.setItem("orders", JSON.stringify(updatedOrders))
    }

    // Redirect after 3 seconds
    setTimeout(() => {
      router.push("/")
    }, 3000)
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">Order not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (paymentResult) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-card p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                paymentResult.success ? "bg-green-100" : "bg-red-100"
              }`}
            >
              {paymentResult.success ? (
                <CheckCircleIcon className="w-8 h-8 text-green-600" />
              ) : (
                <XCircleIcon className="w-8 h-8 text-red-600" />
              )}
            </div>
            <CardTitle className={paymentResult.success ? "text-green-600" : "text-red-600"}>
              {paymentResult.success ? "Payment Successful!" : "Payment Failed"}
            </CardTitle>
            <CardDescription>
              {paymentResult.success
                ? "Your payment has been processed successfully"
                : "There was an issue processing your payment"}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            {paymentResult.success && paymentResult.transactionId && (
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-green-800 font-medium">Transaction ID</p>
                <p className="text-green-700 text-sm">{paymentResult.transactionId}</p>
              </div>
            )}
            <Alert>
              <AlertDescription>
                {paymentResult.success
                  ? "You will be redirected to the homepage shortly..."
                  : "Please try again or contact the shop directly."}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card p-4">
      <div className="max-w-md mx-auto pt-8">
        <PaymentProcessor
          orderId={order.id}
          amount={order.totalPrice}
          paymentMethod={order.paymentMethod}
          onPaymentComplete={handlePaymentComplete}
        />
      </div>
    </div>
  )
}
