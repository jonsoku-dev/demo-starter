import { datetime, int, mysqlEnum, mysqlTable, varchar } from 'drizzle-orm/mysql-core';

export const questions = mysqlTable('questions', {
  /** 적은 순서. 같은 순간에 적어도 순서가 흔들리지 않습니다. */
  seq: int().autoincrement().primaryKey(),
  id: varchar({ length: 36 }).notNull().unique(),
  text: varchar({ length: 200 }).notNull(),
  createdAt: datetime({ mode: 'date', fsp: 3 }).notNull(),
  result: mysqlEnum(['confirmed', 'rejected']),
  note: varchar({ length: 1000 }),
});
