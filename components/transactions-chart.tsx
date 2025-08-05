"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Bar, BarChart } from "recharts"
import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react'

interface TransactionData {
  date: string
  revenue: number
  transactions: number
  successful: number
  failed: number
}

interface TransactionsChartProps {
  data: TransactionData[]
}

export function TransactionsChart({ data }: TransactionsChartProps) {
  const [chartType, setChartType] = useState<"revenue" | "transactions">("revenue")
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d")

  // Calculate totals and trends
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0)
  const totalTransactions = data.reduce((sum, item) => sum + item.transactions, 0)
  const successRate = data.length > 0 
    ? (data.reduce((sum, item) => sum + item.successful, 0) / totalTransactions * 100).toFixed(1)
    : "0"

  // Calculate trend (comparing first half vs second half of data)
  const midPoint = Math.floor(data.length / 2)
  const firstHalf = data.slice(0, midPoint)
  const secondHalf = data.slice(midPoint)
  
  const firstHalfRevenue = firstHalf.reduce((sum, item) => sum + item.revenue, 0)
  const secondHalfRevenue = secondHalf.reduce((sum, item) => sum + item.revenue, 0)
  const revenueTrend = firstHalfRevenue > 0 
    ? ((secondHalfRevenue - firstHalfRevenue) / firstHalfRevenue * 100).toFixed(1)
    : "0"

  const chartConfig = {
    revenue: {
      label: "Revenue",
      color: "hsl(var(--chart-1))",
    },
    transactions: {
      label: "Transactions",
      color: "hsl(var(--chart-2))",
    },
    successful: {
      label: "Successful",
      color: "hsl(var(--chart-3))",
    },
    failed: {
      label: "Failed",
      color: "hsl(var(--chart-4))",
    },
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle>Transaction Analytics</CardTitle>
          <CardDescription>
            {chartType === "revenue" ? "Revenue trends over time" : "Transaction volume and success rates"}
          </CardDescription>
        </div>
        <div className="flex items-center space-x-2">
          {/* <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 days</SelectItem>
              <SelectItem value="30d">30 days</SelectItem>
              <SelectItem value="90d">90 days</SelectItem>
            </SelectContent>
          </Select> */}
          <Select value={chartType} onValueChange={(value: any) => setChartType(value)}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="revenue">Revenue</SelectItem>
              <SelectItem value="transactions">Transactions</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="w-full">
        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold">KES {totalRevenue.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
              {parseFloat(revenueTrend) >= 0 ? (
                <TrendingUp className="h-3 w-3 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500" />
              )}
              {Math.abs(parseFloat(revenueTrend))}% vs prev period
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{totalTransactions.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Total Transactions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{successRate}%</div>
            <div className="text-sm text-muted-foreground">Success Rate</div>
          </div>
        </div>

        {/* Chart */}
        <div className="w-full">
          <ChartContainer config={chartConfig} className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "revenue" ? (
                <AreaChart 
                  data={data} 
                  margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
                  width={undefined}
                  height={undefined}
                >
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs"
                    tickFormatter={(value) => {
                      const date = new Date(value)
                      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    }}
                  />
                  <YAxis 
                    className="text-xs"
                    tickFormatter={(value) => `KES ${(value / 1000).toFixed(0)}k`}
                  />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                    labelFormatter={(value) => {
                      const date = new Date(value)
                      return date.toLocaleDateString('en-US', { 
                        weekday: 'short', 
                        month: 'short', 
                        day: 'numeric' 
                      })
                    }}
                    formatter={(value: any, name) => [
                      `KES ${value.toLocaleString()}`,
                      name === 'revenue' ? 'Revenue' : name
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="var(--color-revenue)"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    strokeWidth={2}
                  />
                </AreaChart>
              ) : (
                <BarChart 
                  data={data} 
                  margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
                  width={undefined}
                  height={undefined}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs"
                    tickFormatter={(value) => {
                      const date = new Date(value)
                      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    }}
                  />
                  <YAxis className="text-xs" />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                    labelFormatter={(value) => {
                      const date = new Date(value)
                      return date.toLocaleDateString('en-US', { 
                        weekday: 'short', 
                        month: 'short', 
                        day: 'numeric' 
                      })
                    }}
                  />
                  <Bar dataKey="successful" stackId="a" fill="var(--color-successful)" name="Successful" />
                  <Bar dataKey="failed" stackId="a" fill="var(--color-failed)" name="Failed" />
                </BarChart>
              )}
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* Legend for transaction chart */}
        {chartType === "transactions" && (
          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-3))]"></div>
              <span className="text-sm text-muted-foreground">Successful</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-4))]"></div>
              <span className="text-sm text-muted-foreground">Failed</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}