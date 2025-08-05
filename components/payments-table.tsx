"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  MoreHorizontal,
  Edit,
  Trash2,
  CreditCard,
  Smartphone,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { PaymentDetailsDialog } from "./payments-details-dialog"
import { useState } from "react"

interface Payment {
  id: string
  amount: number
  currency: string
  payment_method: "CREDIT_CARD" | "MPESA"
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED" | "CANCELLED"
  transaction_ref: string
  created_at: string
  paid_at?: string
  customer: {
    user: {
      full_name: string
      email: string
      avatar_url?: string
    }
  }
  partner?: {
    user: {
      full_name: string
    }
  }
  reserved_slot?: {
    parking_slot: {
      title: string
      location_name: string
    }
  }
}

interface PaymentsTableProps {
  payments: Payment[]
}

export function PaymentsTable({ payments }: PaymentsTableProps) {
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)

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

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case "MPESA":
        return "bg-green-100 text-green-800"
      case "CREDIT_CARD":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Parking Slot</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Payment Method</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Transaction Ref</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={payment.customer.user.avatar_url || "/placeholder.svg"} />
                    <AvatarFallback>
                      {payment.customer.user.full_name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("") || "C"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{payment.customer.user.full_name}</div>
                    <div className="text-sm text-muted-foreground">{payment.customer.user.email}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                {payment.reserved_slot ? (
                  <div>
                    <div className="font-medium">{payment.reserved_slot.parking_slot.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {payment.reserved_slot.parking_slot.location_name}
                    </div>
                  </div>
                ) : (
                  <span className="text-muted-foreground">N/A</span>
                )}
              </TableCell>
              <TableCell>
                <div className="font-medium">
                  {payment.currency} {payment.amount.toLocaleString()}
                </div>
              </TableCell>
              <TableCell>
                <Badge className={getPaymentMethodColor(payment.payment_method)}>
                  <div className="flex items-center space-x-1">
                    {getPaymentMethodIcon(payment.payment_method)}
                    <span>{payment.payment_method.replace("_", " ")}</span>
                  </div>
                </Badge>
              </TableCell>
              <TableCell>
                <Badge className={getStatusColor(payment.status)}>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(payment.status)}
                    <span>{payment.status}</span>
                  </div>
                </Badge>
              </TableCell>
              <TableCell>
                <code className="text-xs bg-muted px-2 py-1 rounded">{payment.transaction_ref.slice(0, 12)}...</code>
              </TableCell>
              <TableCell>
                <div>
                  <div className="text-sm">{new Date(payment.created_at).toLocaleDateString()}</div>
                  {payment.paid_at && (
                    <div className="text-xs text-muted-foreground">
                      Paid: {new Date(payment.paid_at).toLocaleDateString()}
                    </div>
                  )}
                </div>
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
                        setSelectedPayment(payment)
                        setDetailsDialogOpen(true)
                      }}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                    {/* {payment.status === "SUCCESS" && (
                      <DropdownMenuItem>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refund
                      </DropdownMenuItem>
                    )} */}
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <PaymentDetailsDialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen} payment={selectedPayment} />
    </div>
  )
}
