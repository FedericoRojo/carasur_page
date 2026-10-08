CREATE TABLE `gallery_items` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL CHECK (`kind` IN ('obra', 'plano')),
	`title` text,
	`description` text,
	`area_m2` real CHECK (`area_m2` IS NULL OR `area_m2` > 0),
	`photo_key` text NOT NULL,
	`sort_order` integer NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	CHECK (`kind` <> 'plano' OR (`title` IS NOT NULL AND `area_m2` IS NOT NULL))
);
--> statement-breakpoint
CREATE INDEX `gallery_items_kind_active_order_idx` ON `gallery_items` (`kind`,`active`,`sort_order`);
