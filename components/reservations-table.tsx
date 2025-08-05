"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Edit, MapPin, User, CheckCircle, XCircle, Clock, Eye } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ReservationDetailsDialog } from "./reservation-details-dialog"
import { useState } from "react"

interface Reservation {
  id: string
  status: "PENDING" | "CONFIRMED" | "CANCELLED"
  customer: {
    user: {
      full_name: string
      email: string
      avatar_url?: string
    }
  }
  parking_slot: {
    title: string
    location_name: string
    price: number
    partner: {
      user: {
        full_name: string
      }
    }
  }
  Payment?: Array<{
    status: string
    amount: number
  }>
}

interface ReservationsTableProps {
  reservations: Reservation[]
}

export function ReservationsTable({ reservations }: ReservationsTableProps) {
  const [selectedReservation, setSelectedReservation] = useState(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-100 text-green-800"
      case "PENDING":
        return "bg-yellow-100 text-yellow-800"
      case "CANCELLED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return <CheckCircle className="h-4 w-4" />
      case "PENDING":
        return <Clock className="h-4 w-4" />
      case "CANCELLED":
        return <XCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Parking Slot</TableHead>
            <TableHead>Partner</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Payment Status</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reservations.map((reservation) => (
            <TableRow key={reservation.id}>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={reservation.customer.user.avatar_url || "/placeholder.svg"} />
                    <AvatarFallback>
                      {reservation.customer.user.full_name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("") || "C"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{reservation.customer.user.full_name}</div>
                    <div className="text-sm text-muted-foreground">{reservation.customer.user.email}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <div className="font-medium">{reservation.parking_slot.title}</div>
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>{reservation.parking_slot.location_name}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{reservation.parking_slot.partner.user.full_name}</span>
                </div>
              </TableCell>
              <TableCell>KES {reservation.parking_slot.price.toLocaleString()}</TableCell>
              <TableCell>
                <Badge className={getStatusColor(reservation.status)}>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(reservation.status)}
                    <span>{reservation.status}</span>
                  </div>
                </Badge>
              </TableCell>
              <TableCell>
                {reservation.Payment && reservation.Payment.length > 0 ? (
                  <Badge className={getStatusColor(reservation.Payment[0].status)}>
                    {reservation.Payment[0].status}
                  </Badge>
                ) : (
                  <Badge variant="outline">No Payment</Badge>
                )}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => {
                        setSelectedReservation(reservation)
                        setDetailsDialogOpen(true)
                      }}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                    {/* <DropdownMenuItem>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirm
                    </DropdownMenuItem> */}
                   
                    <DropdownMenuItem className="text-red-600">
                      <XCircle className="h-4 w-4 mr-2" />
                      Cancel
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ReservationDetailsDialog
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
        reservation={selectedReservation}
      />
    </div>
  )
}
