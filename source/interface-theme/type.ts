import type { ReactNode } from "react";

/** A company's look for the interface ; anything left out keeps its plain default. */
export interface InterfaceThemeValues {
  background: string;
  /** Behind cards and panels. */
  surface: string;
  /** Cards, menus, dialogs. */
  surfaceRaised: string;
  text: string;
  /** Labels, hints, secondary text. */
  textSoft: string;
  line: string;
  /** Buttons, links, focus rings, selection. */
  accent: string;
  /** Text on the accent. */
  accentText: string;
  danger: string;
  /** Words on the danger color (a danger button): white unless set; pick one at 4.5:1 or more against `danger`. */
  dangerText: string;
  success: string;
  /** Waiting, late, needs attention. */
  warning: string;
  /** Agreed, not started (a StatusBadge's `info`). */
  info: string;
  /** Given a date (a StatusBadge's `planned`). */
  planned: string;
  /** Being done (a StatusBadge's `progress`). */
  progress: string;
  radius: string;
  smallRadius: string;
  font: string;
  /** Headings. */
  fontDisplay: string;
  /** The height of the site's fixed bar: notifications sit just below it. */
  barHeight: string;
  shadow: string;
  /** Inside a field. */
  fieldBackground: string;
  fieldBorder: string;
  fieldHeight: string;
  /** The ring around a field being typed in (a box-shadow). */
  fieldFocus: string;
  /** Field labels: their size, letter spacing and case (`uppercase`). */
  labelSize: string;
  labelSpacing: string;
  labelCase: string;
  /** Buttons: corners, height, padding, the gap between icon, words and arrow, size, weight, letter spacing, case. */
  buttonRadius: string;
  buttonHeight: string;
  buttonPadding: string;
  buttonGap: string;
  buttonSize: string;
  /** A button's icon (`16px` unless set; a bar sets `14px`, its words' size). */
  buttonIconSize: string;
  buttonWeight: string;
  buttonSpacing: string;
  buttonCase: string;
  /** The weight of the arrow's line after a button's words (`1.8`). */
  buttonArrowWeight: string;
  /** The primary (filled) button: its background (a color or gradient), words, shadow and shadow on hover. */
  primaryBackground: string;
  /** The primary background's size: wider than the button (`220% 100%`), a gradient slides across on hover. */
  primaryBackgroundSize: string;
  primaryText: string;
  primaryShadow: string;
  primaryShadowHover: string;
  /** A light that crosses the primary button on hover (an image, such as a gradient). */
  primaryGlint: string;
  /** The secondary (outlined) button: its edge, and its edge and words on hover. */
  secondaryEdge: string;
  secondaryEdgeHover: string;
  secondaryTextHover: string;
  /** A line under plain buttons that grows on hover (an image, such as a gradient). */
  plainUnderline: string;
  /** Cards: corners, padding, surface (a color or gradient) and edge (an image, such as a gradient). */
  cardRadius: string;
  cardPadding: string;
  cardBackground: string;
  cardEdge: string;
  /** The pointer's light on a card's surface and on its edge (colors). */
  cardLight: string;
  cardEdgeLight: string;
}

export interface InterfaceThemeProperties {
  theme: Partial<InterfaceThemeValues>;
  children: ReactNode;
  className?: string;
}
