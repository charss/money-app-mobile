ALTER TABLE `accounts` RENAME COLUMN "localId" TO "id";--> statement-breakpoint
ALTER TABLE `accounts` DROP COLUMN `server_id`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_categories` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`transfer_acc_id` text,
	`friendship_id` integer,
	`latest_account` text,
	`_local_only` integer DEFAULT true,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL,
	`_updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`transfer_acc_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`latest_account`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
INSERT INTO `__new_categories`("id", "name", "type", "transfer_acc_id", "friendship_id", "latest_account", "_local_only", "_created_at", "_updated_at") SELECT "id", "name", "type", "transfer_acc_id", "friendship_id", "latest_account", "_local_only", "_created_at", "_updated_at" FROM `categories`;--> statement-breakpoint
DROP TABLE `categories`;--> statement-breakpoint
ALTER TABLE `__new_categories` RENAME TO `categories`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_transactions` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`amount` integer NOT NULL,
	`transaction_date` text DEFAULT (current_timestamp) NOT NULL,
	`account_id` text NOT NULL,
	`category_id` text NOT NULL,
	`_local_only` integer DEFAULT true,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL,
	`_updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_transactions`("id", "amount", "transaction_date", "account_id", "category_id", "_local_only", "_created_at", "_updated_at") SELECT "id", "amount", "transaction_date", "account_id", "category_id", "_local_only", "_created_at", "_updated_at" FROM `transactions`;--> statement-breakpoint
DROP TABLE `transactions`;--> statement-breakpoint
ALTER TABLE `__new_transactions` RENAME TO `transactions`;--> statement-breakpoint
CREATE TABLE `__new_budgets` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`amount` integer NOT NULL,
	`month` integer NOT NULL,
	`year` integer NOT NULL,
	`category_id` text NOT NULL,
	`prev_budget_id` text,
	`isActive` integer,
	`_local_only` integer DEFAULT true,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL,
	`_updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`prev_budget_id`) REFERENCES `budgets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_budgets`("id", "amount", "month", "year", "category_id", "prev_budget_id", "isActive", "_local_only", "_created_at", "_updated_at") SELECT "id", "amount", "month", "year", "category_id", "prev_budget_id", "isActive", "_local_only", "_created_at", "_updated_at" FROM `budgets`;--> statement-breakpoint
DROP TABLE `budgets`;--> statement-breakpoint
ALTER TABLE `__new_budgets` RENAME TO `budgets`;--> statement-breakpoint
CREATE UNIQUE INDEX `uniqueActivePerMonth` ON `budgets` (`category_id`,`month`,`year`,`isActive`);