import { AdminShell } from "@/components/admin-shell";
import { HostelPage } from "@/components/hostel-page";

export default function HostelRoute() {
  return (
    <AdminShell
      title="আবাসিক ও হোস্টেল ব্যবস্থাপনা"
      description="কক্ষের ধারণক্ষমতা, আবাসিক বরাদ্দ এবং খালি শয্যা পরিচালনা করুন।"
    >
      <HostelPage />
    </AdminShell>
  );
}
