"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Edit, Trash2, MapPin, Eye } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { PartnerFormDialog } from "./partner-form-dialog"
import { DeleteConfirmationDialog } from "./delete-confirmation-dialog"
import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"

interface Partner {
  partner_id: string
  user: {
    id: string
    email: string
    full_name: string
    phone_number?: string
    avatar_url?: string
    created_at: string
  }
  _count?: {
    ParkingSlot: number
  }
}

interface PartnersTableProps {
  partners: Partner[]
}

export function PartnersTable({ partners }: PartnersTableProps) {
  const [editPartner, setEditPartner] = useState(null)
  const [deletePartner, setDeletePartner] = useState(null)
  const [partnerFormOpen, setPartnerFormOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const handleDeletePartner = async () => {
    try {
      const { error } = await supabase.from("partners").delete().eq("partner_id", deletePartner.partner_id)

      if (error) throw error

      toast({
        title: "Success",
        description: "Partner deleted successfully",
      })

      window.location.reload()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete partner",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Partner</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Parking Slots</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {partners.map((partner) => (
            <TableRow key={partner.partner_id}>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={partner.user.avatar_url || "/placeholder.svg"} />
                    <AvatarFallback>
                      {partner.user.full_name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("") || "P"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{partner.user.full_name || "No name"}</div>
                    <Badge variant="secondary" className="text-xs">
                      Partner
                    </Badge>
                  </div>
                </div>
              </TableCell>
              <TableCell>{partner.user.email}</TableCell>
              <TableCell>{partner.user.phone_number || "N/A"}</TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{partner._count?.ParkingSlot || 0} slots</span>
                </div>
              </TableCell>
              <TableCell>{new Date(partner.user.created_at).toLocaleDateString()}</TableCell>
              {/* <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => {
                        setEditPartner(partner)
                        setPartnerFormOpen(true)
                      }}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                  
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() => {
                        setDeletePartner(partner)
                        setDeleteDialogOpen(true)
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell> */}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <PartnerFormDialog
        open={partnerFormOpen}
        onOpenChange={setPartnerFormOpen}
        partner={editPartner}
        onSuccess={() => window.location.reload()}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Partner"
        description={`Are you sure you want to delete ${deletePartner?.user?.full_name || "this partner"}? This action cannot be undone.`}
        onConfirm={handleDeletePartner}
      />
    </div>
  )
}
