import uuid from 'react-native-uuid';

import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const accounts = sqliteTable("accounts", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  name: text().notNull(),
  balance: integer({ mode: 'number' }).notNull().default(0.0),
  is_fave_account: integer({ mode: 'boolean' }).notNull().default(false),
  account_type: text().notNull(),
  created_at: text().notNull().default(sql`(current_timestamp)`),
  updated_at: text().notNull().default(sql`(current_timestamp)`),
});

export const categories = sqliteTable("categories", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  name: text().notNull(),
  type: text().notNull(),
  transfer_acc_id: text().references(() => accounts.id, { onDelete: 'restrict' }),
  friendship_id: integer(), // TODO: add reference of friends
  latest_account: text().references(() => accounts.id, { onDelete: 'restrict' }),
  created_at: text().notNull().default(sql`(current_timestamp)`),
  updated_at: text().notNull().default(sql`(current_timestamp)`),
})

export const transactions = sqliteTable("transactions", {
  id: text("id", { length: 36 }).primaryKey().$defaultFn(() => uuid.v4()),
  amount: integer({ mode: 'number' }).notNull(),
  transaction_date: text().notNull().default(sql`(current_timestamp)`),
  account_id: text().notNull().references(() => accounts.id),
  category_id: text().notNull().references(() => categories.id),
  created_at: text().notNull().default(sql`(current_timestamp)`),
  updated_at: text().notNull().default(sql`(current_timestamp)`),
})

export const tasks = sqliteTable('tasks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  list_id: integer('list_id')
    .notNull()
    .references(() => lists.id, {onDelete: 'cascade'}),
});

export const lists = sqliteTable('lists', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
});

// Export Task to use as an interface in your app
export type Task = typeof tasks.$inferSelect;
export type Accounts = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;

export type Categories = typeof categories.$inferSelect
export type NewCategory = typeof categories.$inferInsert

export type Transactions = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert
