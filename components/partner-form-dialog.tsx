"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { supabase } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"

interface Partner {
  partner_id?: string
  user_id?: string
  user?: {
    id?: string
    email: string
    full_name: string
    phone_number?: string
    avatar_url?: string
    date_of_birth?: string
    gender?: string
    national_id?: string
  }
}

interface PartnerFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  partner?: Partner | null
  onSuccess: () => void
}

export function PartnerFormDialog({ open, onOpenChange, partner, onSuccess }: PartnerFormDialogProps) {
  const [loading, setLoading] = useState(false)
  const [existingUsers, setExistingUsers] = useState([])
  const [formData, setFormData] = useState({
    user_id: "",
    email: "",
    full_name: "",
    phone_number: "",
    avatar_url: "",
    date_of_birth: "",
    gender: "",
    national_id: "",
    useExistingUser: false,
  })

  useEffect(() => {
    // Fetch existing users who are not already partners
    async function fetchUsers() {
      const { data } = await supabase.from("user_accounts").select("id, email, full_name").eq("role", "CUSTOMER")
      setExistingUsers(data || [])
    }
    fetchUsers()
  }, [])

  useEffect(() => {
    if (partner) {
      setFormData({
        user_id: partner.user_id || "",
        email: partner.user?.email || "",
        full_name: partner.user?.full_name || "",
        phone_number: partner.user?.phone_number || "",
        avatar_url: partner.user?.avatar_url || "",
        date_of_birth: partner.user?.date_of_birth || "",
        gender: partner.user?.gender || "",
        national_id: partner.user?.national_id || "",
        useExistingUser: true,
      })
    } else {
      setFormData({
        user_id: "",
        email: "",
        full_name: "",
        phone_number: "",
        avatar_url: "",
        date_of_birth: "",
        gender: "",
        national_id: "",
        useExistingUser: false,
      })
    }
  }, [partner])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let userId = formData.user_id

      if (partner?.partner_id) {
        // Update existing partner
        if (!formData.useExistingUser) {
          // Update user info
          const { error: userError } = await supabase
            .from("user_accounts")
            .update({
              email: formData.email,
              full_name: formData.full_name,
              phone_number: formData.phone_number,
              avatar_url: formData.avatar_url,
              date_of_birth: formData.date_of_birth ? new Date(formData.date_of_birth).toISOString() : null,
              gender: formData.gender,
              national_id: formData.national_id,
              updated_at: new Date().toISOString(),
            })
            .eq("id", partner.user_id)

          if (userError) throw userError
        }

        toast({
          title: "Success",
          description: "Partner updated successfully",
        })
      } else {
        // Create new partner
        if (!formData.useExistingUser) {
          // Create new user
          const { data: userData, error: userError } = await supabase
            .from("user_accounts")
            .insert({
              email: formData.email,
              full_name: formData.full_name,
              phone_number: formData.phone_number,
              role: "PARTNER",
              avatar_url: formData.avatar_url,
              date_of_birth: formData.date_of_birth ? new Date(formData.date_of_birth).toISOString() : null,
              gender: formData.gender,
              national_id: formData.national_id,
            })
            .select()
            .single()

          if (userError) throw userError
          userId = userData.id
        } else {
          // Update existing user role to PARTNER
          const { error: roleError } = await supabase
            .from("user_accounts")
            .update({ role: "PARTNER" })
            .eq("id", formData.user_id)

          if (roleError) throw roleError
          userId = formData.user_id
        }

        // Create partner record
        const { error: partnerError } = await supabase.from("partners").insert({
          user_id: userId,
        })

        if (partnerError) throw partnerError

        toast({
          title: "Success",
          description: "Partner created successfully",
        })
      }

      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{partner ? "Edit Partner" : "Add New Partner"}</DialogTitle>
          <DialogDescription>
            {partner ? "Update partner information below." : "Fill in the details to create a new partner."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {!partner && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">User Type</Label>
                <Select
                  value={formData.useExistingUser ? "existing" : "new"}
                  onValueChange={(value) => setFormData({ ...formData, useExistingUser: value === "existing" })}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">Create New User</SelectItem>
                    <SelectItem value="existing">Use Existing User</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {formData.useExistingUser && !partner ? (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="user_id" className="text-right">
                  Select User
                </Label>
                <Select
                  value={formData.user_id}
                  onValueChange={(value) => setFormData({ ...formData, user_id: value })}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {existingUsers.map((user: any) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.full_name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="full_name" className="text-right">
                    Full Name
                  </Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="phone_number" className="text-right">
                    Phone
                  </Label>
                  <Input
                    id="phone_number"
                    value={formData.phone_number}
                    onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="national_id" className="text-right">
                    National ID
                  </Label>
                  <Input
                    id="national_id"
                    value={formData.national_id}
                    onChange={(e) => setFormData({ ...formData, national_id: e.target.value })}
                    className="col-span-3"
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : partner ? "Update Partner" : "Create Partner"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
