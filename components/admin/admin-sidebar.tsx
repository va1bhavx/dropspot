"use client"

import BrandLogo from "@/components/shared/brand-logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  canManageTeam,
  canPublish,
  ROLE_LABELS,
  type AdminRole,
} from "@/lib/admin-roles"
import {
  ArrowLeft01Icon,
  Clock01Icon,
  DashboardSquare01Icon,
  InboxIcon,
  Location01Icon,
  Mail01Icon,
  Message01Icon,
  Notification01Icon,
  StarIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface AdminSidebarProps {
  name: string
  role: AdminRole
}

const LINKS = [
  { href: "/admin", label: "Home", icon: DashboardSquare01Icon },
  { href: "/admin/places", label: "Places", icon: Location01Icon },
  { href: "/admin/suggestions", label: "Suggestions", icon: InboxIcon },
  { href: "/admin/reviews", label: "Reviews", icon: StarIcon },
  { href: "/admin/feedback", label: "Feedback", icon: Message01Icon },
  { href: "/admin/history", label: "History", icon: Clock01Icon },
  { href: "/admin/team", label: "Team", icon: UserGroupIcon },
  {
    href: "/admin/notifications",
    label: "Notifications",
    icon: Notification01Icon,
  },
  { href: "/admin/emails", label: "Emails", icon: Mail01Icon },
]

export default function AdminSidebar({ name, role }: AdminSidebarProps) {
  const pathname = usePathname()
  const superAdminLinks = [
    "/admin/team",
    "/admin/notifications",
    "/admin/emails",
  ]
  const editorLinks = [
    "/admin/suggestions",
    "/admin/reviews",
    "/admin/feedback",
  ]
  const links = LINKS.filter((link) => {
    if (superAdminLinks.includes(link.href)) return canManageTeam(role)
    if (editorLinks.includes(link.href)) return canPublish(role)
    return true
  })

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/admin" />}>
              <BrandLogo className="size-8" />
              <span className="flex flex-col leading-tight">
                <span className="font-medium">DropSpot</span>
                <span className="text-muted-foreground">Admin</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map(({ href, label, icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    tooltip={label}
                    isActive={
                      href === "/admin"
                        ? pathname === href
                        : pathname.startsWith(href)
                    }
                    render={<Link href={href} />}
                  >
                    <HugeiconsIcon icon={icon} aria-hidden="true" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Back to DropSpot"
              render={<Link href="/explore" />}
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" />
              <span>Back to DropSpot</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <p className="truncate px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
          {name || "You"} · {ROLE_LABELS[role]}
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
