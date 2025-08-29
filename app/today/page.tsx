"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { redirect } from "next/navigation"
import { AppHeader } from "@/components/app-header"
import { UpdateComposer } from "@/components/update-composer"
import { UpdateCard } from "@/components/update-card"

interface Update {
  id: string
  content: string
  created_at: string
  created_by: string
  project_id: string
  profiles: {
    id: string
    display_name: string
    avatar_url?: string
  }
  projects?: {
    id: string
    name: string
    color: string
  }
}

interface Project {
  id: string
  name: string
  color: string
}

export default function TodayPage() {
  const [user, setUser] = useState<any>(null)
  const [updates, setUpdates] = useState<Update[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        redirect("/auth/login")
      }
      setUser(user)
    }
    getUser()
  }, [])

  const fetchUpdates = async () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const { data, error } = await supabase
      .from("updates")
      .select(`
        id,
        content,
        created_at,
        created_by,
        project_id,
        profiles!updates_created_by_fkey (
          id,
          display_name,
          avatar_url
        ),
        projects!updates_project_id_fkey (
          id,
          name,
          color
        )
      `)
      .gte("created_at", today.toISOString())
      .lt("created_at", tomorrow.toISOString())
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching updates:", error)
      return
    }

    const transformedUpdates =
      data?.map((update) => ({
        ...update,
        author: {
          ...update.profiles,
          email: user?.email || "",
        },
        project: update.projects,
      })) || []

    setUpdates(transformedUpdates)
  }

  const fetchProjects = async () => {
    const { data, error } = await supabase.from("projects").select("id, name, color").order("name")

    if (error) {
      console.error("Error fetching projects:", error)
      return
    }

    setProjects(data || [])
  }

  useEffect(() => {
    if (user) {
      fetchUpdates()
      fetchProjects()
      setLoading(false)
    }
  }, [user])

  const handleUpdatePosted = () => {
    fetchUpdates()
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader user={user} title="Today's Updates" />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Today&apos;s Updates</h2>
            <p className="text-muted-foreground">Share what you&apos;re working on and see what your team is up to.</p>
          </div>

          <UpdateComposer user={user} projects={projects} onUpdatePosted={handleUpdatePosted} />

          <div className="space-y-4">
            {updates.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-muted-foreground text-lg mb-2">No updates yet today</div>
                <div className="text-muted-foreground text-sm">Be the first to share what you&apos;re working on!</div>
              </div>
            ) : (
              updates.map((update) => <UpdateCard key={update.id} update={update} currentUser={user} />)
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
