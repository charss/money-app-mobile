DROP INDEX `uniqueActivePerMonth`;--> statement-breakpoint
CREATE UNIQUE INDEX `uniqueActivePerMonth` ON `budgets` (`category_id`,`month`,`year`,`isActive`);