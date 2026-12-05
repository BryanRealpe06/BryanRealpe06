import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Fuente Inter empaquetada en public/fonts (no depende de internet al renderizar)
export const fontFamily = 'Inter';
const FONT_FILES: [string, string, string][] = [
  ['Regular', '400', 'normal'], ['Medium', '500', 'normal'], ['SemiBold', '600', 'normal'],
  ['Bold', '700', 'normal'], ['ExtraBold', '800', 'normal'], ['Black', '900', 'normal'],
  ['SemiBoldItalic', '600', 'italic'], ['BoldItalic', '700', 'italic'],
  ['ExtraBoldItalic', '800', 'italic'], ['BlackItalic', '900', 'italic'],
];
FONT_FILES.forEach(([file, weight, style]) =>
  loadFont({family: fontFamily, url: staticFile(`fonts/Inter-${file}.otf`), weight, style}),
);

// Emojis a color (para el reel estilo creador de contenido)
export const emojiFamily = 'Noto Color Emoji';
loadFont({family: emojiFamily, url: staticFile('fonts/NotoColorEmoji.ttf'), weight: '400'});
