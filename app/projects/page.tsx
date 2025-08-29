"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { redirect } from "next/navigation"
import { AppHeader } from "@/components/app-header"
import { ProjectCard } from "@/components/project-card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

interface Project {
  id: string
  name: string
  description?: string
  color: string
  created_by: string
  recent_updates?: Array<{
    id: string
    content: string
    created_at: string
    author: {
      display_name: string
      avatar_url?: string
      email: string
    }
  }>
  updates_count?: number
}

export default function ProjectsPage() {
  const [user, setUser] = useState<any>(null)
  const [userRole, setUserRole] = useState<string>('')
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
      
      // Get user role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
      
      if (profile) {
        setUserRole(profile.role)
      }
    }
    getUser()
  }, [])

  const fetchProjects = async () => {
    // Get all projects
    const { data: projectsData, error: projectsError } = await supabase
      .from("projects")
      .select("id, name, description, color, created_by")
      .order("name")

    if (projectsError) {
      console.error("Error fetching projects:", projectsError)
      return
    }

    // Get recent updates and counts for each project
    const projectsWithUpdates = await Promise.all(
      projectsData.map(async (project) => {
        // Get recent update
        const { data: recentUpdates } = await supabase
          .from("updates")
          .select(`
            id,
            content,
            created_at,
            author:profiles!updates_created_by_fkey(
              display_name,
              avatar_url
            )
          `)
          .eq("project_id", project.id)
          .order("created_at", { ascending: false })
          .limit(1)

        // Get updates count
        const { count } = await supabase
          .from("updates")
          .select("*", { count: "exact", head: true })
          .eq("project_id", project.id)

        // Transform recent updates to include email placeholder
        const transformedUpdates =
          recentUpdates?.map((update) => ({
            ...update,
            author: {
              ...update.author,
              email: `user@example.com`, // Placeholder
            },
          })) || []

        return {
          ...project,
          recent_updates: transformedUpdates,
          updates_count: count || 0,
        }
      }),
    )

    setProjects(projectsWithUpdates)
  }

  useEffect(() => {
    if (user) {
      fetchProjects()
      setLoading(false)
    }
  }, [user])

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader user={user} title="Projects" />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">Projects</h2>
              <p className="text-muted-foreground">Track progress across all your team projects.</p>
            </div>
            {userRole === 'admin' && (
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                New Project
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="text-muted-foreground text-lg mb-2">No projects yet</div>
                <div className="text-muted-foreground text-sm">
                  {userRole === 'admin' 
                    ? 'Create your first project to get started!' 
                    : 'Contact an admin to create projects for your team.'
                  }
                </div>
              </div>
            ) : (
              projects.map((project) => <ProjectCard key={project.id} project={project} />)
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
