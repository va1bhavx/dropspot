"use client"

import {
  inviteTeamMemberAction,
  removeTeamMemberAction,
} from "@/app/admin/team/actions"
import FormSelect from "@/components/shared/form-select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TEAM_ROLES, type TeamRole } from "@/lib/admin-roles"
import { formatDate } from "@/lib/format-date"
import { useTransition } from "react"
import { toast } from "sonner"
import AdminTableFrame from "./admin-table-frame"

interface TeamTableProps {
  superAdminEmails: string[]
  members: { email: string; role: TeamRole; createdAt: Date }[]
}

const ROLE_OPTIONS = TEAM_ROLES.map(({ value, label }) => ({
  value,
  label: label.split(":")[0],
}))

export default function TeamTable({
  superAdminEmails,
  members,
}: TeamTableProps) {
  const [isChanging, startChanging] = useTransition()

  const run = (
    change: () => ReturnType<typeof removeTeamMemberAction>,
    done: string
  ) =>
    startChanging(async () => {
      const result = await change()
      if (result.message) toast.error(result.message)
      else toast.success(done)
    })

  return (
    <AdminTableFrame>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Added</TableHead>
            <TableHead className="sr-only">Remove</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {superAdminEmails.map((email) => (
            <TableRow key={email}>
              <TableCell className="font-medium">{email}</TableCell>
              <TableCell>
                <Badge variant="secondary">Super admin</Badge>
              </TableCell>
              <TableCell colSpan={2} className="text-muted-foreground">
                Set in the SUPER_ADMIN_EMAILS setting
              </TableCell>
            </TableRow>
          ))}
          {members.map((member) => (
            <TableRow key={member.email}>
              <TableCell className="font-medium">{member.email}</TableCell>
              <TableCell>
                <FormSelect
                  aria-label={`Role for ${member.email}`}
                  options={ROLE_OPTIONS}
                  value={member.role}
                  isDisabled={isChanging}
                  onValueChange={(role) =>
                    run(
                      () =>
                        inviteTeamMemberAction(member.email, role as TeamRole),
                      `${member.email} is now ${role === "editor" ? "an editor" : "a contributor"}.`
                    )
                  }
                  className="w-36"
                />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(member.createdAt)}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isChanging}
                  onClick={() =>
                    run(
                      () => removeTeamMemberAction(member.email),
                      `${member.email} no longer has access.`
                    )
                  }
                >
                  Remove
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminTableFrame>
  )
}
