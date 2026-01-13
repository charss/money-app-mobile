PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_operations` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`op_type` text NOT NULL,
	`payload` text NOT NULL,
	`base_revision` integer NOT NULL,
	`status` text NOT NULL,
	`retry_count` integer DEFAULT 0,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_operations`("id", "entity_type", "entity_id", "op_type", "payload", "base_revision", "status", "retry_count", "_created_at") SELECT "id", "entity_type", "entity_id", "op_type", "payload", "base_revision", "status", "retry_count", "_created_at" FROM `operations`;--> statement-breakpoint
DROP TABLE `operations`;--> statement-breakpoint
ALTER TABLE `__new_operations` RENAME TO `operations`;--> statement-breakpoint
PRAGMA foreign_keys=ON;