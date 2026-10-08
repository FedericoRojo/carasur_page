CREATE TABLE `characteristics` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `cotizador_settings` (
	`id` text PRIMARY KEY NOT NULL CHECK (`id` = 'default'),
	`default_line_id` text NOT NULL,
	`min_value` real NOT NULL CHECK (`min_value` > 0),
	`increment` real NOT NULL CHECK (`increment` > 0),
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`default_line_id`) REFERENCES `lines`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE TABLE `extras` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`photo_key` text,
	`price` integer NOT NULL CHECK (`price` >= 0),
	`price_type` text NOT NULL CHECK (`price_type` IN ('fixed', 'per_m2')),
	`active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `extras_active_price_type_idx` ON `extras` (`active`,`price_type`);--> statement-breakpoint
CREATE TABLE `feature_options` (
	`id` text PRIMARY KEY NOT NULL,
	`characteristic_id` text NOT NULL,
	`title` text NOT NULL,
	`photo_key` text,
	`description` text NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`characteristic_id`) REFERENCES `characteristics`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `feature_options_characteristic_title_unique` ON `feature_options` (`characteristic_id`,`title`);--> statement-breakpoint
CREATE UNIQUE INDEX `feature_options_id_characteristic_unique` ON `feature_options` (`id`,`characteristic_id`);--> statement-breakpoint
CREATE INDEX `feature_options_characteristic_active_idx` ON `feature_options` (`characteristic_id`,`active`);--> statement-breakpoint
CREATE TABLE `line_extras` (
	`line_id` text NOT NULL,
	`extra_id` text NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`line_id`, `extra_id`),
	FOREIGN KEY (`line_id`) REFERENCES `lines`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`extra_id`) REFERENCES `extras`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `line_extras_extra_idx` ON `line_extras` (`extra_id`);--> statement-breakpoint
CREATE TABLE `line_features` (
	`line_id` text NOT NULL,
	`characteristic_id` text NOT NULL,
	`included_option_id` text NOT NULL,
	`show_in_cotizador` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`line_id`, `characteristic_id`),
	FOREIGN KEY (`line_id`) REFERENCES `lines`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`characteristic_id`) REFERENCES `characteristics`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`included_option_id`,`characteristic_id`) REFERENCES `feature_options`(`id`,`characteristic_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `lines` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`price_per_m2` integer CHECK (`price_per_m2` IS NULL OR `price_per_m2` >= 0),
	`photo_key` text,
	`description` text,
	`active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lines_slug_unique` ON `lines` (`slug`);--> statement-breakpoint
CREATE INDEX `lines_active_idx` ON `lines` (`active`);