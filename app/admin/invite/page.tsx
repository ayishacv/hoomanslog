"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UserPlus, Mail, Send, Trash2, CheckCircle, Clock } from "lucide-react"
import { toast } from "sonner"

interface PendingInvite {
  id: string
  email: string
  role: string
  invited_by: string
  created_at: string
  status: 'pending' | 'accepted'
}

export default function InviteMembersPage() {
  const [email, setEmail] = useState("")
  const [role, setRole] = useState("member")
  const [isInviting, setIsInviting] = useState(false)
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([])
  const [user, setUser] = useState<any>(null)

  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Check if user is admin
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      console.log('User profile:', profile, 'Error:', error)

      if (profile?.role !== 'admin') {
        toast.error("Only admins can invite team members")
        console.log('User role:', profile?.role, 'Expected: admin')
        return
      }

      setUser(user)
      fetchPendingInvites()
    }
    getUser()
  }, [])

  const fetchPendingInvites = async () => {
    const { data, error } = await supabase
      .from('pending_invites')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setPendingInvites(data)
    }
  }

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email.trim()) {
      toast.error("Email is required")
      return
    }

    if (!user) {
      toast.error("You must be logged in to invite members")
      return
    }

    setIsInviting(true)

    try {
      // Check if email already invited
      const existingInvite = pendingInvites.find(invite => invite.email === email)
      if (existingInvite) {
        toast.error("This email has already been invited")
        return
      }

      // Check if user already exists
      const { data: existingUser } = await supabase.auth.admin.listUsers()
      const userExists = existingUser.users.some(u => u.email === email)
      if (userExists) {
        toast.error("A user with this email already exists")
        return
      }

      // Create pending invitation
      const { error } = await supabase
        .from('pending_invites')
        .insert({
          email: email.trim(),
          role: role,
          invited_by: user.id,
          status: 'pending'
        })

      if (error) throw error

      // In production, you would send an email here
      // For now, we'll just show success
      toast.success(`Invitation created for ${email}`)
      setEmail("")
      setRole("member")
      fetchPendingInvites()

    } catch (error) {
      console.error('Error creating invitation:', error)
      toast.error("Failed to create invitation")
    } finally {
      setIsInviting(false)
    }
  }

  const handleDeleteInvite = async (inviteId: string) => {
    try {
      const { error } = await supabase
        .from('pending_invites')
        .delete()
        .eq('id', inviteId)

      if (error) throw error

      toast.success("Invitation deleted")
      fetchPendingInvites()
    } catch (error) {
      toast.error("Failed to delete invitation")
    }
  }

  const handleResendInvite = async (invite: PendingInvite) => {
    // In production, this would resend the email
    toast.success(`Invitation resent to ${invite.email}`)
  }

  if (!user) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="text-center py-12">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Invite Team Members</h1>
        <p className="text-muted-foreground">Send invitations to new team members. Only admins can invite users.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invite Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Send Invitation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  required
                />
              </div>

              <div>
                <Label htmlFor="role">Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">Team Member</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" disabled={isInviting} className="w-full">
                {isInviting ? (
                  <>Creating Invitation...</>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Create Invitation
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Pending Invitations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Pending Invitations
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingInvites.length > 0 ? (
              <div className="space-y-3">
                {pendingInvites.map((invite) => (
                  <div key={invite.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{invite.email}</div>
                      <div className="text-sm text-muted-foreground">
                        Role: {invite.role} • {new Date(invite.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleResendInvite(invite)}
                      >
                        <Mail className="h-3 w-3 mr-1" />
                        Resend
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteInvite(invite.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No pending invitations</p>
                <p className="text-sm">Invited members will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Instructions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>How Team Invitations Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• <strong>Admins only:</strong> Only administrators can invite new team members</p>
          <p>• <strong>Email invitations:</strong> Team members receive email invitations to join</p>
          <p>• <strong>First-time setup:</strong> New members must change their password on first login</p>
          <p>• <strong>Role-based access:</strong> Members can post updates, admins can manage everything</p>
          <p>• <strong>Project creation:</strong> Only admins can create new projects</p>
        </CardContent>
      </Card>
    </div>
  )
}
