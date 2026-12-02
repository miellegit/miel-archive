/**
 * MIEL — Heykel Dossier Verileri (3D formlara bağlı içerik)
 */
import { SCULPTURES } from "../config.js";

export const INITIAL_NOTES = SCULPTURES.map((item) => ({
  id: item.id,
  index: item.index,
  planetName: item.name,
  subtitle: item.subtitle,
  shortCoords: item.shortCoords,
  footnote: item.footnote,
  category: item.category,
  coords: item.coords,
  accentColor: item.accentColor,
  accentRgb: item.accentRgb,
  accentGradient: item.accentGradient,
  glowTint: item.glowTint,
  colors: item.colors,
  title: item.title,
  date: item.date,
  specs: item.specs,
  quote: item.quote,
  body: item.body
}));
