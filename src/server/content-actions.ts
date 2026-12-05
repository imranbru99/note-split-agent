"use server";

import { prisma } from "@/lib/prisma";
import { requireStaff, getCurrentUser } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { dbError, go, requireEmail, requireText, slugify, text } from "@/lib/form";

export async function sendMessage(formData: FormData) {
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = requireEmail(text(formData.get("email")));
  const topic = requireText(text(formData.get("topic")), "Topic", 2, 60);
  const body = requireText(text(formData.get("body")), "Message", 12, 2000);
  if (!name.ok) go("/contact", "error", name.error);
  if (!email.ok) go("/contact", "error", email.error);
  if (!topic.ok) go("/contact", "error", topic.error);
  if (!body.ok) go("/contact", "error", body.error);
  const user = await getCurrentUser();
  try {
    const message = await prisma.contactMessage.create({
      data: { name: name.value, email: email.value, topic: topic.value, body: body.value },
    });
    await writeAudit({
      userId: user?.id,
      action: "contact.create",
      entityType: "ContactMessage",
      entityId: message.id,
      meta: { topic: topic.value },
    });
  } catch (error) {
    go("/contact", "error", dbError(error, "Could not store that message."));
  }
  go("/contact", "notice", "Message stored. Staff read it on this desk. Nothing is emailed.");
}

export async function updateMessage(formData: FormData) {
  const user = await requireStaff();
  const id = text(formData.get("id"));
  const status = text(formData.get("status"));
  if (status !== "open" && status !== "read" && status !== "archived") {
    go("/admin/contacts", "error", "Choose open, read, or archived.");
  }
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) go("/admin/contacts", "error", "That message was not found.");
  await prisma.contactMessage.update({ where: { id }, data: { status } });
  await writeAudit({ userId: user.id, action: "contact.update", entityType: "ContactMessage", entityId: id, meta: { status } });
  go("/admin/contacts", "notice", "Message updated.");
}

export async function deleteMessage(formData: FormData) {
  const user = await requireStaff();
  const id = text(formData.get("id"));
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) go("/admin/contacts", "error", "That message was not found.");
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit({ userId: user.id, action: "contact.delete", entityType: "ContactMessage", entityId: id });
  go("/admin/contacts", "notice", "Message deleted.");
}

export async function savePost(formData: FormData) {
  const user = await requireStaff();
  const id = text(formData.get("id"));
  const title = requireText(text(formData.get("title")), "Title", 4, 140);
  const excerpt = requireText(text(formData.get("excerpt")), "Excerpt", 12, 240);
  const body = requireText(text(formData.get("body")), "Body", 40, 12000);
  const slugInput = text(formData.get("slug"));
  const published = formData.get("published") === "on";
  const back = id ? `/admin/blog/${id}` : "/admin/blog/new";
  if (!title.ok) go(back, "error", title.error);
  if (!excerpt.ok) go(back, "error", excerpt.error);
  if (!body.ok) go(back, "error", body.error);
  const slug = slugify(slugInput || title.value);
  if (slug.length < 3) go(back, "error", "Slug needs at least 3 letters or numbers.");
  const existing = id ? await prisma.blogPost.findUnique({ where: { id } }) : null;
  if (id && !existing) go("/admin/blog", "error", "That post was not found.");
  try {
    if (existing) {
      await prisma.blogPost.update({
        where: { id: existing.id },
        data: {
          title: title.value,
          excerpt: excerpt.value,
          body: body.value,
          slug,
          published,
          publishedAt: published ? existing.publishedAt ?? new Date() : null,
        },
      });
      await writeAudit({ userId: user.id, action: "blog.update", entityType: "BlogPost", entityId: existing.id });
    } else {
      const post = await prisma.blogPost.create({
        data: {
          title: title.value,
          excerpt: excerpt.value,
          body: body.value,
          slug,
          published,
          publishedAt: published ? new Date() : null,
          authorId: user.id,
        },
      });
      await writeAudit({ userId: user.id, action: "blog.create", entityType: "BlogPost", entityId: post.id });
    }
  } catch (error) {
    go(back, "error", dbError(error, "Could not save that post."));
  }
  go("/admin/blog", "notice", existing ? "Post updated." : "Post created.");
}

export async function deletePost(formData: FormData) {
  const user = await requireStaff();
  const id = text(formData.get("id"));
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) go("/admin/blog", "error", "That post was not found.");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit({ userId: user.id, action: "blog.delete", entityType: "BlogPost", entityId: id });
  go("/admin/blog", "notice", "Post deleted.");
}

export async function updatePlan(formData: FormData) {
  const user = await requireStaff();
  const id = text(formData.get("id"));
  const name = requireText(text(formData.get("name")), "Name", 2, 40);
  const priceLabel = requireText(text(formData.get("priceLabel")), "Price", 1, 80);
  const audience = requireText(text(formData.get("audience")), "Audience", 2, 120);
  const detail = requireText(text(formData.get("detail")), "Detail", 12, 400);
  const features = requireText(text(formData.get("features")), "Features", 4, 800);
  if (!name.ok) go("/admin/plans", "error", name.error);
  if (!priceLabel.ok) go("/admin/plans", "error", priceLabel.error);
  if (!audience.ok) go("/admin/plans", "error", audience.error);
  if (!detail.ok) go("/admin/plans", "error", detail.error);
  if (!features.ok) go("/admin/plans", "error", features.error);
  const existing = await prisma.plan.findUnique({ where: { id } });
  if (!existing) go("/admin/plans", "error", "That plan was not found.");
  await prisma.plan.update({
    where: { id },
    data: {
      name: name.value,
      priceLabel: priceLabel.value,
      audience: audience.value,
      detail: detail.value,
      features: features.value,
      active: formData.get("active") === "on",
    },
  });
  await writeAudit({ userId: user.id, action: "plan.update", entityType: "Plan", entityId: id });
  go("/admin/plans", "notice", "Plan updated. This app still does not take payment.");
}

export async function updateSettings(formData: FormData) {
  const user = await requireStaff();
  const tagline = requireText(text(formData.get("tagline")), "Tagline", 8, 180);
  const supportNote = requireText(text(formData.get("supportNote")), "Support note", 8, 280);
  if (!tagline.ok) go("/admin/settings", "error", tagline.error);
  if (!supportNote.ok) go("/admin/settings", "error", supportNote.error);
  await prisma.$transaction([
    prisma.setting.upsert({ where: { key: "tagline" }, update: { value: tagline.value }, create: { key: "tagline", value: tagline.value } }),
    prisma.setting.upsert({
      where: { key: "supportNote" },
      update: { value: supportNote.value },
      create: { key: "supportNote", value: supportNote.value },
    }),
  ]);
  await writeAudit({ userId: user.id, action: "settings.update", entityType: "Setting", entityId: "tagline" });
  go("/admin/settings", "notice", "Settings saved.");
}
