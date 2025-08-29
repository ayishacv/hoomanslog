import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { SimpleSidebar } from "@/components/simple-sidebar"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Hoomanslog",
  description: "Team updates made simple",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // If user is not authenticated, show only the main content without sidebar
  if (!user) {
    return (
      <html lang="en">
        <body className={inter.className}>
          <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            {children}
          </main>
        </body>
      </html>
    )
  }

  // If user is authenticated, show the full layout with sidebar
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin'

  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex h-screen">
          <SimpleSidebar isAdmin={isAdmin} />
          <main className="flex-1 overflow-y-auto bg-background">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
