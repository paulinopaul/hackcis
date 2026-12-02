import { describe, expect, it } from 'vitest';
import {
  getBusinessFeedback,
  getCareerActivityKind,
  normalizeBusinessAllocation,
} from './careerActivities';

describe('career activity selection', () => {
  it('offers career-specific activities for technology, business, engineering and architecture', () => {
    expect(getCareerActivityKind('Tecnología', 'C01')).toBe('technology');
    expect(getCareerActivityKind('Negocios', 'C10')).toBe('business');
    expect(getCareerActivityKind('Ingeniería', 'C05')).toBe('architecture');
    expect(getCareerActivityKind('Arte y diseño', 'C25')).toBe('architecture');
    expect(getCareerActivityKind('Salud', 'C03')).toBeNull();
  });
});

describe('business activity budget', () => {
  it('keeps the allocation within 100 percent when one slider exceeds the remaining amount', () => {
    expect(normalizeBusinessAllocation(80, 50)).toEqual({
      materials: 80,
      promotion: 20,
      reserve: 0,
    });
  });

  it('normalizes out-of-range values and gives educational feedback', () => {
    const allocation = normalizeBusinessAllocation(-5, 120);
    expect(allocation).toEqual({ materials: 0, promotion: 100, reserve: 0 });
    expect(getBusinessFeedback(allocation)).toContain('suficiente');
  });
});
