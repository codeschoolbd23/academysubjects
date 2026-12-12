import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import JobNavbar from "../../features/job/JobNavbar";
import Footer from "../../components/shared/Footer";

export default function JobCircularsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [circulars, setCirculars] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubCirc = () => {};
    unsubCirc = onSnapshot(
        collection(db, "jobCirculars"),
        (snap) => {
          setCirculars(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          setLoading(false);
        },
        () => setLoading(false),
      );
    return () => { unsubCirc(); };
  }, [navigate]);

  const filteredCirculars = circulars.filter((c) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return [c.title, c.organization, c.description, c.postName].some((v) =>
      String(v || "").toLowerCase().includes(q)
    );
  });

  const openApplyLink = (circ) => {
    const url = circ.applyUrl || circ.link || circ.url || "";
    if (!url) return;
    navigate(
      `/external?doc=medhapulse-${encodeURIComponent(String(circ.title || "circular").trim().replace(/\s+/g, "-"))}`,
      { state: { url, title: circ.title } }
    );
  };

  return (
    <div className="flex min-h-[100dvh] w-full flex-col  text-left font-sans rounded-none shadow-none border-0 bg-transparent">
      <main className="w-full max-w-full flex-1 space-y-0.5.5 sm: m-0 p-0.5 bg-transparent">
        <div className="w-full -4 -[#000080]/20 -red-600 p-2 sm:p-2 space-y-0.5.5 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
          <div className="flex flex-col justify-between gap-0.5.5 pb-3 sm:flex-row sm:items-center rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
            <h1 style={{ fontSize: "19px", lineHeight: "1.3", margin: 0 }} className="font-semibold ">
              📢 সাম্প্রতিক চাকরির সার্কুলার ({filteredCirculars.length}টি)
            </h1>

            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="প্রতিষ্ঠান বা পদের নাম লিখে খুঁজুন..." className="w-full -200  px-3.5 py-2 text-xs font-bold  -[#000080] focus:outline-none sm:w-64" />
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs font-semibold  rounded-none shadow-none border-0 bg-transparent">সার্কুলার লোড হচ্ছে...</div>
          ) : filteredCirculars.length === 0 ? (
            <p className="py-2 text-center text-xs font-bold ">এখনো কোনো সার্কুলার যুক্ত করা হয়নি।</p>
          ) : (
            <div className="grid grid-cols-1 gap-0.5.5 md:grid-cols-2 rounded-none shadow-none border-0 bg-transparent">
              {filteredCirculars.map((circ) => {
                const applyUrl = circ.applyUrl || circ.link || circ.url || "";
                return (
                  <div key={circ.id} className="flex flex-col justify-between gap-0.5.5 -[1.5px] -[#000080]/15 -red-600 p-2 transition hover:-[#000080] hover: -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 transition-all bg-transparent">
                    <div className="space-y-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                      <div className="flex items-start justify-between gap-0.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                        <h3 className="text-sm font-semibold  sm:text-base">{circ.title}</h3>
                        {circ.deadline && (
                          <span className="shrink-0 -200  px-2 py-0.5 text-[10px] font-semibold ">শেষ: {circ.deadline}</span>
                        )}
                      </div>
                      {circ.organization && (
                        <span className="inline-block  px-2 py-0.5 text-[10px] font-semibold ">{circ.organization}</span>
                      )}
                      {circ.description && (
                        <p className="line-clamp-3 text-xs font-medium  leading-relaxed">{circ.description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-0.5 pt-0 mt-0.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                      <button type="button" onClick={() => navigate(`/job/circular/${circ.id}`)} className="cursor-pointer text-xs font-semibold  hover:underline">
                        • বিস্তারিত পড়ুন
                      </button>

                      {applyUrl && (
                        <button type="button" onClick={() => openApplyLink(circ)} className="cursor-pointer bg-linear-to-r   px-3.5 py-1.5 text-xs font-semibold  transition ">
                          🌐 আবেদন / লিংক →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
