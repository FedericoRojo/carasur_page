"use client";

import { InfoCallout } from "@/components/ui/InfoCallout";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getCustomizableFeatures, getFeatureOptions, getStandardEquipment } from "@/lib/cotizador/selectors";
import { useCotizador } from "../CotizadorContext";
import { FeatureGroup } from "./FeatureGroup";
import { FeatureProgress } from "./FeatureProgress";
import { IncludedPackageNotice } from "./IncludedPackageNotice";

/** Paso de Personalización: un subpaso por cada característica personalizable de la línea. */
export function PersonalizationStep() {
  const { catalog, state, quote, actions } = useCotizador();
  const { line } = quote;

  const features = getCustomizableFeatures(catalog, line.id);
  const feature = features[state.featureIndex];

  return (
    <>
      <SectionHeader eyebrow="Paso 3 de 4" title="Personalización y Terminaciones">
        <InfoCallout className="border border-outline-variant/40 mt-3 text-sm">
          Podés personalizar esta línea con características de líneas superiores. Estos cambios se presupuestan de
          forma personalizada al momento de realizar el anteproyecto arquitectónico.
        </InfoCallout>
      </SectionHeader>

      {feature ? (
        <div className="space-y-8">
          <FeatureProgress features={features} currentIndex={state.featureIndex} onSelect={actions.goToFeature} />
          <FeatureGroup
            key={feature.characteristic.id}
            feature={feature}
            options={getFeatureOptions(catalog, feature)}
            selectedOptionId={state.upgrades[feature.characteristic.id] ?? feature.option.id}
            onSelect={(optionId) => actions.selectFeatureOption(feature.characteristic.id, optionId)}
          />
        </div>
      ) : (
        <IncludedPackageNotice
          lineName={line.name}
          includedItems={getStandardEquipment(catalog, line.id)}
          onContinue={actions.goToNextStep}
        />
      )}
    </>
  );
}
