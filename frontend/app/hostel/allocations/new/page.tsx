import { AdminShell } from "@/components/admin-shell";
import { HostelAllocationForm } from "@/components/hostel-allocation-form";

export default function NewHostelAllocationRoute() {
  return (
    <AdminShell
      title="নতুন আবাসিক বরাদ্দ"
      description="সক্রিয় শিক্ষার্থী ও খালি কক্ষ বেছে আবাসন বরাদ্দ করুন।"
    >
      <HostelAllocationForm />
    </AdminShell>
  );
}
