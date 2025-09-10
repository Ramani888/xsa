"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  PrinterIcon,
  EyeIcon,
  CheckCircleIcon,
  ClockIcon,
  SearchIcon,
  FilterIcon,
  FileTextIcon,
  UserIcon,
  DollarSignIcon,
} from "lucide-react"

interface Order {
  id: string
  shopId: string
  customer: {
    name: string
    phone: string
    email: string
    notes: string
  }
  files: Array<{ name: string; size: number }>
  printOptions: {
    type: string
    copies: number
    paperSize: string
  }
  totalPages: number
  totalPrice: number
  paymentMethod: string
  status: "pending" | "printing" | "completed"
  createdAt: string
  completedAt?: string
}

// Static demo orders
const demoOrders: Order[] = [
  {
    id: "ORD-001",
    shopId: "demo-shop",
    customer: {
      name: "John Smith",
      phone: "+1234567890",
      email: "john@example.com",
      notes: "Please print double-sided",
    },
    files: [{ name: "Resume.pdf", size: 245760 }],
    printOptions: { type: "bw", copies: 3, paperSize: "a4" },
    totalPages: 2,
    totalPrice: 3.0,
    paymentMethod: "offline",
    status: "pending",
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "ORD-002",
    shopId: "demo-shop",
    customer: {
      name: "Sarah Johnson",
      phone: "+1987654321",
      email: "sarah@example.com",
      notes: "",
    },
    files: [{ name: "Presentation.pptx", size: 1048576 }],
    printOptions: { type: "color", copies: 1, paperSize: "a4" },
    totalPages: 12,
    totalPrice: 18.0,
    paymentMethod: "offline",
    status: "printing",
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: "ORD-003",
    shopId: "demo-shop",
    customer: {
      name: "Mike Davis",
      phone: "+1122334455",
      email: "",
      notes: "Urgent - needed by 3 PM",
    },
    files: [{ name: "Contract.pdf", size: 512000 }],
    printOptions: { type: "bw", copies: 1, paperSize: "a4" },
    totalPages: 5,
    totalPrice: 2.5,
    paymentMethod: "offline",
    status: "completed",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    completedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
]

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [statusMessage, setStatusMessage] = useState("")

  useEffect(() => {
    // Load orders from localStorage and merge with demo data
    const storedOrders = JSON.parse(localStorage.getItem("orders") || "[]")
    const allOrders = [...demoOrders, ...storedOrders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    setOrders(allOrders)
    setFilteredOrders(allOrders)
  }, [])

  useEffect(() => {
    let filtered = orders

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (order) =>
          order.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.customer.phone.includes(searchTerm),
      )
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((order) => order.status === statusFilter)
    }

    setFilteredOrders(filtered)
  }, [orders, searchTerm, statusFilter])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "printing":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <ClockIcon className="w-4 h-4" />
      case "printing":
        return <PrinterIcon className="w-4 h-4" />
      case "completed":
        return <CheckCircleIcon className="w-4 h-4" />
      default:
        return <ClockIcon className="w-4 h-4" />
    }
  }

  const updateOrderStatus = (orderId: string, newStatus: "pending" | "printing" | "completed") => {
    const updatedOrders = orders.map((order) => {
      if (order.id === orderId) {
        const updatedOrder = {
          ...order,
          status: newStatus,
          completedAt: newStatus === "completed" ? new Date().toISOString() : order.completedAt,
        }
        return updatedOrder
      }
      return order
    })

    setOrders(updatedOrders)

    // Update localStorage
    const storedOrders = updatedOrders.filter((order) => !demoOrders.find((demo) => demo.id === order.id))
    localStorage.setItem("orders", JSON.stringify(storedOrders))

    if (newStatus === "completed") {
      setStatusMessage(`Order ${orderId} marked as completed!`)
      setTimeout(() => setStatusMessage(""), 3000)
    }
  }

  const handlePrintOrder = (orderId: string) => {
    // Simulate printing process
    updateOrderStatus(orderId, "printing")
    setStatusMessage(`Printing started for order ${orderId}`)
    setTimeout(() => setStatusMessage(""), 3000)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const formatFileSize = (bytes: number) => {
    return (bytes / 1024 / 1024).toFixed(2) + " MB"
  }

  const getOrderStats = () => {
    const pending = orders.filter((o) => o.status === "pending").length
    const printing = orders.filter((o) => o.status === "printing").length
    const completed = orders.filter((o) => o.status === "completed").length
    const totalRevenue = orders.filter((o) => o.status === "completed").reduce((sum, o) => sum + o.totalPrice, 0)

    return { pending, printing, completed, totalRevenue }
  }

  const stats = getOrderStats()

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Order Management</h1>
          <p className="text-muted-foreground mt-1">Track and manage all print orders</p>
        </div>
      </div>

      {/* Notification */}
      {statusMessage && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircleIcon className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{statusMessage}</AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <ClockIcon className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Printing</p>
                <p className="text-2xl font-bold text-blue-600">{stats.printing}</p>
              </div>
              <PrinterIcon className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <CheckCircleIcon className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Revenue</p>
                <p className="text-2xl font-bold text-primary">${stats.totalRevenue.toFixed(2)}</p>
              </div>
              <DollarSignIcon className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search by customer name, order ID, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <FilterIcon className="w-4 h-4 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Orders</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="printing">Printing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle>Orders ({filteredOrders.length})</CardTitle>
          <CardDescription>Manage your print orders</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-8">
                <FileTextIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No orders found</p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div key={order.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <UserIcon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">{order.customer.name}</h3>
                        <p className="text-sm text-muted-foreground">{order.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 sm:mt-0">
                      <Badge className={getStatusColor(order.status)}>
                        {getStatusIcon(order.status)}
                        <span className="ml-1 capitalize">{order.status}</span>
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Files & Pages</p>
                      <p className="font-medium">
                        {order.files.length} files, {order.totalPages} pages
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Print Type</p>
                      <p className="font-medium">
                        {order.printOptions.type === "bw" ? "B&W" : "Color"} × {order.printOptions.copies}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total</p>
                      <p className="font-medium text-primary">${order.totalPrice.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                          <EyeIcon className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Order Details - {selectedOrder?.id}</DialogTitle>
                          <DialogDescription>Complete order information</DialogDescription>
                        </DialogHeader>
                        {selectedOrder && (
                          <Tabs defaultValue="customer" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                              <TabsTrigger value="customer">Customer</TabsTrigger>
                              <TabsTrigger value="files">Files</TabsTrigger>
                              <TabsTrigger value="settings">Settings</TabsTrigger>
                            </TabsList>
                            <TabsContent value="customer" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Customer Name</Label>
                                  <p className="font-medium">{selectedOrder.customer.name}</p>
                                </div>
                                <div>
                                  <Label>Phone</Label>
                                  <p className="font-medium">{selectedOrder.customer.phone}</p>
                                </div>
                                <div>
                                  <Label>Email</Label>
                                  <p className="font-medium">{selectedOrder.customer.email || "Not provided"}</p>
                                </div>
                                <div>
                                  <Label>Order Date</Label>
                                  <p className="font-medium">{formatDate(selectedOrder.createdAt)}</p>
                                </div>
                              </div>
                              {selectedOrder.customer.notes && (
                                <div>
                                  <Label>Special Instructions</Label>
                                  <p className="font-medium">{selectedOrder.customer.notes}</p>
                                </div>
                              )}
                            </TabsContent>
                            <TabsContent value="files" className="space-y-4">
                              {selectedOrder.files.map((file, index) => (
                                <div key={index} className="flex items-center justify-between p-3 border rounded">
                                  <div className="flex items-center gap-3">
                                    <FileTextIcon className="w-5 h-5 text-muted-foreground" />
                                    <div>
                                      <p className="font-medium">{file.name}</p>
                                      <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </TabsContent>
                            <TabsContent value="settings" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Print Type</Label>
                                  <p className="font-medium">
                                    {selectedOrder.printOptions.type === "bw" ? "Black & White" : "Color"}
                                  </p>
                                </div>
                                <div>
                                  <Label>Copies</Label>
                                  <p className="font-medium">{selectedOrder.printOptions.copies}</p>
                                </div>
                                <div>
                                  <Label>Paper Size</Label>
                                  <p className="font-medium">{selectedOrder.printOptions.paperSize.toUpperCase()}</p>
                                </div>
                                <div>
                                  <Label>Payment Method</Label>
                                  <p className="font-medium capitalize">{selectedOrder.paymentMethod}</p>
                                </div>
                              </div>
                              <div className="bg-primary/5 p-4 rounded-lg">
                                <div className="flex justify-between items-center">
                                  <span className="font-medium">Total Cost:</span>
                                  <span className="text-xl font-bold text-primary">
                                    ${selectedOrder.totalPrice.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            </TabsContent>
                          </Tabs>
                        )}
                      </DialogContent>
                    </Dialog>

                    {order.status === "pending" && (
                      <Button size="sm" onClick={() => handlePrintOrder(order.id)}>
                        <PrinterIcon className="w-4 h-4 mr-2" />
                        Start Printing
                      </Button>
                    )}

                    {order.status === "printing" && (
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => updateOrderStatus(order.id, "completed")}
                      >
                        <CheckCircleIcon className="w-4 h-4 mr-2" />
                        Mark Complete
                      </Button>
                    )}

                    {order.status === "completed" && (
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <CheckCircleIcon className="w-3 h-3 mr-1" />
                        Completed {order.completedAt && formatDate(order.completedAt)}
                      </Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
