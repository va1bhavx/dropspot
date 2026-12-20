import AdminAccessMessage from "@/components/admin/admin-access-message"
import AdminSidebar from "@/components/admin/admin-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { getAdminUser } from "@/lib/server/admin-access"
import { auth } from "@/lib/server/auth"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | DropSpot admin" },
  robots: { index: false, follow: false },
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const admin = await getAdminUser()
  if (!admin) {
    const { data: session } = await auth.getSession()
    return <AdminAccessMessage email={session?.user.email} />
  }

  return (
    <TooltipProvider>
      {/* A little narrower than shadcn's 16rem */}
      <SidebarProvider
        style={{ "--sidebar-width": "13rem" } as React.CSSProperties}
      >
        <AdminSidebar name={admin.name} role={admin.role} />
        <SidebarInset>{children}</SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
