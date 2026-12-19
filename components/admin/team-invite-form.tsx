"use client"

import { inviteTeamMemberAction } from "@/app/admin/team/actions"
import FormSelect from "@/components/shared/form-select"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { TEAM_ROLES, type TeamRole } from "@/lib/admin-roles"
import { useState, useTransition } from "react"
import { showTeamResult } from "./show-team-result"

export default function TeamInviteForm() {
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<TeamRole>("contributor")
  const [error, setError] = useState("")
  const [isInviting, startInviting] = useTransition()

  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        startInviting(async () => {
          const result = await inviteTeamMemberAction(email, role)
          setError(result.fieldErrors?.email?.[0] ?? result.message ?? "")
          // A problem is shown under the email box instead of in a toast
          if (!result.message) {
            showTeamResult(result, `Invited ${email}.`)
            setEmail("")
          }
        })
      }}
    >
      <Field
        data-invalid={Boolean(error) || undefined}
        className="w-full sm:w-72"
      >
        <FieldLabel htmlFor="invite-email">Email</FieldLabel>
        <Input
          id="invite-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(error) || undefined}
          className="h-9 text-sm"
        />
        <FieldError>{error}</FieldError>
      </Field>
      <Field className="w-full sm:w-80">
        <FieldLabel htmlFor="invite-role">Role</FieldLabel>
        <FormSelect
          id="invite-role"
          options={TEAM_ROLES}
          value={role}
          onValueChange={(value) => setRole(value as TeamRole)}
        />
      </Field>
      <Button type="submit" className="h-9" disabled={isInviting}>
        {isInviting ? "Inviting…" : "Invite"}
      </Button>
    </form>
  )
}
