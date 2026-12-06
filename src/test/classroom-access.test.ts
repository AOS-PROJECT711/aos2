import { describe, expect, it } from "vitest";
import { canManageClassroomUpload, isCustomClassroomCode, isStudentPdfFile } from "@/lib/classroom-access";

describe("classroom access rules", () => {
  it("accepts a 6–10 character admin code with letters and numbers", () => {
    expect(isCustomClassroomCode("TEACH123")).toBe(true);
    expect(isCustomClassroomCode("TEACHER")).toBe(false);
    expect(isCustomClassroomCode("ABC12")).toBe(false);
  });

  it("lets students manage only their own uploads while admins can manage all", () => {
    expect(canManageClassroomUpload(false, "ana-capability", "ana-capability")).toBe(true);
    expect(canManageClassroomUpload(false, "ana-capability", "ben-capability")).toBe(false);
    expect(canManageClassroomUpload(false, null, "ana-capability")).toBe(false);
    expect(canManageClassroomUpload(true, "ana-capability", "ben-capability")).toBe(true);
  });

  it("allows student PDF uploads but rejects other file types", () => {
    expect(isStudentPdfFile("notes.pdf", "application/pdf")).toBe(true);
    expect(isStudentPdfFile("notes.pdf", null)).toBe(true);
    expect(isStudentPdfFile("notes.docx", "application/pdf")).toBe(false);
    expect(isStudentPdfFile("notes.pdf", "image/png")).toBe(false);
  });
});