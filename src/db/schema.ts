import { integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const accessPasses = pgTable('access_passes', {
  id: uuid('id').primaryKey().defaultRandom(),
  digest: text('digest').notNull().unique(),
  account: uuid('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  role: integer('role').notNull(),
  expires: timestamp('expires', { withTimezone: true }).notNull(),
  claimed: timestamp('claimed', { withTimezone: true }),
});

export const sessions = pgTable('sessions', {
  digest: text('digest').primaryKey(),
  account: uuid('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  pass: uuid('pass_id').references(() => accessPasses.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { withTimezone: true }).notNull(),
});

export const workspaces = pgTable('workspaces', {
  account: uuid('account_id')
    .primaryKey()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  state: jsonb('state').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
