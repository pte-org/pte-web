import type { ReactElement } from "react";
import { RequireAuth } from "@/features/auth/components";
import { ACADEMIC_ROLES } from "@/features/auth/constants";
import { SkillFormulaEditor } from "@/features/skillformula/components/SkillFormulaEditor";

const NewFormulaPage = (): ReactElement => (
  <RequireAuth allowedRoles={ACADEMIC_ROLES}><SkillFormulaEditor /></RequireAuth>
);
export default NewFormulaPage;
