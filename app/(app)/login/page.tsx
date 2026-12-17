import LoginContent from "@/components/login/login-content"
import { getPageMetadata } from "@/lib/seo"

export const metadata = getPageMetadata("login")

export default function LoginPage() {
  return <LoginContent />
}
