export function normalizeGroup(rawClass = "", sector = "") {
  const s = String(sector || "").toLowerCase();
  const c = String(rawClass || "")
    .toLowerCase()
    .trim();

  if (
    s.includes("job") ||
    c.includes("job") ||
    c.includes("bcs") ||
    c.includes("bank") ||
    c.includes("primary") ||
    c.includes("ntrca") ||
    c.includes("জব") ||
    c.includes("বিসিএস")
  ) {
    return { key: "job", label: "জব ও বিসিএস লিডারবোর্ড" };
  }
  if (
    s.includes("admission") ||
    c.includes("admission") ||
    c.includes("ভর্তি")
  ) {
    return { key: "admission", label: "ভর্তি পরীক্ষা লিডারবোর্ড" };
  }
  if (
    c.includes("একাদশ") ||
    c.includes("দ্বাদশ") ||
    c.includes("11") ||
    c.includes("12") ||
    c.includes("hsc")
  ) {
    return { key: "class-11-12", label: "একাদশ-দ্বাদশ শ্রেণি লিডারবোর্ড" };
  }
  if (
    c.includes("নবম") ||
    c.includes("দশম") ||
    c.includes("9") ||
    c.includes("10") ||
    c.includes("ssc")
  ) {
    return { key: "class-9-10", label: "নবম-দশম শ্রেণি লিডারবোর্ড" };
  }
  if (c.includes("অষ্টম") || c.includes("8"))
    return { key: "class-8", label: "অষ্টম শ্রেণি লিডারবোর্ড" };
  if (c.includes("সপ্তম") || c.includes("7"))
    return { key: "class-7", label: "সপ্তম শ্রেণি লিডারবোর্ড" };
  if (c.includes("ষষ্ঠ") || c.includes("6"))
    return { key: "class-6", label: "ষষ্ঠ শ্রেণি লিডারবোর্ড" };
  return { key: "class-9-10", label: "নবম-দশম শ্রেণি লিডারবোর্ড" };
}
