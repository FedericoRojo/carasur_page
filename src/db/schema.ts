import { foreignKey, integer, real, sqliteTable, text, primaryKey, uniqueIndex, index } from "drizzle-orm/sqlite-core";

const timestamps = {
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
};

export const lines = sqliteTable(
  "lines",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    pricePerM2: integer("price_per_m2"),
    photoKey: text("photo_key"),
    description: text("description"),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (table) => ({
    slugUnique: uniqueIndex("lines_slug_unique").on(table.slug),
    activeIndex: index("lines_active_idx").on(table.active),
  }),
);

export const characteristics = sqliteTable("characteristics", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  ...timestamps,
});

export const featureOptions = sqliteTable(
  "feature_options",
  {
    id: text("id").primaryKey(),
    characteristicId: text("characteristic_id").notNull().references(() => characteristics.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    photoKey: text("photo_key"),
    description: text("description").notNull(),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (table) => ({
    titleUnique: uniqueIndex("feature_options_characteristic_title_unique").on(table.characteristicId, table.title),
    characteristicPairUnique: uniqueIndex("feature_options_id_characteristic_unique").on(table.id, table.characteristicId),
    characteristicActiveIndex: index("feature_options_characteristic_active_idx").on(table.characteristicId, table.active),
  }),
);

export const lineFeatures = sqliteTable(
  "line_features",
  {
    lineId: text("line_id").notNull().references(() => lines.id, { onDelete: "restrict" }),
    characteristicId: text("characteristic_id").notNull().references(() => characteristics.id, { onDelete: "restrict" }),
    includedOptionId: text("included_option_id").notNull(),
    showInCotizador: integer("show_in_cotizador", { mode: "boolean" }).notNull().default(false),
    ...timestamps,
  },
  (table) => ({
    pk: primaryKey({ columns: [table.lineId, table.characteristicId] }),
    includedOptionCharacteristicFk: foreignKey({
      columns: [table.includedOptionId, table.characteristicId],
      foreignColumns: [featureOptions.id, featureOptions.characteristicId],
      name: "line_features_included_option_characteristic_fk",
    }),
  }),
);

export const extras = sqliteTable(
  "extras",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    photoKey: text("photo_key"),
    price: integer("price").notNull(),
    priceType: text("price_type", { enum: ["fixed", "per_m2"] }).notNull(),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (table) => ({
    priceIndex: index("extras_active_price_type_idx").on(table.active, table.priceType),
  }),
);

export const lineExtras = sqliteTable(
  "line_extras",
  {
    lineId: text("line_id").notNull().references(() => lines.id, { onDelete: "restrict" }),
    extraId: text("extra_id").notNull().references(() => extras.id, { onDelete: "restrict" }),
    createdAt: text("created_at").notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.lineId, table.extraId] }),
    extraIndex: index("line_extras_extra_idx").on(table.extraId),
  }),
);

export const cotizadorSettings = sqliteTable("cotizador_settings", {
  id: text("id").primaryKey(),
  defaultLineId: text("default_line_id").notNull().references(() => lines.id, { onDelete: "restrict" }),
  minValue: real("min_value").notNull(),
  increment: real("increment").notNull(),
  ...timestamps,
});

/** Fotos de obras y planos de referencia de la landing. `kind` separa las dos galerías. */
export const galleryItems = sqliteTable(
  "gallery_items",
  {
    id: text("id").primaryKey(),
    kind: text("kind", { enum: ["obra", "plano"] }).notNull(),
    title: text("title"),
    description: text("description"),
    areaM2: real("area_m2"),
    photoKey: text("photo_key").notNull(),
    sortOrder: integer("sort_order").notNull(),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (table) => ({
    kindOrderIndex: index("gallery_items_kind_active_order_idx").on(table.kind, table.active, table.sortOrder),
  }),
);

export const catalogSchema = {
  lines,
  characteristics,
  featureOptions,
  lineFeatures,
  extras,
  lineExtras,
  cotizadorSettings,
  galleryItems,
};
