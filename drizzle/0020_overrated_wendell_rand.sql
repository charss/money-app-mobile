CREATE TABLE `friendships` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`friend_id` text NOT NULL,
	`friend_first_name` text NOT NULL,
	`friend_last_name` text NOT NULL,
	`friend_middle_name` text NOT NULL,
	`_local_only` integer DEFAULT true,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL,
	`_updated_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
ALTER TABLE `transactions` DROP COLUMN `amount`;