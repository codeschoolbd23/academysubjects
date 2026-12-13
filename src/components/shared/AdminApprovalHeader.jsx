import AdminBannerSlider from "./AdminBannerSlider.jsx";
import AdminHeaderBar from "./AdminHeaderBar";

export default function AdminApprovalHeader() {
  return (
    <>
      <AdminHeaderBar />
      <div className="w-full pt-[24px] bg-amber-200 sm:pt-[20px]">
        <AdminBannerSlider />
      </div>
    </>
  );
}
