import type React from "react"
import { createServerClient } from "@/lib/supabase/server"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"

interface LayoutWrapperProps {
  children: React.ReactNode
}

export async function LayoutWrapper({ children }: LayoutWrapperProps) {
  const supabase = createServerClient()

  // Check if user is authenticated and get their role
  let isAdmin = false
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

      isAdmin = profile?.role === "admin"
    }
  } catch (error) {
    // User not authenticated or error fetching profile
    console.log("User not authenticated or error fetching profile")
  }

  return (
    <SidebarProvider>
      <AppSidebar isAdmin={isAdmin} />
      <main className="flex-1">{children}</main>
    </SidebarProvider>
  )
}
