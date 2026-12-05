export function formatWhen(date: Date | string | null | undefined) {
  if (!date) return "Not filed";
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "Not filed";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

export function roleLabel(role: string) {
  if (role === "ADMIN") return "Admin";
  if (role === "STAFF") return "Staff";
  if (role === "USER") return "Learner";
  return role;
}

const ERRORS: Record<string, string> = {
  confirm: "Tick the confirmation box before deleting an account.",
  self: "You cannot delete the account you are signed in with.",
  "last-admin": "Keep at least one active admin.",
  description: "Write a role description of at least 8 characters.",
  email: "Enter a valid support email.",
  scene: "Choose a scene that is on this desk.",
  choice: "Pick line A or line B.",
  archived: "This scene is archived. Restore it before recording a pick.",
  key: "The stored key must be A or B.",
  queued: "A matching AIM_FILE job is already waiting.",
};

export function errorText(code: string | undefined) {
  if (!code) return "";
  return ERRORS[code] || "The desk could not save that change.";
}
