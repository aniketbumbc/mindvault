import { WorkHome } from "@/components/home/WorkHome";
import { WorkspaceHome } from "@/components/home/WorkspaceHome";
import { PersonalHome } from "@/components/personal/PersonalHome";
import { personalHome } from "@/lib/mock-data";

export default function HomePage() {
  return <WorkspaceHome work={<WorkHome />} personal={<PersonalHome data={personalHome} />} />;
}
