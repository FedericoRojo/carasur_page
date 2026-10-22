import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";

interface FeatureItem {
  number: string;
  title: string;
  description: string;
  highlight: string;
  icon: string;
  subItems?: string[];
}

const FEATURES: FeatureItem[] = [
  {
    number: "1",
    title: "Dimensiones y Transporte",
    description:
      "Fabricamos a medida, sin contenedores marítimos. Nuestros módulos tienen 3,20 m de ancho (frente a los 2,44 m de un contenedor), la medida óptima para circular por rutas nacionales. Largos de 3, 6, 9 y 12 m, que se pueden unir para lograr más superficie.",
    highlight: "",
    icon: "straighten",
  },
  {
    number: "2",
    title: "Pisos y Plateas",
    description:
      "Contrapiso de 10 cm de hormigón alivianado sobre chapa soldada a la estructura. Es más térmico, elimina el ruido hueco al caminar y protege las cañerías, que quedan dentro del hormigón.",
    highlight: "",
    icon: "layers",
  },
  {
    number: "3",
    title: "Aislación Térmica y Acústica",
    description:
      "Celulosa proyectada ecológica en paredes y techos, elaborada con papel reciclado tratado con sales de boro. Alto rendimiento térmico, acústico y resistencia al fuego, humedad y plagas.",
    highlight: "",
    icon: "thermostat",
  },
  {
    number: "4",
    title: "Esquema Constructivo",
    description:
      "Pared completa: siding LP sin mantenimiento, barrera hidrófuga, OSB estructural, 10 cm de celulosa y MDF interior. Techo con chapa sinusoidal, barrera hidrófuga y 10 cm de celulosa.",
    highlight: "",
    icon: "construction",
  },
  
];

export function AboutSection() {
  return (
    <section id="nosotros" className="bg-surface-container-lowest border-t border-outline-variant/60 scroll-mt-4">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24 flex flex-col gap-12">
        <div className="flex flex-col gap-6">
          <SectionHeader title="Sobre nosotros" as="h1" />
          <div className="flex flex-col gap-4 text-body-md text-on-surface-variant">
            <p>
              En <span className="text-primary-strong font-bold">CARA SUR</span> trabajamos para estar a la vanguardia
              de la construcción modular, con los más altos estándares de calidad.
            </p>
            <p>
              Cada proyecto es único: diseñamos y fabricamos a medida según las necesidades de cada cliente.
              Adaptamos la superficie, la distribución y las terminaciones para que tu espacio sea exactamente lo
              que buscás.
            </p>
            <p>
              Cada módulo se fabrica sobre una estructura de hierro de 100x100 mm y 3,2 mm de espesor en piso,
              paredes y techo. Esto garantiza un transporte, izaje e instalación seguros en cualquier terreno. Para
              los cerramientos usamos Steel Framing, el sistema que mejor se adapta a nuestra forma de construir.
            </p>
            <p>Fabricamos viviendas, oficinas y unidades sanitarias, siempre con la misma calidad.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FEATURES.map((feature) => (
            <article key={feature.title} className="flex flex-col gap-4 rounded-xl border border-outline-variant/60 bg-background p-6">
              <div className="flex items-start gap-4">
                <span className="w-11 h-11 shrink-0 rounded-full bg-primary-container text-primary-strong flex items-center justify-center">
                  <Icon name={feature.icon} className="text-2xl" />
                </span>
                <div className="flex-1">
                  <div className="flex items-baseline gap-3">
                    <span className="font-label-caps text-label-caps uppercase text-primary-strong">
                      {feature.number}
                    </span>
                    <h3 className="font-headline-sm text-lg font-bold text-ink">{feature.title}</h3>
                  </div>
                </div>
              </div>
              <div className="ml-14 flex flex-col gap-2 text-sm text-on-surface-variant">
                <p>{feature.description}</p>
                {feature.highlight && <p className="font-medium">{feature.highlight}</p>}
                {feature.subItems && (
                  <ul className="flex flex-wrap gap-2 mt-2">
                    {feature.subItems.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-outline-variant/60 bg-surface-container px-3 py-1 font-label-caps text-label-caps uppercase text-xs text-on-surface-variant"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}