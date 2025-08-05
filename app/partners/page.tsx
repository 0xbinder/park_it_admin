"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { PartnersTable } from "@/components/partners-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PartnerFormDialog } from "@/components/partner-form-dialog"

export default function PartnersPage() {
  const [partners, setPartners] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [stats, setStats] = useState({
    totalPartners: 0,
    totalParkingSlots: 0,
    activePartners: 0,
  })
  const [partnerFormOpen, setPartnerFormOpen] = useState(false)

  const fetchPartners = async () => {
    try {
      const { data, error } = await supabase
        .from("partners")
        .select(`
          *,
          user:user_accounts(*),
          _count:parking_slots(count)
        `)
        .order("user(created_at)", { ascending: false })

      if (error) throw error

      const partnersData = data || []
      setPartners(partnersData)

      // Calculate stats
      const totalParkingSlots = await supabase.from("parking_slots").select("id", { count: "exact" })

      setStats({
        totalPartners: partnersData.length,
        totalParkingSlots: totalParkingSlots.count || 0,
        activePartners: partnersData.filter((p) => p._count?.ParkingSlot > 0).length,
      })
    } catch (error) {
      console.error("Error fetching partners:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPartners()
  }, [])

  const filteredPartners = partners.filter(
    (partner) =>
      partner.user?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partner.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading partners...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Partners</h1>
          <p className="text-muted-foreground">Manage all parking space partners</p>
        </div>
        {/* <Button onClick={() => setPartnerFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Partner
        </Button> */}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Partners</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPartners}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Partners</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activePartners}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Parking Slots</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalParkingSlots}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search partners..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <PartnersTable partners={filteredPartners} />

      <PartnerFormDialog
        open={partnerFormOpen}
        onOpenChange={setPartnerFormOpen}
        partner={null}
        onSuccess={() => {
          fetchPartners()
          setPartnerFormOpen(false)
        }}
      />
    </div>
  )
}
