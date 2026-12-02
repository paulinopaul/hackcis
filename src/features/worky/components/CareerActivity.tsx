'use client';

import { useState } from 'react';
import type { CareerActivityKind } from './careerActivities';
import { activities, getBusinessFeedback, normalizeBusinessAllocation } from './careerActivities';

export function CareerActivity({
  kind,
  onReturnToScene,
}: {
  kind: CareerActivityKind;
  onReturnToScene: () => void;
}) {
  const activity = activities[kind];
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState<number[]>([]);
  const [materials, setMaterials] = useState(55);
  const [promotion, setPromotion] = useState(20);
  const allocation = normalizeBusinessAllocation(materials, promotion);
  const complete = step === activity.steps.length;
  const currentStep = activity.steps[step];

  function choose(index: number) {
    setChoices((current) => [...current, index]);
    setStep((current) => current + 1);
  }

  function reset() {
    setChoices([]);
    setStep(0);
    setMaterials(55);
    setPromotion(20);
  }

  return (
    <section className="worky-career-activity" aria-labelledby="worky-activity-title">
      <button
        className="worky-activity-toggle"
        aria-expanded={isOpen}
        aria-controls="worky-activity-content"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span>
          <strong id="worky-activity-title">{activity.title}</strong>
          <small>Actividad educativa · 3 pasos · sin puntaje</small>
        </span>
        <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
      </button>
      {isOpen && (
        <div id="worky-activity-content" className="worky-activity-content">
          <p>{activity.intro}</p>
          <div className="worky-activity-progress">
            <span>Paso {Math.min(step + 1, activity.steps.length)} de {activity.steps.length}</span>
            <div
              role="progressbar"
              aria-label="Progreso de la actividad"
              aria-valuemin={0}
              aria-valuemax={activity.steps.length}
              aria-valuenow={step}
            >
              <i style={{ width: `${(step / activity.steps.length) * 100}%` }} />
            </div>
          </div>
          {!complete && currentStep && (
            <div className="worky-activity-step">
              <h3>{currentStep.prompt}</h3>
              {kind === 'business' && step === 0 && (
                <div className="worky-budget-controls">
                  <label>
                    Materiales · {allocation.materials}%
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={allocation.materials}
                      onChange={(event) => {
                        const nextMaterials = Number(event.target.value);
                        setMaterials(nextMaterials);
                        setPromotion((current) => Math.min(current, 100 - nextMaterials));
                      }}
                    />
                  </label>
                  <label>
                    Difusión · {allocation.promotion}%
                    <input
                      type="range"
                      min="0"
                      max={100 - allocation.materials}
                      value={allocation.promotion}
                      onChange={(event) => setPromotion(Number(event.target.value))}
                    />
                  </label>
                  <p>Reserva para imprevistos · {allocation.reserve}%</p>
                  <p role="status">Distribución del presupuesto ficticio de S/ 100.</p>
                </div>
              )}
              <div className="worky-activity-options">
                {currentStep.choices.map(({ label }, index) => (
                  <button
                    key={label}
                    className="worky-button worky-button-glass"
                    onClick={() => choose(index)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {complete && (
            <div className="worky-activity-feedback" aria-live="polite">
              <h3>Lo que descubriste</h3>
              {activity.steps.map((activityStep, index) => {
                const choice = activityStep.choices[choices[index]];
                return (
                  <p key={activityStep.prompt}>
                    <b>{activityStep.prompt}</b>
                    <span>{choice.feedback}</span>
                  </p>
                );
              })}
              {kind === 'business' && (
                <p>
                  <b>Tu distribución:</b>
                  <span>
                    Materiales {allocation.materials}%, difusión {allocation.promotion}% y reserva {allocation.reserve}%.
                    {' '}{getBusinessFeedback(allocation)}
                  </span>
                </p>
              )}
              <p>{activity.reflection}</p>
              <div className="worky-actions">
                <button className="worky-button worky-button-glass" onClick={reset}>Probar de nuevo</button>
                <button className="worky-button worky-button-primary" onClick={onReturnToScene}>Volver al escenario</button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
