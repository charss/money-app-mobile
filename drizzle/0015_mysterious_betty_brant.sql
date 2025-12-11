PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_budgets` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`amount` integer NOT NULL,
	`month` integer NOT NULL,
	`year` integer NOT NULL,
	`category_id` text NOT NULL,
	`prev_budget_id` text,
	`isActive` integer,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`prev_budget_id`) REFERENCES `budgets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_budgets`("id", "amount", "month", "year", "category_id", "prev_budget_id", "isActive", "created_at", "updated_at") SELECT "id", "amount", "month", "year", "category_id", "prev_budget_id", "isActive", "created_at", "updated_at" FROM `budgets`;--> statement-breakpoint
DROP TABLE `budgets`;--> statement-breakpoint
ALTER TABLE `__new_budgets` RENAME TO `budgets`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `uniqueActivePerMonth` ON `budgets` (`month`,`year`,`isActive`);