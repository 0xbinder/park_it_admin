"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { ParkingSlotsTable } from "@/components/parking-slots-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search } from "lucide-react"

export default function ParkingSlotsPage() {
  const [parkingSlots, setParkingSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    async function fetchParkingSlots() {
      try {
        const { data, error } = await supabase
          .from("parking_slots")
          .select(`
            *,
            partner:partners(
              user:user_accounts(full_name)
            )
          `)
          .order("title", { ascending: true })

        if (error) throw error
        setParkingSlots(data || [])
      } catch (error) {
        console.error("Error fetching parking slots:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchParkingSlots()
  }, [])

  const filteredSlots = parkingSlots.filter(
    (slot) =>
      slot.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      slot.location_name?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading parking slots...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Parking Slots</h1>
          <p className="text-muted-foreground">Manage all parking locations</p>
        </div>
        {/* <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Parking Slot
        </Button> */}
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search parking slots..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <ParkingSlotsTable parkingSlots={filteredSlots} />
    </div>
  )
}
