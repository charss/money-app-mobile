PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_accounts` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`account_type` text NOT NULL,
	`balance` integer DEFAULT 0 NOT NULL,
	`credit_limit` integer DEFAULT 0 NOT NULL,
	`owed` integer DEFAULT 0 NOT NULL,
	`total_debt` integer DEFAULT 0 NOT NULL,
	`goal` integer DEFAULT 0 NOT NULL,
	`is_fave_account` integer,
	`target_date` text,
	`is_archive` integer DEFAULT false NOT NULL,
	`base_revision` integer,
	`_local_only` integer DEFAULT true,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL,
	`_updated_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_accounts`("id", "name", "account_type", "balance", "credit_limit", "owed", "total_debt", "goal", "is_fave_account", "target_date", "is_archive", "base_revision", "_local_only", "_created_at", "_updated_at") SELECT "id", "name", "account_type", "balance", "credit_limit", "owed", "total_debt", "goal", "is_fave_account", "target_date", "is_archive", "base_revision", "_local_only", "_created_at", "_updated_at" FROM `accounts`;--> statement-breakpoint
DROP TABLE `accounts`;--> statement-breakpoint
ALTER TABLE `__new_accounts` RENAME TO `accounts`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_categories` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`transfer_acc_id` text,
	`friendship_id` integer,
	`latest_account` text,
	`is_savings` integer DEFAULT false,
	`is_archive` integer DEFAULT false NOT NULL,
	`base_revision` integer,
	`_local_only` integer DEFAULT true,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL,
	`_updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`_derived_updated_at` text,
	FOREIGN KEY (`transfer_acc_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`latest_account`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
INSERT INTO `__new_categories`("id", "name", "type", "transfer_acc_id", "friendship_id", "latest_account", "is_savings", "is_archive", "base_revision", "_local_only", "_created_at", "_updated_at", "_derived_updated_at") SELECT "id", "name", "type", "transfer_acc_id", "friendship_id", "latest_account", "is_savings", "is_archive", "base_revision", "_local_only", "_created_at", "_updated_at", "_derived_updated_at" FROM `categories`;--> statement-breakpoint
DROP TABLE `categories`;--> statement-breakpoint
ALTER TABLE `__new_categories` RENAME TO `categories`;