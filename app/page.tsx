import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PrinterIcon, QrCodeIcon, ShoppingCartIcon } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-primary mb-6">XeroxShop Pro</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Modern xerox shop management system. Streamline your business with QR code integration and digital order
            management.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8">
              <Link href="/auth/login">Shop Owner Login</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 bg-transparent">
              <Link href="/auth/signup">Register Your Shop</Link>
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="text-center">
            <CardHeader>
              <QrCodeIcon className="w-12 h-12 text-primary mx-auto mb-4" />
              <CardTitle>QR Code Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Generate unique QR codes for your shop. Customers can scan and upload documents instantly.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <ShoppingCartIcon className="w-12 h-12 text-secondary mx-auto mb-4" />
              <CardTitle>Order Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Track all orders in real-time. Manage print jobs, pricing, and customer notifications efficiently.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <PrinterIcon className="w-12 h-12 text-accent mx-auto mb-4" />
              <CardTitle>Print Control</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Control print settings, manage color vs B&W options, and handle payments seamlessly.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
