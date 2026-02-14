import uuid from 'react-native-uuid';

import { sql } from 'drizzle-orm';
import { AnySQLiteColumn, integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';
import { CategoryTypes } from '@/types/CategoryTypes';
import { AccountType } from '@/types/AccountTypes';

export const accounts = sqliteTable("accounts", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  name: text().notNull(),
  account_type: text().notNull().$type<AccountType>(),

  // Regular account fields
  balance: integer({ mode: "number" }).notNull().default(0),
  credit_limit: integer({ mode: "number" }).notNull().default(0),

  // Debt account fields
  owed: integer({ mode: "number" }).notNull().default(0),
  total_debt: integer({ mode: "number" }).notNull().default(0),

  // Savings account fields
  goal: integer({ mode: "number" }).notNull().default(0),

  is_fave_account: integer({ mode: "boolean" }),
  target_date: text("target_date"),
  is_archive: integer({ mode: "boolean" }).notNull().default(false),

  base_revision: integer(),
  _localOnly: integer("_local_only", { mode: "boolean" }).default(true),
  _created_at: text("_created_at").notNull().default(sql`(current_timestamp)`),
  _updated_at: text("_updated_at").notNull().default(sql`(current_timestamp)`),
});

export const categories = sqliteTable("categories", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),

  name: text().notNull(),
  type: text().notNull().$type<CategoryTypes>(),
  transfer_acc_id: text().references(() => accounts.id, { onDelete: 'restrict' }),
  friendship_id: integer(), // TODO: add reference of friends
  latest_account: text().references(() => accounts.id, { onDelete: 'restrict' }),

  is_savings: integer({ mode: 'boolean' }).default(false),
  is_archive: integer({ mode: "boolean" }).notNull().default(false),

  base_revision: integer(),
  _localOnly: integer("_local_only", { mode: "boolean" }).default(true),
  _created_at: text("_created_at").notNull().default(sql`(current_timestamp)`),
  _updated_at: text("_updated_at").notNull().default(sql`(current_timestamp)`),
  _derived_updated_at: text("_derived_updated_at"),
})

export const transactions = sqliteTable("transactions", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  transaction_date: text().notNull().default(sql`(current_timestamp)`),
  account_id: text().notNull().references(() => accounts.id),
  category_id: text().notNull().references(() => categories.id),
  amount: integer({ mode: 'number' }).notNull(),
  description: text("description"),
  plan_id: text().references(() => budgetPlans.id),

  base_revision: integer(),
  _localOnly: integer("_local_only", { mode: "boolean" }).default(true),
  _created_at: text("_created_at").notNull().default(sql`(current_timestamp)`),
  _updated_at: text("_updated_at").notNull().default(sql`(current_timestamp)`),
})

export const budgets = sqliteTable("budgets", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  amount: integer({ mode: 'number' }).notNull(),

  startDate: text("start_date"),
  endDate: text("end_date"),

  month: integer().notNull(),
  year: integer().notNull(),
  category_id: text().notNull().references(() => categories.id),
  prev_budget_id: text().references((): AnySQLiteColumn => budgets.id),
  isActive: integer({ mode: 'boolean' }).notNull().default(false),

  _localOnly: integer("_local_only", { mode: "boolean" }).default(true),
  _created_at: text("_created_at").notNull().default(sql`(current_timestamp)`),
  _updated_at: text("_updated_at").notNull().default(sql`(current_timestamp)`),
}, (t) => [
  // unique().on(t.month, t.year, t.isActive),
  unique('uniqueActivePerMonth').on(t.category_id, t.month, t.year, t.isActive)
])

export const budgetPlans = sqliteTable("budget_plans", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  name: text("name").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  isActive: integer("is_active", { mode: 'boolean' }).notNull().default(true),

  _localOnly: integer("_local_only", { mode: "boolean" }).default(true),
  _created_at: text("_created_at").notNull().default(sql`(current_timestamp)`),
  _updated_at: text("_updated_at").notNull().default(sql`(current_timestamp)`),
});

// 2. THE ITEMS (The "What" and "How Much")
export const budgetItems = sqliteTable("budget_items", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  planId: text("plan_id").notNull().references(() => budgetPlans.id, { onDelete: 'cascade' }),
  categoryId: text("category_id").notNull().references(() => categories.id),
  amount: integer("amount", { mode: "number" }).notNull(),

  // Links the movement from the previous period's specific category
  _localOnly: integer("_local_only", { mode: "boolean" }).default(true),
  _created_at: text("_created_at").notNull().default(sql`(current_timestamp)`),
  _updated_at: text("_updated_at").notNull().default(sql`(current_timestamp)`),
}, (t) => [
  unique('unique_category_per_plan').on(t.planId, t.categoryId)
]);

export const friendships = sqliteTable("friendships", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  friend_id: text().notNull(),
  friend_first_name: text().notNull(),
  friend_last_name: text().notNull(),
  friend_middle_name: text().notNull(),

  _localOnly: integer("_local_only", { mode: "boolean" }).default(true),
  _created_at: text("_created_at").notNull().default(sql`(current_timestamp)`),
  _updated_at: text("_updated_at").notNull().default(sql`(current_timestamp)`),
})

export const operations = sqliteTable('operations', {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  entity_type: text('entity_type').notNull(),
  entity_id: text('entity_id').notNull(),
  op_type: text('op_type').notNull(),
  payload: text('payload').notNull(),      // JSON stored as TEXT
  base_revision: integer('base_revision').notNull(),
  status: text('status').notNull(),
  retry_count: integer('retry_count').default(0),
  _created_at: text("_created_at").notNull().default(sql`(current_timestamp)`),
});

export const syncMeta = sqliteTable('sync_meta', {
  key: text('key').primaryKey(),     // unique key name
  value: text('value').notNull(),    // store as string; you can parse integers as needed
});


export type Accounts = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;

export type Categories = typeof categories.$inferSelect
export type NewCategory = typeof categories.$inferInsert

export type Transactions = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert

export type Budgets = typeof budgets.$inferSelect;
export type NewBudget = typeof budgets.$inferInsert

export type BudgetPlans = typeof budgetPlans.$inferSelect;
export type NewBudgetPlan = typeof budgetPlans.$inferInsert

export type BudgetItem = typeof budgetItems.$inferSelect;
export type NewBudgetItem = typeof budgetItems.$inferInsert

export type Frindships = typeof friendships.$inferInsert;