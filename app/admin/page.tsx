import { notFound, redirect } from "next/navigation";
import { adminOrigin } from "@/lib/get-tours";

export const dynamic = "force-dynamic";

export default function PackageAdmin() {
  const origin = adminOrigin();
  if (!origin) notFound();
  redirect(origin);
}
