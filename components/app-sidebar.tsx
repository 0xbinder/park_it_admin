"use client"

import type React from "react"

import { Calendar, Car, CreditCard, Home, MapPin, Settings, Users, UserCheck, Building2 } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

const navigation = [
  {
    title: "Overview",
    items: [
      {
        title: "Dashboard",
        url: "/",
        icon: Home,
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        title: "Users",
        url: "/users",
        icon: Users,
      },
      {
        title: "Partners",
        url: "/partners",
        icon: Building2,
      },
      {
        title: "Customers",
        url: "/customers",
        icon: UserCheck,
      },
      {
        title: "Parking Slots",
        url: "/parking-slots",
        icon: MapPin,
      },
      {
        title: "Reservations",
        url: "/reservations",
        icon: Calendar,
      },
      {
        title: "Payments",
        url: "/payments",
        icon: CreditCard,
      },
    ],
  },
//   {
//     title: "System",
//     items: [
//       {
//         title: "Settings",
//         url: "/settings",
//         icon: Settings,
//       },
//     ],
//   },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <Car className="h-6 w-6" />
          <span className="font-semibold text-lg">Park It Admin</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {navigation.map((section) => (
          <SidebarGroup key={section.title}>
            <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <a href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
