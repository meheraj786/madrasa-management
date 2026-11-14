import { AdminShell } from "@/components/admin-shell";
import { HostelRoomForm } from "@/components/hostel-room-form";

export default function NewHostelRoomRoute() {
  return (
    <AdminShell
      title="নতুন হোস্টেল কক্ষ"
      description="কক্ষ নম্বর, তলা ও শয্যা ধারণক্ষমতা নথিভুক্ত করুন।"
    >
      <HostelRoomForm />
    </AdminShell>
  );
}
