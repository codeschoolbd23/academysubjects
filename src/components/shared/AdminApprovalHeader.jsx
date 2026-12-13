import AdminBannerSlider from "./AdminBannerSlider.jsx";
import AdminHeaderBar from "./AdminHeaderBar";
export default function AdminApprovalHeader() {
  return (
    <>
      <AdminHeaderBar />
      <div className="w-full pt-[92px] sm:pt-[96px]">
        <AdminBannerSlider />
      </div>
    </>
  );
}
