import AdminHeaderBar from "./AdminHeaderBar";

export default function AdminApprovalHeader() {
  return (
    <>
      <AdminHeaderBar />
      <div className="approval-header-spacer h-[52px] w-full shrink-0" aria-hidden="true" />
    </>
  );
}
