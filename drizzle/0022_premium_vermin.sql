CREATE TABLE `operations` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`op_type` text NOT NULL,
	`payload` text NOT NULL,
	`base_revision` integer NOT NULL,
	`status` text NOT NULL,
	`retry_count` integer DEFAULT 0,
	`_created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sync_meta` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `accounts` ADD `base_revision` integer;--> statement-breakpoint
ALTER TABLE `categories` ADD `base_revision` integer;--> statement-breakpoint
ALTER TABLE `transactions` ADD `base_revision` integer;