"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { redirect } from "next/navigation"
import { AppHeader } from "@/components/app-header"
import { PersonCard } from "@/components/person-card"

interface Person {
  id: string
  display_name: string
  avatar_url?: string
  email: string
  recent_updates?: Array<{
    id: string
    content: string
    created_at: string
    project?: {
      name: string
      color: string
    }
  }>
}

export default function PeoplePage() {
  const [user, setUser] = useState<any>(null)
  const [people, setPeople] = useState<Person[]>([])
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

  const fetchPeople = async () => {
    // Get all profiles with their recent updates
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, display_name, avatar_url")
      .order("display_name")

    if (profilesError) {
      console.error("Error fetching profiles:", profilesError)
      return
    }

    // Get recent updates for each person
    const peopleWithUpdates = await Promise.all(
      profiles.map(async (profile) => {
        const { data: updates } = await supabase
          .from("updates")
          .select(`
            id,
            content,
            created_at,
            project:projects(name, color)
          `)
          .eq("created_by", profile.id)
          .order("created_at", { ascending: false })
          .limit(1)

        // Get user email from auth metadata (we'll use a placeholder for now)
        return {
          ...profile,
          email: `user-${profile.id.slice(0, 8)}@example.com`, // Placeholder since we can't access auth.users
          recent_updates: updates || [],
        }
      }),
    )

    setPeople(peopleWithUpdates)
  }

  useEffect(() => {
    if (user) {
      fetchPeople()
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
      <AppHeader user={user} title="People" />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Team Members</h2>
            <p className="text-muted-foreground">See what everyone on your team is working on.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {people.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="text-muted-foreground text-lg mb-2">No team members found</div>
                <div className="text-muted-foreground text-sm">Invite people to join your team!</div>
              </div>
            ) : (
              people.map((person) => <PersonCard key={person.id} person={person} />)
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
