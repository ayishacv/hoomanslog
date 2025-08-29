"use client"

import { Users, FolderOpen, Home, BarChart3, Settings, User } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

interface AppSidebarProps {
  isAdmin?: boolean
}

const items = [
  {
    title: "Today",
    url: "/today",
    icon: Home,
  },
  {
    title: "People",
    url: "/people",
    icon: Users,
  },
  {
    title: "Projects",
    url: "/projects",
    icon: FolderOpen,
  },
  {
    title: "Summary",
    url: "/summary",
    icon: BarChart3,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: User,
  },
]

export function AppSidebar({ isAdmin }: AppSidebarProps) {
  const pathname = usePathname()

  return (
    <Sidebar className="bg-sidebar border-sidebar-border">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground font-bold text-lg px-4 py-6">
            Hoomanslog
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      pathname === item.url && "bg-sidebar-primary text-sidebar-primary-foreground",
                    )}
                  >
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              {isAdmin && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      pathname.startsWith("/admin") && "bg-sidebar-primary text-sidebar-primary-foreground",
                    )}
                  >
                    <Link href="/admin">
                      <Settings className="w-4 h-4" />
                      <span>Admin</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
