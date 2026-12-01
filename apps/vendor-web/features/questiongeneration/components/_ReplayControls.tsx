import type { ReactElement } from "react";
import { Tabs } from "@pte/ui";
import { TYPING_SPEED_ORDER, TYPING_TEXT, type TypingSpeed } from "../typingConstants";

interface ReplayControlsProps {
  speed: TypingSpeed;
  onSpeed: (speed: TypingSpeed) => void;
  locale: "vi" | "en";
}

/** The typing pace of the replay, a switch of 1x, 2x and 3x. */
export const ReplayControls = ({ speed, onSpeed, locale }: ReplayControlsProps): ReactElement => {
  const text = TYPING_TEXT[locale];
  return (
    <div title={text.typingSpeed}>
      <Tabs
        variant="segmented"
        ariaLabel={text.typingSpeed}
        items={TYPING_SPEED_ORDER.map((value) => ({ id: value, label: text[value] }))}
        value={speed}
        onChange={(next) => {
          const picked = TYPING_SPEED_ORDER.find((value) => value === next);
          if (picked) onSpeed(picked);
        }}
      />
    </div>
  );
};
