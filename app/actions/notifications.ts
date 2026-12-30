"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";

export type NoticeState = { ok: boolean; message?: string };

export async function createAnnouncementAction(_: NoticeState, formData: FormData): Promise<NoticeState> {
  const user = await getCurrentUser();
  if (!user || !["FOUNDER","ADMIN","HR_MANAGER"].includes(user.role)) return { ok: false, message: "No permission." };
  const title = String(formData.get("title") || "").trim();
  const body = String(formData.get("body") || "").trim();
  if (!title || !body) return { ok: false, message: "Title and message are required." };

  const announcement = await db.announcement.create({ data: { title, body, audience: "ALL", isPublished: true, publishedAt: new Date(), createdById: user.id } });
  const users = await db.user.findMany({ where: { status: "ACTIVE" }, select: { id: true } });
  if (users.length) {
    await db.notification.createMany({ data: users.map((u) => ({ userId: u.id, type: "ANNOUNCEMENT" as const, title, message: body.slice(0, 240), link: "/dashboard/notifications", metadata: { announcementId: announcement.id } })) });
  }
  revalidatePath("/dashboard/notifications");
  return { ok: true, message: "Announcement published." };
}

export async function markNotificationReadAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const id = String(formData.get("id") || "");
  if (!id) return;
  await db.notification.updateMany({ where: { id, userId: user.id }, data: { isRead: true, readAt: new Date() } });
  revalidatePath("/dashboard/notifications");
}

export async function markAllNotificationsReadAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await db.notification.updateMany({ where: { userId: user.id, isRead: false }, data: { isRead: true, readAt: new Date() } });
  revalidatePath("/dashboard/notifications");
}
