/**
 * Per-portfolio page designs. "classic" is the original Folonest layout;
 * "studio" is the bolder, more interactive layout: soft off-white (or deep
 * navy in dark mode) with contrast bands, display type, a skills marquee,
 * project rail, pricing, process stepper, FAQ and an ID badge.
 *
 * Stored on Profile.design. Null or unknown values fall back to classic, so
 * existing portfolios never change unless their owner opts in.
 */

export type DesignKey = "classic" | "studio";

export type DesignPreset = {
  key: DesignKey;
  label: string;
  description: string;
};

export const DESIGNS: DesignPreset[] = [
  {
    key: "classic",
    label: "Classic",
    description: "Clean and minimal. The original layout.",
  },
  {
    key: "studio",
    label: "Studio",
    description:
      "Bold type, motion and interactive sections: project rail, pricing, process and FAQ.",
  },
];

export function resolveDesign(design: string | null | undefined): DesignKey {
  return design === "studio" ? "studio" : "classic";
}
