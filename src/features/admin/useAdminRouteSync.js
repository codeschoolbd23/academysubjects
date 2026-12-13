import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const ROUTE_TAB_MAP = {
  "/admin": "quizzes",
  "/admin/quizzes": "quizzes",
  "/admin/circulars": "circulars",
  "/admin/results": "results",
  "/admin/students": "students",
  "/admin/messages": "messages",
  "/admin/payments": "payments",
  "/admin/pdfs": "pdfs",
  "/admin/videos": "videos",
  "/admin/books": "books",
};

const MODAL_PAGE_ROUTES = [
  "/admin/add-subject",
  "/admin/add-chapter",
  "/admin/edit-subject",
  "/admin/edit-chapter",
  "/admin/answer-review",
];

export function useAdminRouteSync({
  setActiveTab,
  setResultStudentQuery,
  setShowSubjectModal,
  setShowQuizModal,
  editingSubject,
  editingQuizBank,
  selectedResultForReview,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const isModalPageRoute = MODAL_PAGE_ROUTES.includes(location.pathname);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const stuParam = params.get("uid") || params.get("student");

    if (stuParam) {
      setActiveTab("results");
      setResultStudentQuery(stuParam);
    } else if (ROUTE_TAB_MAP[location.pathname]) {
      setActiveTab(ROUTE_TAB_MAP[location.pathname]);
    }

    setShowSubjectModal(location.pathname === "/admin/add-subject");
    setShowQuizModal(location.pathname === "/admin/add-chapter");
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (editingSubject && location.pathname !== "/admin/edit-subject") {
      navigate("/admin/edit-subject");
    }
  }, [editingSubject]);

  useEffect(() => {
    if (editingQuizBank && location.pathname !== "/admin/edit-chapter") {
      navigate("/admin/edit-chapter");
    }
  }, [editingQuizBank]);

  useEffect(() => {
    if (
      selectedResultForReview &&
      location.pathname !== "/admin/answer-review"
    ) {
      navigate("/admin/answer-review");
    }
  }, [selectedResultForReview]);

  return { location, navigate, isModalPageRoute };
}
