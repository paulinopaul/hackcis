import React from 'react';
import type { FichaCarrera } from '@/ai/schemas';

/**
 * "Datos oficiales a la mano": the CSV-sourced ficha rendered as fixed rows.
 *
 * Pure presentational. Every optional field degrades silently: a row is only
 * rendered when the ficha actually carries that data, so the panel never shows
 * empty labels or invented values.
 */
export function OfficialFichaCards({
  ficha,
  variant = 'full',
  showHeading = true,
}: {
  ficha: FichaCarrera;
  variant?: 'compact' | 'full';
  /** The compact chat already labels the block in its own summary. */
  showHeading?: boolean;
}) {
  const gastosExtra = ficha.gastosExtra ?? [];
  const cursosRelacionados = ficha.cursosRelacionados ?? [];
  const temasClave = ficha.temasClave ?? [];

  return (
    <div className={`worky-official-ficha-cards ${variant === 'compact' ? 'is-compact' : ''}`}>
      {showHeading && <p className="worky-eyebrow">Datos oficiales a la mano</p>}
      <h3>{ficha.nombre}</h3>
      <dl className="worky-official-ficha-rows">
        <div className="worky-official-ficha-row">
          <dt>Duración</dt>
          <dd>{ficha.duracionAnios} años · {ficha.tipo}</dd>
        </div>
        <div className="worky-official-ficha-row">
          <dt>Pensión mensual</dt>
          <dd>{ficha.pensionTexto}</dd>
        </div>
        {(gastosExtra.length > 0 || ficha.requisitos.length > 0) && (
          <div className="worky-official-ficha-row">
            <dt>Gastos extra / requisitos</dt>
            <dd>
              {/* Requirements always matter to the family, even with no extra cost. */}
              {[...gastosExtra, ...ficha.requisitos].join(' · ')}
            </dd>
          </div>
        )}
        {cursosRelacionados.length > 0 && (
          <div className="worky-official-ficha-row">
            <dt>Materias del colegio</dt>
            <dd>{cursosRelacionados.join(' · ')}</dd>
          </div>
        )}
        {temasClave.length > 0 && (
          <div className="worky-official-ficha-row">
            <dt>Temas clave</dt>
            <dd>{temasClave.join(' · ')}</dd>
          </div>
        )}
        <div className="worky-official-ficha-row">
          <dt>Salidas laborales</dt>
          <dd>{ficha.salidasLaborales.join(' · ')}</dd>
        </div>
      </dl>
    </div>
  );
}
