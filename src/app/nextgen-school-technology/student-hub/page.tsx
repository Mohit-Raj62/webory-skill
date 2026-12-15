import { permanentRedirect } from "next/navigation";

export default function LegacySchoolRedirectPage() {
  permanentRedirect("/kenza/student-hub");
}
