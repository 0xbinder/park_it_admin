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
import { CreditCard, User, MapPin, Calendar, Smartphone, CheckCircle, Clock, XCircle, RefreshCw } from "lucide-react"

interface PaymentDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  payment: any
}

export function PaymentDetailsDialog({ open, onOpenChange, payment }: PaymentDetailsDialogProps) {
  if (!payment) return null

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "bg-green-100 text-green-800"
      case "PENDING":
        return "bg-yellow-100 text-yellow-800"
      case "FAILED":
      case "CANCELLED":
        return "bg-red-100 text-red-800"
      case "REFUNDED":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return <CheckCircle className="h-4 w-4" />
      case "PENDING":
        return <Clock className="h-4 w-4" />
      case "FAILED":
      case "CANCELLED":
        return <XCircle className="h-4 w-4" />
      case "REFUNDED":
        return <RefreshCw className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "MPESA":
        return <Smartphone className="h-4 w-4" />
      case "CREDIT_CARD":
        return <CreditCard className="h-4 w-4" />
      default:
        return <CreditCard className="h-4 w-4" />
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Payment Details</DialogTitle>
          <DialogDescription>Complete information about this payment transaction</DialogDescription>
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
                <AvatarImage src={payment.customer?.user?.avatar_url || "/placeholder.svg"} />
                <AvatarFallback>
                  {payment.customer?.user?.full_name
                    ?.split(" ")
                    .map((n: string) => n[0])
                    .join("") || "C"}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{payment.customer?.user?.full_name}</div>
                <div className="text-sm text-muted-foreground">{payment.customer?.user?.email}</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Payment Information */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Payment Information
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount:</span>
                <span className="font-medium text-lg">
                  {payment.currency} {payment.amount?.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Payment Method:</span>
                <Badge className="bg-blue-100 text-blue-800">
                  <div className="flex items-center space-x-1">
                    {getPaymentMethodIcon(payment.payment_method)}
                    <span>{payment.payment_method?.replace("_", " ")}</span>
                  </div>
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Status:</span>
                <Badge className={getStatusColor(payment.status)}>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(payment.status)}
                    <span>{payment.status}</span>
                  </div>
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Transaction Ref:</span>
                <code className="text-xs bg-muted px-2 py-1 rounded">{payment.transaction_ref}</code>
              </div>
              {payment.paystack_ref && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Paystack Ref:</span>
                  <code className="text-xs bg-muted px-2 py-1 rounded">{payment.paystack_ref}</code>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Parking Slot Information */}
          {payment.reserved_slot && (
            <>
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Parking Slot Details
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Title:</span>
                    <span className="font-medium">{payment.reserved_slot?.parking_slot?.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Location:</span>
                    <span>{payment.reserved_slot?.parking_slot?.location_name}</span>
                  </div>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Dates */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Transaction Dates
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created:</span>
                <span>{new Date(payment.created_at).toLocaleString()}</span>
              </div>
              {payment.paid_at && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Paid:</span>
                  <span>{new Date(payment.paid_at).toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>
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
