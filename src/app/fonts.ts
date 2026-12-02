import {
  IBM_Plex_Mono,
  JetBrains_Mono,
  Lora,
  Nunito_Sans,
  Orbitron,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Space_Grotesk,
  Syne,
  VT323,
} from 'next/font/google';

/**
 * Expressive type for the career pages. Every family is self-hosted at build
 * time by `next/font/google`, so no career page waits on a network font at
 * runtime. `career-worlds.ts` only names the variables below, which keeps it a
 * pure module the tests can import without the Next font loader.
 */

const syne = Syne({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-syne',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
});

const orbitron = Orbitron({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-orbitron',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
});

const nunito = Nunito_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-nunito',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains',
});

const vt323 = VT323({
  subsets: ['latin'],
  display: 'swap',
  weight: '400',
  variable: '--font-vt323',
});

const lora = Lora({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-lora',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '700'],
  variable: '--font-ibm-plex-mono',
});

/** Applied once on `<html>` so every career brand can pick its faces. */
export const expressiveFontClassName = [
  syne.variable,
  spaceGrotesk.variable,
  orbitron.variable,
  playfair.variable,
  jakarta.variable,
  nunito.variable,
  jetbrains.variable,
  vt323.variable,
  lora.variable,
  ibmPlexMono.variable,
].join(' ');
