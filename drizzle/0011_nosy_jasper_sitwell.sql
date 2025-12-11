CREATE TABLE `budgets` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`amount` integer NOT NULL,
	`month` integer NOT NULL,
	`year` integer NOT NULL,
	`category_id` text NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action
);
