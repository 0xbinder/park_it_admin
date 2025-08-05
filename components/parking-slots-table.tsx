"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Edit, Trash2, MapPin } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface ParkingSlot {
  id: string
  title: string
  location_name: string
  price: number
  number_of_slots: number
  payment_method: "CREDIT_CARD" | "MPESA"
  partner: {
    user: {
      full_name: string
    }
  }
}

interface ParkingSlotsTableProps {
  parkingSlots: ParkingSlot[]
}

export function ParkingSlotsTable({ parkingSlots }: ParkingSlotsTableProps) {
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
            <TableHead>Title</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Partner</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Slots</TableHead>
            <TableHead>Payment Method</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {parkingSlots.map((slot) => (
            <TableRow key={slot.id}>
              <TableCell className="font-medium">{slot.title}</TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{slot.location_name}</span>
                </div>
              </TableCell>
              <TableCell>{slot.partner.user.full_name}</TableCell>
              <TableCell>KES {slot.price.toLocaleString()}</TableCell>
              <TableCell>{slot.number_of_slots}</TableCell>
              <TableCell>
                <Badge className={getPaymentMethodColor(slot.payment_method)}>
                  {slot.payment_method.replace("_", " ")}
                </Badge>
              </TableCell>
              {/* <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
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
    </div>
  )
}
