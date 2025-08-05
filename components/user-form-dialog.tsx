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

interface User {
  id?: string
  email: string
  full_name: string
  phone_number?: string
  role: "ADMIN" | "PARTNER" | "CUSTOMER"
  avatar_url?: string
  date_of_birth?: string
  gender?: string
  national_id?: string
}

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user?: User | null
  onSuccess: () => void
}

export function UserFormDialog({ open, onOpenChange, user, onSuccess }: UserFormDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<User>({
    email: "",
    full_name: "",
    phone_number: "",
    role: "CUSTOMER",
    avatar_url: "",
    date_of_birth: "",
    gender: "",
    national_id: "",
  })

  useEffect(() => {
    if (user) {
      setFormData({
        id: user.id,
        email: user.email || "",
        full_name: user.full_name || "",
        phone_number: user.phone_number || "",
        role: user.role,
        avatar_url: user.avatar_url || "",
        date_of_birth: user.date_of_birth || "",
        gender: user.gender || "",
        national_id: user.national_id || "",
      })
    } else {
      setFormData({
        email: "",
        full_name: "",
        phone_number: "",
        role: "CUSTOMER",
        avatar_url: "",
        date_of_birth: "",
        gender: "",
        national_id: "",
      })
    }
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (user?.id) {
        // Update existing user
        const { error } = await supabase
          .from("user_accounts")
          .update({
            email: formData.email,
            full_name: formData.full_name,
            phone_number: formData.phone_number,
            role: formData.role,
            avatar_url: formData.avatar_url,
            date_of_birth: formData.date_of_birth ? new Date(formData.date_of_birth).toISOString() : null,
            gender: formData.gender,
            national_id: formData.national_id,
            updated_at: new Date().toISOString(),
          })
          .eq("id", user.id)

        if (error) throw error

        toast({
          title: "Success",
          description: "User updated successfully",
        })
      } else {
        // Create new user
        const { error } = await supabase.from("user_accounts").insert({
          email: formData.email,
          full_name: formData.full_name,
          phone_number: formData.phone_number,
          role: formData.role,
          avatar_url: formData.avatar_url,
          date_of_birth: formData.date_of_birth ? new Date(formData.date_of_birth).toISOString() : null,
          gender: formData.gender,
          national_id: formData.national_id,
        })

        if (error) throw error

        toast({
          title: "Success",
          description: "User created successfully",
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
          <DialogTitle>{user ? "Edit User" : "Add New User"}</DialogTitle>
          <DialogDescription>
            {user ? "Update user information below." : "Fill in the details to create a new user."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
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
              <Label htmlFor="role" className="text-right">
                Role
              </Label>
              <Select value={formData.role} onValueChange={(value: any) => setFormData({ ...formData, role: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CUSTOMER">Customer</SelectItem>
                  <SelectItem value="PARTNER">Partner</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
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
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="gender" className="text-right">
                Gender
              </Label>
              <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">male</SelectItem>
                  <SelectItem value="Female">female</SelectItem>
                  <SelectItem value="Other">other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : user ? "Update User" : "Create User"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
