import { EXTRA_AREA, INITIAL_AREA } from "./constants";
import { getCustomizableFeatures, isExtraIncluded } from "./selectors";
import { LAST_STEP, PERSONALIZATION_STEP } from "./steps";
import type { Catalog, CotizadorState, ExtraSelection, Id, StepNumber } from "./types";

export type CotizadorAction =
  | { type: "selectLine"; lineId: Id }
  | { type: "setArea"; area: number }
  | { type: "selectFeatureOption"; characteristicId: Id; optionId: Id }
  | { type: "toggleExtra"; extraId: Id; checked: boolean }
  | { type: "setExtraArea"; extraId: Id; area: number }
  | { type: "goToStep"; step: number }
  | { type: "goToNextStep" }
  | { type: "goToPreviousStep" }
  | { type: "goToFeature"; index: number }
  | { type: "restore"; state: CotizadorState }
  | { type: "reset" };

export function createInitialState(catalog: Catalog, lineId: Id = catalog.defaultLineId): CotizadorState {
  const initialArea = Math.max(catalog.surfaceConfig.minValue, INITIAL_AREA);

  return {
    step: 1,
    featureIndex: 0,
    lineId,
    area: initialArea,
    upgrades: {},
    extras: Object.fromEntries(
      catalog.extras.map((extra): [Id, ExtraSelection] => [
        extra.id,
        { selected: false, area: EXTRA_AREA.initial },
      ]),
    ),
  };
}

export function cotizadorReducer(
  catalog: Catalog,
  state: CotizadorState,
  action: CotizadorAction,
): CotizadorState {
  switch (action.type) {
    case "selectLine":
      return {
        ...state,
        lineId: action.lineId,
        featureIndex: 0,
        // Las mejoras dependen de la línea: se descartan al cambiarla.
        upgrades: {},
        extras: deselectIncludedExtras(catalog, action.lineId, state.extras),
      };

    case "setArea":
      return { ...state, area: Math.max(catalog.surfaceConfig.minValue, action.area) };

    case "selectFeatureOption": {
      const feature = getCustomizableFeatures(catalog, state.lineId).find(
        (candidate) => candidate.characteristic.id === action.characteristicId,
      );
      if (!feature) return state;

      const upgrades = { ...state.upgrades };
      if (action.optionId === feature.option.id) {
        // Volver a la opción de serie = sin mejora.
        delete upgrades[action.characteristicId];
      } else {
        upgrades[action.characteristicId] = action.optionId;
      }
      return { ...state, upgrades };
    }

    case "toggleExtra":
      if (isExtraIncluded(catalog, state.lineId, action.extraId)) return state;
      return updateExtra(state, action.extraId, { selected: action.checked });

    case "setExtraArea":
      return updateExtra(state, action.extraId, {
        area: Math.max(EXTRA_AREA.min, action.area || EXTRA_AREA.initial),
      });

    case "goToStep":
      return moveToStep(state, action.step, 0);

    case "goToNextStep":
      if (state.step === PERSONALIZATION_STEP && state.featureIndex < lastFeatureIndex(catalog, state.lineId)) {
        return { ...state, featureIndex: state.featureIndex + 1 };
      }
      return moveToStep(state, state.step + 1, 0);

    case "goToPreviousStep": {
      if (state.step === PERSONALIZATION_STEP && state.featureIndex > 0) {
        return { ...state, featureIndex: state.featureIndex - 1 };
      }
      // Al retroceder hacia Personalización se aterriza en su última característica.
      const previous = state.step - 1;
      return moveToStep(state, previous, previous === PERSONALIZATION_STEP ? lastFeatureIndex(catalog, state.lineId) : 0);
    }

    case "goToFeature":
      return {
        ...state,
        featureIndex: Math.min(Math.max(action.index, 0), lastFeatureIndex(catalog, state.lineId)),
      };

    case "restore":
      return restoreState(catalog, action.state);

    case "reset":
      return createInitialState(catalog);
  }
}

/**
 * Reemplaza el estado por el que venía guardado en `/consulta`. Los pasos se re-acotan al
 * rango real porque un catálogo puede haber cambiado entre una sesión y otra, y `initial`
 * garantiza que todo extra nuevo del catálogo exista con sus valores por defecto.
 */
function restoreState(catalog: Catalog, state: CotizadorState): CotizadorState {
  const initial = createInitialState(catalog);
  const step = Math.min(Math.max(state.step, 1), LAST_STEP) as StepNumber;

  return {
    ...initial,
    ...state,
    step,
    featureIndex: Math.min(state.featureIndex, lastFeatureIndex(catalog, state.lineId)),
    // Los extras que se hayan agregado al catálogo desde que se guardó entran con sus valores
    // por defecto; los que ya no existen quedan como claves sueltas, y el pricing las ignora.
    extras: { ...initial.extras, ...state.extras },
  };
}

function moveToStep(state: CotizadorState, step: number, featureIndex: number): CotizadorState {
  if (step < 1 || step > LAST_STEP) return state;
  return { ...state, step: step as StepNumber, featureIndex };
}

function lastFeatureIndex(catalog: Catalog, lineId: Id): number {
  return Math.max(0, getCustomizableFeatures(catalog, lineId).length - 1);
}

function updateExtra(state: CotizadorState, extraId: Id, changes: Partial<ExtraSelection>): CotizadorState {
  return {
    ...state,
    extras: { ...state.extras, [extraId]: { ...state.extras[extraId], ...changes } },
  };
}

function deselectIncludedExtras(
  catalog: Catalog,
  lineId: Id,
  extras: CotizadorState["extras"],
): CotizadorState["extras"] {
  return Object.fromEntries(
    Object.entries(extras).map(([extraId, selection]) => [
      extraId,
      isExtraIncluded(catalog, lineId, extraId) ? { ...selection, selected: false } : selection,
    ]),
  );
}
