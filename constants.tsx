
import { HeadshotStyle, StyleOption } from './types';

export const STYLE_OPTIONS: StyleOption[] = [
  {
    id: HeadshotStyle.CORPORATE,
    name: "Executive Corporate",
    description: "Traditional grey studio backdrop with professional formal attire.",
    icon: "fa-briefcase",
    prompt: "Transform this photo into a professional executive corporate headshot. Use a clean, slightly blurred grey studio backdrop. Ensure the person is wearing a high-quality tailored business suit. Enhance the lighting to mimic professional studio photography while preserving the person's unique facial features and identity."
  },
  {
    id: HeadshotStyle.TECH_OFFICE,
    name: "Modern Tech Office",
    description: "Bright, airy glass office environment with business casual style.",
    icon: "fa-laptop-code",
    prompt: "Edit this photo to look like a modern tech professional headshot. Set the background in a bright, modern glass office with soft bokeh. Change the attire to business casual (e.g., a nice blazer or clean oxford shirt). Use crisp, natural office lighting and ensure a sharp focus on the subject."
  },
  {
    id: HeadshotStyle.OUTDOOR,
    name: "Natural Outdoor",
    description: "Soft golden hour light with a blurred garden or urban park backdrop.",
    icon: "fa-tree",
    prompt: "Convert this into a professional outdoor headshot. Use a soft, beautifully blurred urban park or botanical garden background during golden hour. The person should be wearing elegant smart-casual clothing. Use warm, flattering natural light."
  },
  {
    id: HeadshotStyle.MINIMAL,
    name: "Minimalist Studio",
    description: "Clean off-white background with a focus on high-end portraiture.",
    icon: "fa-user-tie",
    prompt: "Create a minimalist, high-end studio portrait from this image. Use an off-white or cream plain background. The lighting should be dramatic but professional, emphasizing the subject's face. Attire should be simple, high-quality, and neutral in color."
  },
  {
    id: HeadshotStyle.CREATIVE,
    name: "Creative Agency",
    description: "Stylish, textured background with modern architectural elements.",
    icon: "fa-palette",
    prompt: "Reimagine this as a headshot for a creative professional. Use a stylish, textured architectural background like concrete or wood panels. Lighting should be artistic yet professional. Change attire to modern, trendy professional clothing."
  }
];
