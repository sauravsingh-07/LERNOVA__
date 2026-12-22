import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default('Learner'),
  preferredLanguage: text('preferred_language').notNull().default('English'),
  dailyGoalMinutes: integer('daily_goal_minutes').notNull().default(45),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const accessibilitySettings = pgTable('accessibility_settings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  fontSize: integer('font_size').notNull().default(16),
  fontMode: text('font_mode').notNull().default('standard'),
  lineSpacing: real('line_spacing').notNull().default(1.7),
  letterSpacing: real('letter_spacing').notNull().default(0),
  highContrast: boolean('high_contrast').notNull().default(false),
  readerBg: text('reader_bg').notNull().default('default'),
  theme: text('theme').notNull().default('light'),
  ttsSpeed: real('tts_speed').notNull().default(1.0),
  ttsVoice: text('tts_voice').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull().default('application/pdf'),
  pageCount: integer('page_count').notNull().default(1),
  extractedText: text('extracted_text').notNull(),
  summary: text('summary').notNull().default(''),
  keyTopics: jsonb('key_topics').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notes = pgTable('notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  language: text('language').notNull().default('English'),
  level: text('level').notNull().default('Beginner'),
  category: text('category').notNull().default('General'),
  sourceType: text('source_type').notNull().default('manual'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const quizAttempts = pgTable('quiz_attempts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  topic: text('topic').notNull(),
  difficulty: text('difficulty').notNull().default('medium'),
  language: text('language').notNull().default('English'),
  score: integer('score').notNull(),
  totalQuestions: integer('total_questions').notNull(),
  percentage: integer('percentage').notNull(),
  questions: jsonb('questions').$type<Record<string, unknown>[]>().notNull().default([]),
  answers: jsonb('answers').$type<Record<string, number>>().notNull().default({}),
  completedAt: timestamp('completed_at').defaultNow().notNull(),
});

export const studySessions = pgTable('study_sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  mode: text('mode').notNull().default('focus'),
  topic: text('topic').notNull().default('Study Session'),
  durationMinutes: integer('duration_minutes').notNull().default(15),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  settings: one(accessibilitySettings, {
    fields: [users.id],
    references: [accessibilitySettings.userId],
  }),
  documents: many(documents),
  notes: many(notes),
  quizAttempts: many(quizAttempts),
  studySessions: many(studySessions),
}));
