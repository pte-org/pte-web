import type { ReactElement } from "react";
import { SlidersHorizontalIcon } from "@pte/ui";
import { TRAIT_ICONS } from "../constants";

interface TraitIconProps {
  traitKey: string;
}

export const TraitIcon = ({ traitKey }: TraitIconProps): ReactElement => {
  const criterionIcon = Object.hasOwn(TRAIT_ICONS, traitKey) ? TRAIT_ICONS[traitKey] : undefined;
  const Icon = criterionIcon ?? SlidersHorizontalIcon;
  return <Icon className="size-5" />;
};
