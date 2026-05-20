import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  PlusCircle,
  CheckSquare,
  Users,
  Shield,
} from "lucide-react";

export const adminOnlyLinks = [
  { to: "/admin/team", label: "Team members", icon: Users, adminOnly: true },
  { to: "/admin/overview", label: "Admin overview", icon: Shield, adminOnly: true },
];

const coreLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/tasks", label: "Tasks", icon: ListTodo },
];

export const managerLinks = [
  { to: "/projects/new", label: "New project", icon: PlusCircle, adminOnly: true },
  { to: "/tasks/new", label: "New task", icon: CheckSquare, adminOnly: true },
];

export function getNavLinks(isAdmin) {
  if (isAdmin) {
    return [coreLinks[0], ...adminOnlyLinks, ...coreLinks.slice(1), ...managerLinks];
  }
  return coreLinks;
}
