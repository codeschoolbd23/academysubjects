export function getUserAccessState(userData = {}) {
  if (!userData || typeof userData !== "object") return { approved: false, allowedSet: new Set(), hasAccess: false };
  if (userData.isBlocked === true || userData.isApproved === false || userData.status === "pending" || userData.status === "rejected") {
    return { approved: false, allowedSet: new Set(), hasAccess: false };
  }
  const rawList = userData.allowedSubjects || userData.permittedSubjects || userData.approvedSubjects || userData.assignedSubjects || userData.accessSubjects || [];
  const cleanList = Array.isArray(rawList) ? rawList.map((v) => String(v).trim().toLowerCase()).filter(Boolean) : [];
  const allowedSet = new Set(cleanList);
  const approved = userData.isApproved === true || userData.approved === true || userData.status === "approved" || allowedSet.size > 0;
  return { approved, allowedSet, hasAccess: approved && allowedSet.size > 0 };
}

export function isSubjectPermitted(subject, accessState) {
  if (!accessState || !accessState.hasAccess) return false;
  const idLow = String(subject?.id || "").trim().toLowerCase();
  const titleLow = String(subject?.title || subject?.name || "").trim().toLowerCase();
  return accessState.allowedSet.has(idLow) || accessState.allowedSet.has(titleLow);
}