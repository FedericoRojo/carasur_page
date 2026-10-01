import { describe, expect, it } from "vitest";

import type { ContactFormData } from "./types";
import { COMMENTS_MAX_LENGTH } from "./types";
import { parseContactFormData, validateContactForm } from "./validate";

const validContact: ContactFormData = {
  fullName: "Ana Gómez",
  phone: "+54 9 11 1234-5678",
  email: "ana@example.com",
  comments: "Tengo planos del terreno.",
};

function parse(overrides: Record<string, unknown> = {}) {
  return parseContactFormData({ ...validContact, ...overrides })!;
}

describe("parseContactFormData", () => {
  it("descarta los payloads que no son un objeto", () => {
    expect(parseContactFormData(null)).toBeNull();
    expect(parseContactFormData("hola")).toBeNull();
  });

  it("se queda solo con los campos del formulario", () => {
    expect(parse({ hasLand: "si", locality: "Pilar" })).toEqual(validContact);
  });

  it("normaliza los textos y descarta lo que no es cadena", () => {
    expect(parse({ fullName: "  Ana Gómez  ", phone: 1234 })).toMatchObject({
      fullName: "Ana Gómez",
      phone: "",
    });
  });

  it("corta los comentarios al tope para que un envío abusivo no arrastre un cuerpo enorme", () => {
    expect(parse({ comments: "a".repeat(COMMENTS_MAX_LENGTH + 500) }).comments).toHaveLength(COMMENTS_MAX_LENGTH);
  });
});

describe("validateContactForm", () => {
  it("no marca errores con una consulta completa", () => {
    expect(validateContactForm(parse())).toEqual({});
  });

  it("exige nombre, teléfono y email, pero no comentarios", () => {
    const errors = validateContactForm(parse({ fullName: " ", phone: "", email: "", comments: "" }));

    expect(Object.keys(errors)).toEqual(["fullName", "phone", "email"]);
  });

  it("rechaza un email sin formato", () => {
    expect(validateContactForm(parse({ email: "ana@" })).email).toBeTruthy();
    expect(validateContactForm(parse({ email: "ana@example.com " })).email).toBeUndefined();
  });
});
