"use client"

import { Users, FolderOpen, Home, BarChart3, Settings, User } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

interface SimpleSidebarProps {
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

export function SimpleSidebar({ isAdmin }: SimpleSidebarProps) {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border h-full">
      <div className="p-6">
        <h1 className="text-xl font-bold text-sidebar-foreground mb-8">
          Hoomanslog
        </h1>
        
        <nav className="space-y-2">
          {items.map((item) => (
            <Link
              key={item.title}
              href={item.url}
              className={cn(
                "flex items-center space-x-3 px-3 py-2 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors",
                pathname === item.url && "bg-sidebar-primary text-sidebar-primary-foreground"
              )}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.title}</span>
            </Link>
          ))}
          
          {isAdmin && (
            <Link
              href="/admin"
              className={cn(
                "flex items-center space-x-3 px-3 py-2 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors",
                pathname.startsWith("/admin") && "bg-sidebar-primary text-sidebar-primary-foreground"
              )}
            >
              <Settings className="w-4 h-4" />
              <span>Admin</span>
            </Link>
          )}
        </nav>
      </div>
    </div>
  )
}
