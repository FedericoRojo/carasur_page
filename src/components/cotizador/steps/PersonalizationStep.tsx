"use client";

import { SectionHeader } from "@/components/ui/SectionHeader";
import { getCustomizableFeatures, getFeatureOptions, getStandardEquipment } from "@/lib/cotizador/selectors";
import { BATHROOM_CHARACTERISTIC_ID, BATHROOM_OPTION_IDS } from "@/lib/cotizador/bathrooms";
import { useCotizador } from "../CotizadorContext";
import { FeatureGroup } from "./FeatureGroup";
import { FeatureProgress } from "./FeatureProgress";
import { IncludedPackageNotice } from "./IncludedPackageNotice";

/** Paso de Personalización: un subpaso por cada característica personalizable de la línea. */
export function PersonalizationStep() {
  const { catalog, state, quote, actions } = useCotizador();
  const { line } = quote;

  const features = getCustomizableFeatures(catalog, line.id, state.area);
  const feature = features[state.featureIndex];
  const selectedOptionId =
    feature?.characteristic.id === BATHROOM_CHARACTERISTIC_ID
      ? BATHROOM_OPTION_IDS[state.bathrooms === 1 ? "one" : state.bathrooms === 2 ? "two" : "three"]
      : feature
        ? state.upgrades[feature.characteristic.id] ?? feature.option.id
        : "";

  return (
    <>
      <SectionHeader eyebrow="Paso 3 de 5" title="Personalización y Terminaciones" />

      {feature ? (
        <div className="space-y-5">
          <FeatureGroup
            key={feature.characteristic.id}
            feature={feature}
            options={getFeatureOptions(catalog, feature, state.area)}
            selectedOptionId={selectedOptionId}
            onSelect={(optionId) => actions.selectFeatureOption(feature.characteristic.id, optionId)}
          />
          <FeatureProgress features={features} currentIndex={state.featureIndex} onSelect={actions.goToFeature} />
        </div>
      ) : (
        <IncludedPackageNotice
          lineName={line.name}
          includedItems={getStandardEquipment(catalog, line.id)}
        />
      )}
    </>
  );
}
