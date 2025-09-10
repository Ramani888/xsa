"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Download,
  TrendingUp,
  TrendingDown,
  FileText,
  Users,
  DollarSign,
  Clock,
  Calendar,
  BarChart3,
} from "lucide-react"

interface DailyStats {
  date: string
  totalOrders: number
  totalRevenue: number
  bwOrders: number
  colorOrders: number
  onlinePayments: number
  offlinePayments: number
  avgOrderValue: number
  peakHour: string
  topCustomer: string
}

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [dailyStats, setDailyStats] = useState<DailyStats | null>(null)
  const [weeklyComparison, setWeeklyComparison] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    generateDailyReport()
  }, [selectedDate])

  const generateDailyReport = () => {
    setIsLoading(true)
    setTimeout(() => {
      // Get orders from localStorage
      const orders = JSON.parse(localStorage.getItem("xerox_orders") || "[]")
      const selectedDateOrders = orders.filter((order: any) => order.createdAt.startsWith(selectedDate))

      // Calculate daily statistics
      const totalOrders = selectedDateOrders.length
      const totalRevenue = selectedDateOrders.reduce((sum: number, order: any) => sum + order.totalPrice, 0)
      const bwOrders = selectedDateOrders.filter((order: any) => order.printType === "bw").length
      const colorOrders = selectedDateOrders.filter((order: any) => order.printType === "color").length
      const onlinePayments = selectedDateOrders.filter((order: any) => order.paymentMethod === "online").length
      const offlinePayments = selectedDateOrders.filter((order: any) => order.paymentMethod === "offline").length

      const stats: DailyStats = {
        date: selectedDate,
        totalOrders,
        totalRevenue,
        bwOrders,
        colorOrders,
        onlinePayments,
        offlinePayments,
        avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
        peakHour: "2:00 PM - 3:00 PM", // Mock data
        topCustomer: selectedDateOrders.length > 0 ? selectedDateOrders[0].customerName : "No orders today",
      }

      setDailyStats(stats)

      // Generate weekly comparison data
      const weeklyData = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split("T")[0]
        const dayOrders = orders.filter((order: any) => order.createdAt.startsWith(dateStr))

        weeklyData.push({
          date: dateStr,
          day: date.toLocaleDateString("en-US", { weekday: "short" }),
          fullDate: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          orders: dayOrders.length,
          revenue: dayOrders.reduce((sum: number, order: any) => sum + order.totalPrice, 0),
        })
      }
      setWeeklyComparison(weeklyData)
      setIsLoading(false)
    }, 500)
  }

  const exportReport = () => {
    if (!dailyStats) return

    const reportData = {
      date: dailyStats.date,
      summary: dailyStats,
      weeklyComparison,
      generatedAt: new Date().toISOString(),
    }

    const dataStr = JSON.stringify(reportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `xerox-shop-report-${dailyStats.date}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const getPercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0
    return ((current - previous) / previous) * 100
  }

  const yesterdayData = weeklyComparison.find((day) => {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    return day.date === yesterday.toISOString().split("T")[0]
  })

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="h-8 bg-muted rounded w-48 animate-pulse"></div>
            <div className="h-4 bg-muted rounded w-64 mt-2 animate-pulse"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-24 animate-pulse"></div>
                <div className="h-8 bg-muted rounded w-16 mt-2 animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 pb-6 border-b border-border">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Daily Reports</h1>
              <p className="text-muted-foreground">Track your shop's performance and business insights</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
          </div>
          <Button
            onClick={exportReport}
            variant="outline"
            className="flex items-center gap-2 bg-background hover:bg-muted"
          >
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {dailyStats && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-l-4 border-l-primary">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
                <div className="p-2 bg-primary/10 rounded-lg">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{dailyStats.totalOrders}</div>
                {yesterdayData && (
                  <div className="flex items-center mt-2">
                    {getPercentageChange(dailyStats.totalOrders, yesterdayData.orders) >= 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        getPercentageChange(dailyStats.totalOrders, yesterdayData.orders) >= 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {Math.abs(getPercentageChange(dailyStats.totalOrders, yesterdayData.orders)).toFixed(1)}%
                    </span>
                    <span className="text-sm text-muted-foreground ml-1">vs yesterday</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
                <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                  <DollarSign className="h-4 w-4 text-green-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">₹{dailyStats.totalRevenue.toLocaleString()}</div>
                {yesterdayData && (
                  <div className="flex items-center mt-2">
                    {getPercentageChange(dailyStats.totalRevenue, yesterdayData.revenue) >= 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        getPercentageChange(dailyStats.totalRevenue, yesterdayData.revenue) >= 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {Math.abs(getPercentageChange(dailyStats.totalRevenue, yesterdayData.revenue)).toFixed(1)}%
                    </span>
                    <span className="text-sm text-muted-foreground ml-1">vs yesterday</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Avg Order Value</CardTitle>
                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">₹{dailyStats.avgOrderValue.toFixed(0)}</div>
                <p className="text-sm text-muted-foreground mt-2">Per order average</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Peak Hour</CardTitle>
                <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                  <Clock className="h-4 w-4 text-orange-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{dailyStats.peakHour}</div>
                <p className="text-sm text-muted-foreground mt-2">Busiest time today</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <div className="p-1 bg-primary/10 rounded">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  Print Type Analysis
                </CardTitle>
                <CardDescription>
                  Distribution of print types for {new Date(selectedDate).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-gray-600 rounded-full"></div>
                      <span className="font-medium">Black & White</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold">{dailyStats.bwOrders}</span>
                      <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                        {dailyStats.totalOrders > 0
                          ? ((dailyStats.bwOrders / dailyStats.totalOrders) * 100).toFixed(1)
                          : 0}
                        %
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-primary rounded-full"></div>
                      <span className="font-medium">Color Print</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold">{dailyStats.colorOrders}</span>
                      <Badge variant="secondary" className="bg-primary/10 text-primary">
                        {dailyStats.totalOrders > 0
                          ? ((dailyStats.colorOrders / dailyStats.totalOrders) * 100).toFixed(1)
                          : 0}
                        %
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <div className="p-1 bg-green-100 dark:bg-green-900/20 rounded">
                    <DollarSign className="h-4 w-4 text-green-600" />
                  </div>
                  Payment Methods
                </CardTitle>
                <CardDescription>
                  Payment distribution for {new Date(selectedDate).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-green-600 rounded-full"></div>
                      <span className="font-medium">Online Payment</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold">{dailyStats.onlinePayments}</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {dailyStats.totalOrders > 0
                          ? ((dailyStats.onlinePayments / dailyStats.totalOrders) * 100).toFixed(1)
                          : 0}
                        %
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-orange-600 rounded-full"></div>
                      <span className="font-medium">Cash Payment</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold">{dailyStats.offlinePayments}</span>
                      <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                        {dailyStats.totalOrders > 0
                          ? ((dailyStats.offlinePayments / dailyStats.totalOrders) * 100).toFixed(1)
                          : 0}
                        %
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <div className="p-1 bg-blue-100 dark:bg-blue-900/20 rounded">
                  <BarChart3 className="h-4 w-4 text-blue-600" />
                </div>
                Weekly Performance Trend
              </CardTitle>
              <CardDescription>Orders and revenue comparison for the past 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {weeklyComparison.map((day, index) => {
                  const maxOrders = Math.max(...weeklyComparison.map((d) => d.orders))
                  const maxRevenue = Math.max(...weeklyComparison.map((d) => d.revenue))
                  const isToday = day.date === selectedDate

                  return (
                    <div
                      key={day.date}
                      className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                        isToday ? "bg-primary/10 border border-primary/20" : "bg-muted/30 hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <div className="text-center min-w-[60px]">
                          <div className={`text-sm font-bold ${isToday ? "text-primary" : "text-foreground"}`}>
                            {day.day}
                          </div>
                          <div className="text-xs text-muted-foreground">{day.fullDate}</div>
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Orders</span>
                            <span className="font-semibold">{day.orders}</span>
                          </div>
                          <div className="w-full bg-background rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-500 ${
                                isToday ? "bg-primary" : "bg-muted-foreground"
                              }`}
                              style={{
                                width: `${Math.max(5, (day.orders / (maxOrders || 1)) * 100)}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <div className={`font-bold ${isToday ? "text-primary" : "text-foreground"}`}>
                          ₹{day.revenue.toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground">Revenue</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <div className="p-1 bg-purple-100 dark:bg-purple-900/20 rounded">
                  <Users className="h-4 w-4 text-purple-600" />
                </div>
                Daily Business Insights
              </CardTitle>
              <CardDescription>
                Key observations and highlights for {new Date(selectedDate).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="p-2 bg-blue-600 rounded-lg">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-blue-900 dark:text-blue-100">Top Customer</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300 mt-1">{dailyStats.topCustomer}</div>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="p-2 bg-green-600 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-green-900 dark:text-green-100">Performance Summary</div>
                    <div className="text-sm text-green-700 dark:text-green-300 mt-1">
                      {dailyStats.totalOrders > 0
                        ? `Processed ${dailyStats.totalOrders} orders with ₹${dailyStats.avgOrderValue.toFixed(0)} average value`
                        : "No orders processed today - opportunity for growth!"}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
