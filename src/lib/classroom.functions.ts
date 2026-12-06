import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { canManageClassroomUpload, isCustomClassroomCode, isStudentPdfFile } from "@/lib/classroom-access";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function randomCode(len: number) {
  return Array.from(crypto.getRandomValues(new Uint32Array(len)), (n) => CHARS[n % CHARS.length]).join("");
}

const codeSchema = z.string().trim().toUpperCase().min(6).max(12).regex(/^[A-Z0-9]+$/);
const customCode = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{6,10}$/, "Code must be 6-10 letters/numbers")
  .refine(isCustomClassroomCode, "Code must contain letters and numbers");
const memberTokenSchema = z.string().regex(/^[a-f0-9]{64}$/i);

async function codeTaken(db: Awaited<ReturnType<typeof admin>>, code: string, exceptId?: string) {
  let q = db.from("classrooms").select("id").or(`viewer_code.eq.${code},admin_code.eq.${code}`);
  if (exceptId) q = q.neq("id", exceptId);
  const { data } = await q.limit(1);
  return (data ?? []).length > 0;
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function findByAdminCode(adminCode: string) {
  const db = await admin();
  const { data } = await db.from("classrooms").select("id").eq("admin_code", adminCode).maybeSingle();
  if (!data) throw new Error("Invalid admin code");
  return { db, classroomId: data.id };
}

async function findByViewerCode(viewerCode: string) {
  const db = await admin();
  const { data } = await db.from("classrooms").select("id").eq("viewer_code", viewerCode).maybeSingle();
  if (!data) throw new Error("Invalid receiver code");
  return { db, classroomId: data.id };
}

async function hashMemberToken(token: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export const createClassroom = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ name: z.string().trim().min(1).max(80), adminCode: customCode }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    if (await codeTaken(db, data.adminCode)) throw new Error("That admin code is already used. Pick another.");
    let viewer_code = randomCode(6);
    while (await codeTaken(db, viewer_code)) viewer_code = randomCode(6);
    const admin_code = data.adminCode;
    const { error } = await db.from("classrooms").insert({ name: data.name, viewer_code, admin_code });
    if (error) throw new Error("Could not create classroom");
    return { viewerCode: viewer_code, adminCode: admin_code };
  });

export const openClassroom = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: codeSchema, name: z.string().trim().max(80).optional(), memberToken: memberTokenSchema.optional() }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: room } = await db
      .from("classrooms")
      .select("id, name, viewer_code, admin_code")
      .or(`viewer_code.eq.${data.code},admin_code.eq.${data.code}`)
      .maybeSingle();
    if (!room) return { found: false as const };
    const isAdmin = room.admin_code === data.code;
    if (isAdmin && (data.name ?? "").toLowerCase() !== room.name.trim().toLowerCase()) return { found: false as const };
    const memberHash = !isAdmin && data.memberToken ? await hashMemberToken(data.memberToken) : null;
    const { data: rows } = await db
      .from("classroom_files")
      .select("id, file_path, file_name, file_size, created_at, uploaded_by_hash")
      .eq("classroom_id", room.id)
      .order("created_at", { ascending: false });
    const files = await Promise.all(
      (rows ?? []).map(async (r) => {
        const { data: s } = await db.storage
          .from("classrooms")
          .createSignedUrl(r.file_path, 3600, { download: r.file_name });
        const { data: v } = await db.storage.from("classrooms").createSignedUrl(r.file_path, 3600);
        return {
          id: r.id,
          name: r.file_name,
          size: r.file_size,
          createdAt: r.created_at,
          url: s?.signedUrl ?? "",
          viewUrl: v?.signedUrl ?? "",
          canManage: canManageClassroomUpload(isAdmin, r.uploaded_by_hash, memberHash),
        };
      }),
    );
    return {
      found: true as const,
      isAdmin,
      name: room.name,
      viewerCode: isAdmin ? room.viewer_code : null,
      files,
    };
  });

export const getClassroomUploadUrl = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ adminCode: codeSchema, fileName: z.string().min(1).max(255) }).parse(d))
  .handler(async ({ data }) => {
    const { db, classroomId } = await findByAdminCode(data.adminCode);
    const safe = data.fileName.replace(/[^\w.\-]+/g, "_");
    const path = `${classroomId}/${crypto.randomUUID()}-${safe}`;
    const { data: signed, error } = await db.storage.from("classrooms").createSignedUploadUrl(path);
    if (error || !signed) throw new Error("Could not prepare upload");
    return { path, token: signed.token };
  });

export const addClassroomFile = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        adminCode: codeSchema,
        path: z.string().min(1).max(500),
        name: z.string().min(1).max(255),
        size: z.number().int().nonnegative(),
        mime: z.string().max(200).nullable(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { db, classroomId } = await findByAdminCode(data.adminCode);
    if (!data.path.startsWith(`${classroomId}/`)) throw new Error("Invalid file");
    const { error } = await db.from("classroom_files").insert({
      classroom_id: classroomId,
      file_path: data.path,
      file_name: data.name,
      file_size: data.size,
      mime_type: data.mime,
    });
    if (error) throw new Error("Could not save file");
    return { ok: true };
  });

export const getStudentClassroomUploadUrl = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ viewerCode: codeSchema, memberToken: memberTokenSchema, fileName: z.string().min(1).max(255) }).parse(d))
  .handler(async ({ data }) => {
    if (!isStudentPdfFile(data.fileName, "application/pdf")) throw new Error("Students can upload PDF files only.");
    const { db, classroomId } = await findByViewerCode(data.viewerCode);
    const ownerHash = await hashMemberToken(data.memberToken);
    const safe = data.fileName.replace(/[^\w.\-]+/g, "_");
    const path = `${classroomId}/student/${ownerHash}/${crypto.randomUUID()}-${safe}`;
    const { data: signed, error } = await db.storage.from("classrooms").createSignedUploadUrl(path);
    if (error || !signed) throw new Error("Could not prepare upload");
    return { path, token: signed.token };
  });

export const addStudentClassroomFile = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      viewerCode: codeSchema,
      memberToken: memberTokenSchema,
      path: z.string().min(1).max(500),
      name: z.string().min(1).max(255),
      size: z.number().int().nonnegative(),
      mime: z.string().max(200).nullable(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    if (!isStudentPdfFile(data.name, data.mime)) throw new Error("Students can upload PDF files only.");
    const { db, classroomId } = await findByViewerCode(data.viewerCode);
    const ownerHash = await hashMemberToken(data.memberToken);
    if (!data.path.startsWith(`${classroomId}/student/${ownerHash}/`)) throw new Error("Invalid file ownership");
    const { error } = await db.from("classroom_files").insert({
      classroom_id: classroomId,
      file_path: data.path,
      file_name: data.name,
      file_size: data.size,
      mime_type: data.mime,
      uploaded_by_hash: ownerHash,
    });
    if (error) throw new Error("Could not save file");
    return { ok: true };
  });

export const renameClassroomFile = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ adminCode: codeSchema, fileId: z.string().uuid(), name: z.string().trim().min(1).max(255) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { db, classroomId } = await findByAdminCode(data.adminCode);
    await db.from("classroom_files").update({ file_name: data.name }).eq("id", data.fileId).eq("classroom_id", classroomId);
    return { ok: true };
  });

export const deleteClassroomFile = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ adminCode: codeSchema, fileId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { db, classroomId } = await findByAdminCode(data.adminCode);
    const { data: row } = await db
      .from("classroom_files")
      .select("file_path")
      .eq("id", data.fileId)
      .eq("classroom_id", classroomId)
      .maybeSingle();
    if (!row) return { ok: true };
    await db.storage.from("classrooms").remove([row.file_path]);
    await db.from("classroom_files").delete().eq("id", data.fileId);
    return { ok: true };
  });

export const renameOwnClassroomFile = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ viewerCode: codeSchema, memberToken: memberTokenSchema, fileId: z.string().uuid(), name: z.string().trim().min(1).max(255) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { db, classroomId } = await findByViewerCode(data.viewerCode);
    const ownerHash = await hashMemberToken(data.memberToken);
    const { data: row } = await db
      .from("classroom_files")
      .select("id")
      .eq("id", data.fileId)
      .eq("classroom_id", classroomId)
      .eq("uploaded_by_hash", ownerHash)
      .maybeSingle();
    if (!row) throw new Error("You can only manage your own uploaded files.");
    const { error } = await db.from("classroom_files").update({ file_name: data.name }).eq("id", data.fileId).eq("classroom_id", classroomId);
    if (error) throw new Error("Could not rename file");
    return { ok: true };
  });

export const deleteOwnClassroomFile = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ viewerCode: codeSchema, memberToken: memberTokenSchema, fileId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { db, classroomId } = await findByViewerCode(data.viewerCode);
    const ownerHash = await hashMemberToken(data.memberToken);
    const { data: row } = await db
      .from("classroom_files")
      .select("file_path")
      .eq("id", data.fileId)
      .eq("classroom_id", classroomId)
      .eq("uploaded_by_hash", ownerHash)
      .maybeSingle();
    if (!row) throw new Error("You can only manage your own uploaded files.");
    const { error: storageError } = await db.storage.from("classrooms").remove([row.file_path]);
    if (storageError) throw new Error("Could not delete file");
    const { error } = await db.from("classroom_files").delete().eq("id", data.fileId).eq("classroom_id", classroomId).eq("uploaded_by_hash", ownerHash);
    if (error) throw new Error("Could not delete file");
    return { ok: true };
  });

export const renameClassroom = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ adminCode: codeSchema, name: z.string().trim().min(1).max(80) }).parse(d))
  .handler(async ({ data }) => {
    const { db, classroomId } = await findByAdminCode(data.adminCode);
    await db.from("classrooms").update({ name: data.name }).eq("id", classroomId);
    return { ok: true };
  });

export const changeViewerCode = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ adminCode: codeSchema, viewerCode: customCode }).parse(d))
  .handler(async ({ data }) => {
    const { db, classroomId } = await findByAdminCode(data.adminCode);
    if (await codeTaken(db, data.viewerCode, classroomId) || data.viewerCode === data.adminCode)
      throw new Error("That code is already used. Pick another.");
    await db.from("classrooms").update({ viewer_code: data.viewerCode }).eq("id", classroomId);
    return { ok: true };
  });

export const changeAdminCode = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ adminCode: codeSchema, newAdminCode: customCode }).parse(d))
  .handler(async ({ data }) => {
    const { db, classroomId } = await findByAdminCode(data.adminCode);
    const { data: room } = await db.from("classrooms").select("viewer_code").eq("id", classroomId).maybeSingle();
    if (!room) throw new Error("Classroom not found");
    if (
      data.newAdminCode === data.adminCode ||
      data.newAdminCode === room.viewer_code ||
      await codeTaken(db, data.newAdminCode, classroomId)
    ) {
      throw new Error("That code is already used. Pick another.");
    }
    const { error } = await db.from("classrooms").update({ admin_code: data.newAdminCode }).eq("id", classroomId);
    if (error) throw new Error("Could not change admin code");
    return { ok: true };
  });
