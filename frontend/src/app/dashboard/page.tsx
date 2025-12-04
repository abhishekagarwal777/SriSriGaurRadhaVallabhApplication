// no "use client"
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken } from "@/lib/auth";

export default async function DashboardPage() {
  const cookie = await cookies();
  const token = cookie.get("session_token")?.value;

  if (!token) redirect("/login");

  const user = verifyToken(token);
  if (!user) redirect("/login");

  return <h1>Welcome {JSON.stringify(user)}</h1>;
}
