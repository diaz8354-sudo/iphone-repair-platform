import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import { AuthForm } from "@/components/auth-form"

export default async function SignUpPage() {
  const user = await getSessionUser()
  if (user) redirect("/dashboard")

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <AuthForm mode="sign-up" />
    </main>
  )
}
