import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/** Every person who entered their name on the welcome screen. */
export const visitors = pgTable("visitors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  device: text("device").notNull().default("Unknown"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Every wish card generated in the Wishing Studio. */
export const wishes = pgTable("wishes", {
  id: serial("id").primaryKey(),
  byName: text("by_name").notNull(),
  toName: text("to_name").notNull(),
  channel: text("channel"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  sharedAt: timestamp("shared_at", { withTimezone: true }),
});

export type Visitor = typeof visitors.$inferSelect;
export type Wish = typeof wishes.$inferSelect;
