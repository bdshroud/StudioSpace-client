import { redirect } from "next/navigation";

export default function LegacyJobsRedirectPage() {
  redirect("/dashboard/studios");
}
