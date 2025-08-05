"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { MapPin, User, Calendar, CreditCard, CheckCircle, Clock, XCircle } from "lucide-react"

interface ReservationDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  reservation: any
}

export function ReservationDetailsDialog({ open, onOpenChange, reservation }: ReservationDetailsDialogProps) {
  if (!reservation) return null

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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Reservation Details</DialogTitle>
          <DialogDescription>Complete information about this parking reservation</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customer Information */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <User className="h-4 w-4" />
              Customer Information
            </h3>
            <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
              <Avatar className="h-10 w-10">
                <AvatarImage src={reservation.customer?.user?.avatar_url || "/placeholder.svg"} />
                <AvatarFallback>
                  {reservation.customer?.user?.full_name
                    ?.split(" ")
                    .map((n: string) => n[0])
                    .join("") || "C"}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{reservation.customer?.user?.full_name}</div>
                <div className="text-sm text-muted-foreground">{reservation.customer?.user?.email}</div>
                {reservation.customer?.user?.phone_number && (
                  <div className="text-sm text-muted-foreground">{reservation.customer?.user?.phone_number}</div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Parking Slot Information */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Parking Slot Details
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Title:</span>
                <span className="font-medium">{reservation.parking_slot?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Location:</span>
                <span>{reservation.parking_slot?.location_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price:</span>
                <span className="font-medium">KES {reservation.parking_slot?.price?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Partner:</span>
                <span>{reservation.parking_slot?.partner?.user?.full_name}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Reservation Status */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Reservation Status
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Current Status:</span>
              <Badge className={getStatusColor(reservation.status)}>
                <div className="flex items-center space-x-1">
                  {getStatusIcon(reservation.status)}
                  <span>{reservation.status}</span>
                </div>
              </Badge>
            </div>
          </div>

          {/* Payment Information */}
          {reservation.Payment && reservation.Payment.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Payment Information
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="font-medium">KES {reservation.Payment[0]?.amount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Status:</span>
                    <Badge className={getStatusColor(reservation.Payment[0]?.status)}>
                      {reservation.Payment[0]?.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
