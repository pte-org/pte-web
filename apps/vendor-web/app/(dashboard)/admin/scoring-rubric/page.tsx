import { RequireAuth } from "@/features/auth/components";
import { ACADEMIC_ROLES } from "@/features/auth/constants";
import { RubricVersionListView } from "@/features/scoringrubric/components/RubricVersionListView";
import { CriteriaTabs } from "@/features/skillformula/components/CriteriaTabs";
import { SkillFormulaListView } from "@/features/skillformula/components/SkillFormulaListView";

export default function ScoringRubricPage() {
  return (
    <RequireAuth allowedRoles={ACADEMIC_ROLES}>
      <CriteriaTabs itemCriteria={<RubricVersionListView />} skillScale={<SkillFormulaListView />} />
    </RequireAuth>
  );
}
