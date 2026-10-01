import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";

/* Texto provisorio: reemplazar por la historia real de Cara Sur. */

const VALUES = [
  {
    icon: "factory",
    title: "Fabricación en planta",
    text: "Cada módulo se construye bajo techo, con control de calidad en cada etapa y sin depender del clima.",
  },
  {
    icon: "eco",
    title: "Diseño bioclimático",
    text: "Orientación, aislación continua y aberturas pensadas para consumir menos energía todo el año.",
  },
  {
    icon: "handshake",
    title: "Acompañamiento total",
    text: "Desde el anteproyecto hasta la entrega llave en mano, con un único equipo como referente.",
  },
];

export function AboutSection() {
  return (
    <section id="nosotros" className="bg-surface-container-lowest border-t border-outline-variant/60 scroll-mt-4">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        <div className="flex flex-col gap-6">
          <SectionHeader eyebrow="Sobre nosotros" title="Arquitectura que se fabrica, no que se improvisa" />
          <div className="flex flex-col gap-4 text-body-md text-on-surface-variant">
            <p>
              Cara Sur nació de un grupo de arquitectos y constructores que querían llevar la precisión de la
              industria a la vivienda. Después de años de obras tradicionales, con sus demoras y sobrecostos,
              apostamos por un sistema modular que se diseña y se fabrica en planta, y llega al terreno listo
              para habitar.
            </p>
            <p>
              Trabajamos con estructura de acero, envolventes de alta prestación térmica y materiales nobles
              como la madera, para que cada casa dialogue con su paisaje: la costa, la montaña o el campo.
            </p>
          </div>
        </div>

        <ul className="flex flex-col gap-4">
          {VALUES.map((value) => (
            <li key={value.title} className="flex gap-4 rounded-xl border border-outline-variant/60 bg-background p-5">
              <span className="w-11 h-11 shrink-0 rounded-full bg-primary-container text-primary-strong flex items-center justify-center">
                <Icon name={value.icon} className="text-2xl" />
              </span>
              <div>
                <h3 className="font-headline-sm text-base font-bold text-ink mb-1">{value.title}</h3>
                <p className="text-sm text-on-surface-variant">{value.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
