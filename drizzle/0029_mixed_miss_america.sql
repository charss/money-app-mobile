CREATE TABLE `budget_items` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`plan_id` text NOT NULL,
	`category_id` text NOT NULL,
	`amount` integer NOT NULL,
	`_local_only` integer DEFAULT true,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL,
	`_updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`plan_id`) REFERENCES `budget_plans`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_category_per_plan` ON `budget_items` (`plan_id`,`category_id`);--> statement-breakpoint
CREATE TABLE `budget_plans` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`_local_only` integer DEFAULT true,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL,
	`_updated_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_budgets` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`amount` integer NOT NULL,
	`start_date` text,
	`end_date` text,
	`month` integer NOT NULL,
	`year` integer NOT NULL,
	`category_id` text NOT NULL,
	`prev_budget_id` text,
	`isActive` integer DEFAULT false NOT NULL,
	`_local_only` integer DEFAULT true,
	`_created_at` text DEFAULT (current_timestamp) NOT NULL,
	`_updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`prev_budget_id`) REFERENCES `budgets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_budgets`("id", "amount", "start_date", "end_date", "month", "year", "category_id", "prev_budget_id", "isActive", "_local_only", "_created_at", "_updated_at") SELECT "id", "amount", "start_date", "end_date", "month", "year", "category_id", "prev_budget_id", "isActive", "_local_only", "_created_at", "_updated_at" FROM `budgets`;--> statement-breakpoint
DROP TABLE `budgets`;--> statement-breakpoint
ALTER TABLE `__new_budgets` RENAME TO `budgets`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `uniqueActivePerMonth` ON `budgets` (`category_id`,`month`,`year`,`isActive`);