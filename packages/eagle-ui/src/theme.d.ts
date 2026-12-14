type Tone = { fill: string; line: string; ink: string };
type Colours = {
  color: { bg: string; bgDeep: string; surface: string; surfaceHover: string; line: string; lineHi: string; ink: string; ink2: string; ink3: string;
    accent: string; accentInk: string; accentHi: string; accentText: string; accentSubtle: string; link: string; focus: string; error: string; success: string; warning: string; scrim: string };
  tone: Record<"gray" | "blue" | "green" | "red" | "teal" | "purple" | "pink", Tone>;
  geist: Record<string, string>;
};
/** Clear sky (Radix slate + cyan). The top-level colours are the dark theme; themes.light has the same shape. */
export declare const theme: Colours & {
  name: string;
  themes: { dark: Colours; light: Colours };
  space: { xxs: number; xs: number; sm: number; md: number; lg: number; xl: number; xxl: number; gutter: number };
  radius: { control: number; card: number; sheet: number; pill: number };
  font: { sans: string; mono: string; size: { xs: number; sm: number; md: number; lg: number; xl: number; xxl: number; figure: number }; weight: { body: "400"; strong: "500"; title: "600" } };
  control: { sm: number; md: number; lg: number };
};
export default theme;
