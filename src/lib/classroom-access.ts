export function isCustomClassroomCode(value: string) {
  return value.length >= 6 && value.length <= 10 && /^[A-Z0-9]+$/.test(value) && /[A-Z]/.test(value) && /[0-9]/.test(value);
}

export function canManageClassroomUpload(isAdmin: boolean, ownerHash: string | null, memberHash: string | null) {
  return isAdmin || (!!ownerHash && !!memberHash && ownerHash === memberHash);
}

export function isStudentPdfFile(fileName: string, mimeType: string | null | undefined) {
  return /\.pdf$/i.test(fileName) && (!mimeType || mimeType.toLowerCase() === "application/pdf");
}