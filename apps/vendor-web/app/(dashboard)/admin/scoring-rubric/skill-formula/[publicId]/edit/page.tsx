import type { ReactElement } from "react";
import { RequireAuth } from "@/features/auth/components";
import { ACADEMIC_ROLES } from "@/features/auth/constants";
import { SkillFormulaEditView } from "@/features/skillformula/components/SkillFormulaEditView";

interface FormulaEditPageProps { params: Promise<{ publicId: string }> }
const FormulaEditPage = async ({ params }: FormulaEditPageProps): Promise<ReactElement> => {
  const { publicId } = await params;
  return (
    <RequireAuth allowedRoles={ACADEMIC_ROLES}>
      <SkillFormulaEditView id={publicId} />
    </RequireAuth>
  );
};
export default FormulaEditPage;
