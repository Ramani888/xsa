"use client"

import { useAuth } from "@/components/auth-guard"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PrinterIcon, DollarSignIcon, ClockIcon, UsersIcon, TrendingUpIcon, FileTextIcon } from "lucide-react"

// Static data for demo
const todayStats = {
  totalOrders: 24,
  revenue: 156.5,
  pendingOrders: 8,
  completedOrders: 16,
}

const recentOrders = [
  {
    id: "ORD-001",
    customerName: "John Smith",
    pages: 5,
    type: "B&W",
    amount: 2.5,
    status: "pending",
    time: "10 mins ago",
  },
  {
    id: "ORD-002",
    customerName: "Sarah Johnson",
    pages: 12,
    type: "Color",
    amount: 18.0,
    status: "printing",
    time: "25 mins ago",
  },
  {
    id: "ORD-003",
    customerName: "Mike Davis",
    pages: 3,
    type: "B&W",
    amount: 1.5,
    status: "completed",
    time: "1 hour ago",
  },
  {
    id: "ORD-004",
    customerName: "Emily Wilson",
    pages: 8,
    type: "Color",
    amount: 12.0,
    status: "pending",
    time: "2 hours ago",
  },
]

export default function DashboardPage() {
  const { shopOwner } = useAuth()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "printing":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back, {shopOwner?.shopName || "Shop Owner"}</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders Today</CardTitle>
            <FileTextIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{todayStats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUpIcon className="inline h-3 w-3 mr-1" />
              +12% from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
            <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">${todayStats.revenue}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUpIcon className="inline h-3 w-3 mr-1" />
              +8% from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <ClockIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{todayStats.pendingOrders}</div>
            <p className="text-xs text-muted-foreground">Awaiting processing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
            <PrinterIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{todayStats.completedOrders}</div>
            <p className="text-xs text-muted-foreground">Successfully printed</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest print jobs from customers</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              View All Orders
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <UsersIcon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{order.customerName}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.pages} pages • {order.type} • {order.time}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="font-medium">${order.amount}</p>
                    <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                  </div>
                  {order.status === "pending" && (
                    <Button size="sm" variant="outline">
                      Process
                    </Button>
                  )}
                  {order.status === "printing" && (
                    <Button size="sm" className="bg-green-600 hover:bg-green-700">
                      Complete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="h-20 flex-col space-y-2">
              <PrinterIcon className="w-6 h-6" />
              <span>Print Queue</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col space-y-2 bg-transparent">
              <DollarSignIcon className="w-6 h-6" />
              <span>Daily Report</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col space-y-2 bg-transparent">
              <UsersIcon className="w-6 h-6" />
              <span>Customer List</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
