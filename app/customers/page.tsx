"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Input } from "@/components/ui/input"
import { Plus, Search, Users, Calendar, CreditCard } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    totalReservations: 0,
    totalSpent: 0,
  })

  useEffect(() => {
    async function fetchCustomers() {
      try {
        const { data, error } = await supabase
          .from("customers")
          .select(`
            *,
            user:user_accounts(*),
            _count:reserved_slots(count),
            payments:payments(amount, status)
          `)
          .order("user(created_at)", { ascending: false })

        if (error) throw error

        const customersData = data || []
        setCustomers(customersData)

        // Calculate stats
        const totalReservations = await supabase.from("reserved_slots").select("id", { count: "exact" })

        const totalSpent = customersData.reduce((sum, customer) => {
          return (
            sum +
            (customer.payments
              ?.filter((p) => p.status === "SUCCESS")
              .reduce((pSum, payment) => pSum + payment.amount, 0) || 0)
          )
        }, 0)

        setStats({
          totalCustomers: customersData.length,
          activeCustomers: customersData.filter((c) => c._count?.ReservedSlot > 0).length,
          totalReservations: totalReservations.count || 0,
          totalSpent,
        })
      } catch (error) {
        console.error("Error fetching customers:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [])

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.user?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading customers...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Customers</h1>
          <p className="text-muted-foreground">Manage all customers</p>
        </div>
        {/* <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Customer
        </Button> */}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeCustomers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reservations</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalReservations}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {stats.totalSpent.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Reservations</TableHead>
              <TableHead>Total Spent</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCustomers.map((customer) => {
              const totalSpent =
                customer.payments
                  ?.filter((p) => p.status === "SUCCESS")
                  .reduce((sum, payment) => sum + payment.amount, 0) || 0

              return (
                <TableRow key={customer.customer_id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={customer.user?.avatar_url || "/placeholder.svg"} />
                        <AvatarFallback>
                          {customer.user?.full_name
                            ?.split(" ")
                            .map((n) => n[0])
                            .join("") || "C"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{customer.user?.full_name || "No name"}</div>
                        <Badge variant="outline" className="text-xs">
                          Customer
                        </Badge>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{customer.user?.email}</TableCell>
                  <TableCell>{customer.user?.phone_number || "N/A"}</TableCell>
                  <TableCell>{customer._count?.ReservedSlot || 0}</TableCell>
                  <TableCell>KES {totalSpent.toLocaleString()}</TableCell>
                  <TableCell>{new Date(customer.user?.created_at).toLocaleDateString()}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
