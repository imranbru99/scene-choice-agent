export const PERMISSIONS = [
  {
    key: "scenes.read.own",
    name: "Read own scenes",
    description: "View scenes on the signed-in account, including the aim, both lines, and the filed sentence.",
  },
  {
    key: "scenes.write.own",
    name: "Write own scenes",
    description: "Add a scene for yourself and pick line A or line B.",
  },
  {
    key: "scenes.read.all",
    name: "Read every scene",
    description: "View every scene on this Scene Choice install, including the stored key.",
  },
  {
    key: "scenes.write.all",
    name: "Write every scene",
    description: "Add and edit scenes for any learner. This does not change a role or delete an account.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit account details",
    description: "Create accounts and update names and contact details. Role changes stay with admins.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account. Admin server actions only. Staff actions refuse this.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change role descriptions and permissions. Admin server actions only. Staff actions refuse this.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the AIM_FILE queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due AIM_FILE jobs and queue a filing pass.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change desk settings, including the sceneEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit listed prices, floor notes, and the mark register.",
  },
  {
    key: "notices.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail. Aim text and line text are not copied into the trail.",
  },
  {
    key: "export.scenes",
    name: "Export scenes",
    description: "Download a CSV of every scene, pick, and filing sentence.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["scenes.read.own", "scenes.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isStaffDesk(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
