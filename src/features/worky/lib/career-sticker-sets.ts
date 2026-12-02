import {
  Apple, Binary, BookOpen, Brain, BriefcaseBusiness, Building2, Calculator, Camera,
  Carrot, ChartNoAxesCombined, ChartScatter, ChefHat, CircuitBoard, Coins, Compass,
  CookingPot, Database, DraftingCompass, Droplet, Film, Gauge, Gem, GraduationCap,
  HandHeart, Handshake, HeartPulse, Leaf, Luggage, MapPin, MessageCircle, Mic, Mountain,
  Network, Palette, Pencil, PenTool, Pickaxe, Ruler, Server, Settings, Shapes, Smile,
  Sparkles, Sprout, Stethoscope, Terminal, Wrench, type LucideIcon,
} from 'lucide-react';

export type CareerStickerSet =
  | 'radar' | 'imprint' | 'pulse' | 'drafting' | 'topology'
  | 'systems' | 'data' | 'mechanical' | 'environment' | 'mining'
  | 'care' | 'psychology' | 'dental' | 'nutrition' | 'finance' | 'business'
  | 'media' | 'education' | 'architecture' | 'design' | 'culinary' | 'travel';

export type CareerStickerPlacement = 'hero' | 'calm' | 'story' | 'study' | 'close';

export const STICKER_CUTS = {
  patch: 'M24 9h22q9 0 9 9v23L43 55H18q-9 0-9-9V22Z',
  medallion: 'M32 7c13 0 24 9 25 23 1 14-9 26-22 27C21 58 8 48 7 34 6 20 18 8 32 7Z',
  ticket: 'M14 12h36q6 0 6 6v8a6 6 0 0 0 0 12v8q0 6-6 6H14q-6 0-6-6v-8a6 6 0 0 0 0-12v-8q0-6 6-6Z',
  label: 'M10 17h40l8 8v17q0 5-5 5H10q-4 0-4-4V21q0-4 4-4Z',
};

export type StickerMotif =
  | { id: string; shape: string; detail: string }
  | { id: string; shape: string; icon: LucideIcon }
  | { id: string; label: string }
  | { id: 'editorial-seal'; seal: string };

export type StickerMotifs = readonly [
  StickerMotif, StickerMotif, StickerMotif, StickerMotif?, StickerMotif?,
];

type CategoryMotif = readonly [id: string, art: LucideIcon | string];

function category(lead: CategoryMotif, detail: CategoryMotif, accent: CategoryMotif): StickerMotifs {
  function cut([id, art]: CategoryMotif, shape: string): StickerMotif {
    return typeof art === 'string' ? { id, shape, detail: art } : { id, shape, icon: art };
  }

  return [
    cut(lead, STICKER_CUTS.patch),
    cut(detail, STICKER_CUTS.medallion),
    cut(accent, STICKER_CUTS.ticket),
  ];
}

type CategorySet = Exclude<CareerStickerSet, 'radar' | 'imprint' | 'pulse' | 'drafting' | 'topology'>;

export const CATEGORY_STICKERS = {
  systems: category(['server', Server], ['circuit-board', CircuitBoard], ['terminal', Terminal]),
  data: category(['database', Database], ['scatter-chart', ChartScatter], ['binary', Binary]),
  mechanical: category(['gear', Settings], ['wrench', Wrench], ['gauge', Gauge]),
  environment: category(['leaf', Leaf], ['water', Droplet], ['sprout', Sprout]),
  mining: category(['pickaxe', Pickaxe], ['gem', Gem], ['mountain', Mountain]),
  care: category(['first-aid', 'M17 25h30v21H17Zm10 0v-7h10v7m-5 4v13m-6-6h12'], ['heart-pulse', HeartPulse], ['stethoscope', Stethoscope]),
  psychology: category(['brain', Brain], ['dialogue', MessageCircle], ['heart-hand', HandHeart]),
  dental: category(['tooth', 'M32 21c-13-7-18 3-14 12l5 13q2 5 4 0l2-9q3-4 6 0l2 9q2 5 4 0l5-13c4-9-1-19-14-12Zm-5 2 5 2'], ['sparkles', Sparkles], ['smile', Smile]),
  nutrition: category(['apple', Apple], ['carrot', Carrot], ['balanced-plate', 'M45 32a13 13 0 1 1-26 0 13 13 0 0 1 26 0Zm-13-9v18m0-9h9']),
  finance: category(['calculator', Calculator], ['coins', Coins], ['growth-chart', ChartNoAxesCombined]),
  business: category(['briefcase', BriefcaseBusiness], ['handshake', Handshake], ['org-chart', Network]),
  media: category(['camera', Camera], ['microphone', Mic], ['film', Film]),
  education: category(['graduation-cap', GraduationCap], ['open-book', BookOpen], ['pencil', Pencil]),
  architecture: category(['blueprint', DraftingCompass], ['ruler', Ruler], ['building', Building2]),
  design: category(['palette', Palette], ['pen-tool', PenTool], ['shapes', Shapes]),
  culinary: category(['chef-hat', ChefHat], ['cooking-pot', CookingPot], ['whisk', 'm22 44 11-12m-12 10-3 4 4 3 4-5Zm11-10c-6-5 1-18 12-16 7 9-4 21-12 16Zm0 0 9-12m-9 12 5-11m-5 11 11-7']),
  travel: category(['compass', Compass], ['suitcase', Luggage], ['map-pin', MapPin]),
} satisfies Record<CategorySet, StickerMotifs>;
