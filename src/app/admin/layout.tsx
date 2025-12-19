import { redirect } from "next/navigation";
import { getAuthSession } from "@/server/auth";
import { AdminSidebar } from "@/components/AdminSidebar";

const adminNav = [
  { href: "/admin", label: "Обзор", icon: "dashboard" },
  { href: "/admin/posts", label: "Публикации", icon: "posts" },
  { href: "/admin/posts/create", label: "Новый текст", icon: "create" },
  { href: "/admin/messages", label: "Письма", icon: "mail" }
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAuthSession();
  const role = session?.user.role;
  const allowed = role === "AUTHOR" || role === "ADMIN";

  if (!allowed) {
    redirect("/login");
  }

  return (
    <div className="flex flex-col gap-8 lg:flex-row">
      <AdminSidebar navItems={adminNav} email={session?.user.email ?? ""} />
      <div className="flex-1 rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70">{children}</div>
    </div>
  );
}
