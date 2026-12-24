function isSchoolCollegeClass(cls = "") {
  const raw = String(cls || "")
    .trim()
    .toLowerCase();
  if (!raw) return false;
  if (/^(job|admission)\b/.test(raw)) return false;
  return /শ্রেণি|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম|একাদশ|দ্বাদশ|দাখিল|আলিম|ssc|hsc|jsc|pec|class\s*[1-9]|class\s*1[0-2]|বিজ্ঞান|মানবিক|ব্যবসায়/.test(
    raw,
  );
}

export function resolveCourseRouteAndPermissions(
  courseTitle = "",
  fallbackClass = "",
) {
  const raw = `${courseTitle || ""} ${fallbackClass || ""}`.toLowerCase();

  if (/medical|মেডিকেল/.test(raw)) {
    return {
      category: "admission",
      track: "medical",
      route: "/admission?track=medical",
      profileClassLabel: "Admission — মেডিকেল (Medical)",
      badge: "MEDICAL ADMISSION",
      permPatch: { admission: true, allowedAdmissionTracks: ["medical"] },
    };
  }
  if (/engineering|ইঞ্জিনিয়ারিং|buet|ckruet/.test(raw)) {
    return {
      category: "admission",
      track: "engineering",
      route: "/admission?track=engineering",
      profileClassLabel: "Admission — ইঞ্জিনিয়ারিং (Engineering)",
      badge: "ENGINEERING ADMISSION",
      permPatch: { admission: true, allowedAdmissionTracks: ["engineering"] },
    };
  }
  if (/university|বিশ্ববিদ্যালয়|gst|varsity|admission|ভর্তি/.test(raw)) {
    return {
      category: "admission",
      track: "university",
      route: "/admission?track=university",
      profileClassLabel: "Admission — বিশ্ববিদ্যালয় (University)",
      badge: "UNIVERSITY ADMISSION",
      permPatch: { admission: true, allowedAdmissionTracks: ["university"] },
    };
  }
  if (/bcs|বিসিএস/.test(raw)) {
    return {
      category: "job",
      track: "bcs",
      route: "/job?track=bcs",
      profileClassLabel: "Job — বিসিএস (BCS)",
      badge: "BCS PREPARATION",
      permPatch: { job: true, allowedJobSectors: ["bcs"] },
    };
  }
  if (/bank|ব্যাংক/.test(raw)) {
    return {
      category: "job",
      track: "bank",
      route: "/job?track=bank",
      profileClassLabel: "Job — ব্যাংক (Bank)",
      badge: "BANK JOB PREP",
      permPatch: { job: true, allowedJobSectors: ["bank"] },
    };
  }
  if (/ntrca|নিবন্ধন/.test(raw)) {
    return {
      category: "job",
      track: "ntrca",
      route: "/job?track=ntrca",
      profileClassLabel: "Job — শিক্ষক নিবন্ধন (NTRCA)",
      badge: "NTRCA PREP",
      permPatch: { job: true, allowedJobSectors: ["ntrca"] },
    };
  }
  if (/primary|প্রাইমারি/.test(raw)) {
    return {
      category: "job",
      track: "primary",
      route: "/job?track=primary",
      profileClassLabel: "Job — প্রাইমারি শিক্ষক (Primary)",
      badge: "PRIMARY TEACHER PREP",
      permPatch: { job: true, allowedJobSectors: ["primary"] },
    };
  }
  if (/job|চাকরি/.test(raw)) {
    return {
      category: "job",
      track: "other-job",
      route: "/job",
      profileClassLabel: "Job — চাকরি প্রস্তুতি",
      badge: "JOB PREPARATION",
      permPatch: { job: true, allowedJobSectors: ["other-job"] },
    };
  }

  let cleanClass = String(courseTitle || fallbackClass || "").trim();
  const hasGroup = /বিজ্ঞান|মানবিক|ব্যবসায়|science|humanities|business/i.test(
    cleanClass,
  );
  if (!hasGroup) {
    if (/hsc|একাদশ|দ্বাদশ/i.test(cleanClass))
      cleanClass = "একাদশ-দ্বাদশ (বিজ্ঞান)";
    else if (/ssc|নবম|দশম/i.test(cleanClass)) cleanClass = "নবম-দশম (বিজ্ঞান)";
    else if (/class\s*8|অষ্টম/i.test(cleanClass)) cleanClass = "অষ্টম শ্রেণি";
    else if (/class\s*7|সপ্তম/i.test(cleanClass)) cleanClass = "সপ্তম শ্রেণি";
    else if (/class\s*6|ষষ্ঠ/i.test(cleanClass)) cleanClass = "ষষ্ঠ শ্রেণি";
  }

  return {
    category: "academic",
    track: "student",
    route: "/",
    profileClassLabel: cleanClass,
    badge: "ACADEMIC CLASS",
    permPatch: { student: true },
  };
}

export function buildStudentDisplayCourses(profileDoc = {}) {
  const items = [];
  const seenTitles = new Set();
  const seenTracks = new Set();

  const paidList = Array.isArray(profileDoc?.enrolledCourses)
    ? profileDoc.enrolledCourses
    : profileDoc?.approvedCourseTitle
      ? [profileDoc.approvedCourseTitle]
      : [];

  const cls = String(profileDoc?.studentClass || "").trim();

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  paidList.forEach((rawTitle) => {
    let title = String(rawTitle || "").trim();
    if (!title) return;
    if (/full academic course|complete board course/i.test(title)) {
      if (cls && !/full academic|complete board/i.test(cls)) {
        title = cls;
      } else {
        return;
      }
    }
    const key = title.toLowerCase();
    if (seenTitles.has(key)) return;
    seenTitles.add(key);

    const meta = resolveCourseRouteAndPermissions(title, cls);
    seenTracks.add(`${meta.category}:${meta.track}`);
    items.push({
      title,
      route: meta.route,
      profileClassLabel: meta.profileClassLabel || title,
      badge: meta.badge,
      isFree: false,
    });
  });

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  if (cls) {
    const key = cls.toLowerCase();
    const isSchool = isSchoolCollegeClass(cls);
    const clsMeta = resolveCourseRouteAndPermissions(cls, cls);
    const trackSig = `${clsMeta.category}:${clsMeta.track}`;
    const isGeneratedAdmissionLabel = /^admission\s*[—-]/i.test(cls);

    if (
      !seenTitles.has(key) &&
      (isSchool || (!isGeneratedAdmissionLabel && !seenTracks.has(trackSig)))
    ) {
      seenTitles.add(key);
      seenTracks.add(trackSig);
      items.unshift({
        title: cls,
        route: clsMeta.route,
        profileClassLabel: clsMeta.profileClassLabel || cls,
        badge: isSchool ? "🎁 ফ্রি কোর্স (FREE)" : clsMeta.badge,
        isFree: isSchool,
      });
    }
  }

  const permittedClasses = Array.isArray(
    profileDoc?.sectionPermissions?.allowedClasses,
  )
    ? profileDoc.sectionPermissions.allowedClasses
    : [];
  permittedClasses.forEach((pCls) => {
    const cTitle = String(pCls || "").trim();
    if (!cTitle) return;
    const cKey = cTitle.toLowerCase();
    if (seenTitles.has(cKey)) return;
    seenTitles.add(cKey);
    const cMeta = resolveCourseRouteAndPermissions(cTitle, cTitle);
    items.push({
      title: cTitle,
      route: cMeta.route,
      profileClassLabel: cTitle,
      badge: "✓ APPROVED CLASS",
      isFree: false,
    });
  });

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  const jobSectors = new Set(
    Array.isArray(profileDoc?.sectionPermissions?.allowedJobSectors)
      ? profileDoc.sectionPermissions.allowedJobSectors.map((x) =>
          String(x).toLowerCase(),
        )
      : [],
  );
  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  const allAllowedSubsStr = (
    Array.isArray(profileDoc?.allowedSubjects) ? profileDoc.allowedSubjects : []
  )
    .join(" ")
    .toLowerCase();
  if (allAllowedSubsStr.includes("bcs") || profileDoc?.sectionPermissions?.job)
    jobSectors.add("bcs");
  if (allAllowedSubsStr.includes("bank")) jobSectors.add("bank");
  if (allAllowedSubsStr.includes("ntrca")) jobSectors.add("ntrca");
  if (allAllowedSubsStr.includes("primary")) jobSectors.add("primary");

  const _unusedJobSectors = Array.isArray(
    profileDoc?.sectionPermissions?.allowedJobSectors,
  )
    ? profileDoc.sectionPermissions.allowedJobSectors
    : [];

  const jobTitleMap = {
    bcs: "Job — বিসিএস (BCS)",
    bank: "Job — ব্যাংক (Bank)",
    ntrca: "Job — শিক্ষক নিবন্ধন (NTRCA)",
    primary: "Job — প্রাইমারি শিক্ষক (Primary)",
  };

  jobSectors.forEach((sec) => {
    const sKey = String(sec || "").toLowerCase();
    const trackSig = `job:${sKey}`;
    if (jobTitleMap[sKey] && !seenTracks.has(trackSig)) {
      seenTracks.add(trackSig);
      const title = jobTitleMap[sKey];
      const meta = resolveCourseRouteAndPermissions(title, title);
      items.unshift({
        title,
        route: meta.route,
        profileClassLabel: title,
        badge: meta.badge,
        isFree: false,
      });
    }
  });

  const hasSpecificGroup = items.some((it) =>
    /বিজ্ঞান|মানবিক|ব্যবসায়/.test(it.title || ""),
  );
  return hasSpecificGroup
    ? items.filter(
        (it) =>
          !/^একাদশ-দ্বাদশ শ্রেণি \(HSC\)$|^নবম-দশম শ্রেণি \(SSC\)$/.test(
            it.title || "",
          ),
      )
    : items;
}

export function filterSubjectsByActiveCourse(
  subjects = [],
  fallbackClass = "",
  pathname = "",
  search = "",
) {
  let cachedTitle = "";
  try {
    const rawCache = localStorage.getItem("mp_active_course_layout");
    if (rawCache) {
      const parsed = JSON.parse(rawCache);
      cachedTitle = `${parsed?.title || ""} ${parsed?.track || ""} ${parsed?.category || ""}`;
    }
    if (!cachedTitle)
      cachedTitle = localStorage.getItem("medhapulse_student_class") || "";
  } catch {}

  const ctx =
    `${pathname} ${search} ${cachedTitle} ${fallbackClass}`.toLowerCase();

  const matched = subjects.filter((s) => {
    const title = String(s.title || s.name || "")
      .trim()
      .toLowerCase();
    const target = (
      Array.isArray(s.targetClasses)
        ? s.targetClasses.join(" ")
        : String(s.targetClass || "")
    ).toLowerCase();

    if (/medical|মেডিকেল/.test(ctx)) {
      return (
        /^(?:জীববিজ্ঞান|উদ্ভিদ|প্রাণি|রসায়ন|পদার্থ|ইংরেজি|সাধারণ জ্ঞান|biology|chemistry|physics|english|gk)/.test(
          title,
        ) && !/literature|spoken|gramm/.test(title)
      );
    }
    if (/engineering|ইঞ্জিনিয়ারিং|buet|ckruet/.test(ctx)) {
      return /গণিত|রসায়ন|পদার্থ|ইংরেজি|math|chemistry|physics|english/.test(
        title,
      );
    }
    if (/university|বিশ্ববিদ্যালয়|gst|admission|ভর্তি/.test(ctx)) {
      return (
        /university|বিশ্ববিদ্যালয়|admission|ভর্তি/.test(target) ||
        /বাংলা|ইংরেজি|সাধারণ জ্ঞান|পদার্থ|রসায়ন|জীববিজ্ঞান/.test(title)
      );
    }
    if (/bcs|বিসিএস/.test(ctx))
      return /bcs|বিসিএস/.test(target) || /bcs|বিসিএস/.test(title);
    if (/bank|ব্যাংক/.test(ctx))
      return /bank|ব্যাংক/.test(target) || /bank|ব্যাংক/.test(title);
    if (/ntrca|নিবন্ধন/.test(ctx))
      return /ntrca|নিবন্ধন/.test(target) || /ntrca|নিবন্ধন/.test(title);
    if (/primary|প্রাইমারি/.test(ctx))
      return /primary|প্রাইমারি/.test(target) || /primary|প্রাইমারি/.test(title);

    if (/একাদশ|দ্বাদশ|hsc/.test(ctx)) {
      return /একাদশ|দ্বাদশ|hsc/.test(target) && !/admission|job/.test(target);
    }
    if (/নবম|দশম|ssc/.test(ctx)) return /নবম|দশম|ssc/.test(target);
    if (/অষ্টম|8/.test(ctx)) return /অষ্টম|8/.test(target);
    if (/সপ্তম|7/.test(ctx)) return /সপ্তম|7/.test(target);
    if (/ষষ্ঠ|6/.test(ctx)) return /ষষ্ঠ|6/.test(target);
    return true;
  });

  const pool = matched.length > 0 ? matched : subjects;
  const seen = new Set();
  return pool.filter((item) => {
    const k = String(item.title || item.name || "")
      .trim()
      .toLowerCase();
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
