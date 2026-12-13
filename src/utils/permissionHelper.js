export function getUserAccessState(userData = {}) {
  if (!userData || typeof userData !== "object") {
    return { approved: false, allowedSet: new Set(), hasAccess: false };
  }
  if (userData.isBlocked === true) {
    return { approved: false, allowedSet: new Set(), hasAccess: false };
  }

  const rawList =
    userData.allowedSubjects ||
    userData.permittedSubjects ||
    userData.approvedSubjects ||
    userData.assignedSubjects ||
    userData.accessSubjects ||
    [];
  const cleanList = Array.isArray(rawList)
    ? rawList.map((v) => String(v).trim().toLowerCase()).filter(Boolean)
    : [];
  const allowedSet = new Set(cleanList);

  const isPaidOrPermitted = Boolean(
    userData.isPremium ||
    userData.premiumMember ||
    userData.paymentStatus === "approved" ||
    allowedSet.size > 0,
  );

  if (
    !isPaidOrPermitted &&
    (userData.isApproved === false ||
      userData.status === "pending" ||
      userData.status === "rejected")
  ) {
    return { approved: false, allowedSet: new Set(), hasAccess: false };
  }

  const approved =
    isPaidOrPermitted ||
    userData.isApproved === true ||
    userData.approved === true ||
    userData.status === "approved";

  return {
    approved,
    allowedSet,
    hasAccess: approved && (allowedSet.size > 0 || isPaidOrPermitted),
  };
}

export function isSubjectPermitted(subject, accessState) {
  if (!accessState || !accessState.hasAccess) return false;
  if (accessState.allowedSet.size === 0) return true;
  const idLow = String(subject?.id || "")
    .trim()
    .toLowerCase();
  const titleLow = String(subject?.title || subject?.name || "")
    .trim()
    .toLowerCase();
  return (
    accessState.allowedSet.has(idLow) || accessState.allowedSet.has(titleLow)
  );
}
