import type { ReactElement } from "react";
import { RequireAuth } from "@/features/auth/components";
import { ACADEMIC_ROLES } from "@/features/auth/constants";
import { SkillFormulaView } from "@/features/skillformula/components/SkillFormulaView";

interface FormulaPageProps { params: Promise<{ publicId: string }> }
const FormulaPage = async ({ params }: FormulaPageProps): Promise<ReactElement> => {
  const { publicId } = await params;
  return <RequireAuth allowedRoles={ACADEMIC_ROLES}><SkillFormulaView id={publicId} /></RequireAuth>;
};
export default FormulaPage;
