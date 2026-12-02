import {
  Network, Database, CodeXml, ShieldCheck, CircuitBoard, Factory, Construction, Cog, Leaf,
  Pickaxe, Stethoscope, HeartPulse, Brain, Smile, Apple, BriefcaseBusiness, Calculator,
  ChartNoAxesCombined, Megaphone, Globe, Scale, Mic, GraduationCap, HandHeart, DraftingCompass,
  Palette, Terminal, Cloud, Headphones, PanelsTopLeft, Bot, CarFront, Zap, Syringe, ChefHat,
  Store, ReceiptText, Truck, Clapperboard, Hotel
} from 'lucide-react';
import type { CSSProperties } from 'react';
import type { CarreraId } from '@/domain/vocational/types';

const symbols = {
  C01: Network,
  C02: Database,
  C03: CodeXml,
  C04: ShieldCheck,
  C05: CircuitBoard,
  C06: Factory,
  C07: Construction,
  C08: Cog,
  C09: Leaf,
  C10: Pickaxe,
  C11: Stethoscope,
  C12: HeartPulse,
  C13: Brain,
  C14: Smile,
  C15: Apple,
  C16: BriefcaseBusiness,
  C17: Calculator,
  C18: ChartNoAxesCombined,
  C19: Megaphone,
  C20: Globe,
  C21: Scale,
  C22: Mic,
  C23: GraduationCap,
  C24: HandHeart,
  C25: DraftingCompass,
  C26: Palette,
  C27: Terminal,
  C28: Cloud,
  C29: Headphones,
  C30: PanelsTopLeft,
  C31: Bot,
  C32: CarFront,
  C33: Zap,
  C34: Syringe,
  C35: ChefHat,
  C36: Store,
  C37: ReceiptText,
  C38: Truck,
  C39: Clapperboard,
  C40: Hotel,
} satisfies Record<CarreraId, typeof Network>;

export function CareerArtwork({ id, variant = 'cover' }: { id: CarreraId; variant?: 'cover' | 'detail' }) {
  const Symbol = symbols[id];
  const index = Number(id.slice(1)) - 1;
  const hue = (index * 137 + 215) % 360;
  return (
    <span
      aria-hidden="true"
      className={`worky-career-artwork worky-career-artwork--${variant}`}
      style={{ '--art-hue': hue, '--art-angle': `${25 + (index % 6) * 21}deg` } as CSSProperties}
    >
      <span className="worky-career-artwork-symbol"><Symbol strokeWidth={1.3} /></span>
    </span>
  );
}
