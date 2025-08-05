"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { StatsCards } from "@/components/stats-cards"
import { TransactionsChart } from "@/components/transactions-chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalParkingSlots: 0,
    totalReservations: 0,
    totalRevenue: 0,
  })

  const [transactionData, setTransactionData] = useState([])
  const [revenueData, setRevenueData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        // Fetch stats
        const [usersResult, slotsResult, reservationsResult, paymentsResult] = await Promise.all([
          supabase.from("user_accounts").select("id", { count: "exact" }),
          supabase.from("parking_slots").select("id", { count: "exact" }),
          supabase.from("reserved_slots").select("id", { count: "exact" }),
          supabase.from("payments").select("amount, status, payment_method, created_at").eq("status", "SUCCESS"),
        ])

        const totalRevenue = paymentsResult.data?.reduce((sum, payment) => sum + payment.amount, 0) || 0

        setStats({
          totalUsers: usersResult.count || 0,
          totalParkingSlots: slotsResult.count || 0,
          totalReservations: reservationsResult.count || 0,
          totalRevenue,
        })

        // Fetch transaction data for the chart
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

        const { data: paymentsData } = await supabase
          .from("payments")
          .select("amount, status, payment_method, created_at")
          .gte("created_at", thirtyDaysAgo.toISOString())
          .order("created_at", { ascending: true })

        // Process data for chart
        const chartData = []
        const dateMap = new Map()

        // Initialize last 30 days
        for (let i = 29; i >= 0; i--) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          const dateStr = date.toISOString().split("T")[0]
          dateMap.set(dateStr, {
            date: dateStr,
            revenue: 0,
            transactions: 0,
            successful: 0,
            failed: 0,
          })
        }

        // Aggregate payment data by date
        paymentsData?.forEach((payment) => {
          const dateStr = payment.created_at.split("T")[0]
          const existing = dateMap.get(dateStr)
          if (existing) {
            existing.transactions += 1
            if (payment.status === "SUCCESS") {
              existing.revenue += payment.amount
              existing.successful += 1
            } else if (payment.status === "FAILED" || payment.status === "CANCELLED") {
              existing.failed += 1
            }
          }
        })

        setTransactionData(Array.from(dateMap.values()))

        // Process revenue data by payment method
        const revenueMap = new Map()

        // Initialize last 30 days for revenue data
        for (let i = 29; i >= 0; i--) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          const dateStr = date.toISOString().split("T")[0]
          revenueMap.set(dateStr, {
            date: dateStr,
            totalRevenue: 0,
            mpesaRevenue: 0,
            cardRevenue: 0,
            transactions: 0,
          })
        }

        // Aggregate revenue data by payment method
        paymentsData?.forEach((payment) => {
          const dateStr = payment.created_at.split("T")[0]
          const existing = revenueMap.get(dateStr)
          if (existing && payment.status === "SUCCESS") {
            existing.totalRevenue += payment.amount
            existing.transactions += 1

            if (payment.payment_method === "MPESA") {
              existing.mpesaRevenue += payment.amount
            } else if (payment.payment_method === "CREDIT_CARD") {
              existing.cardRevenue += payment.amount
            }
          }
        })

        setRevenueData(Array.from(revenueMap.values()))
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to Park It Admin Dashboard</p>
      </div>

      <StatsCards stats={stats} />

      <div className="grid gap-6">
        <div className="grid gap-6 ">
          <TransactionsChart data={transactionData} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 md:grid-cols-3">
              <a href="/users" className="p-3 border rounded-lg hover:bg-muted transition-colors">
                <div className="font-medium">Manage Users</div>
                <div className="text-sm text-muted-foreground">View and manage all users</div>
              </a>
              <a href="/parking-slots" className="p-3 border rounded-lg hover:bg-muted transition-colors">
                <div className="font-medium">Parking Slots</div>
                <div className="text-sm text-muted-foreground">Manage parking locations</div>
              </a>
              <a href="/payments" className="p-3 border rounded-lg hover:bg-muted transition-colors">
                <div className="font-medium">View Payments</div>
                <div className="text-sm text-muted-foreground">Monitor payment transactions</div>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
