import { pgTable, text, timestamp, boolean, integer, jsonb, uuid } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  name: text('name').notNull(),
  role: text('role', { enum: ['patient', 'doctor', 'nurse', 'vendor'] }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const healthRecords = pgTable('health_records', {
  id: uuid('id').primaryKey().defaultRandom(),
  patientId: uuid('patient_id').references(() => users.id).notNull(),
  doctorId: uuid('doctor_id').references(() => users.id).notNull(),
  encryptedData: text('encrypted_data').notNull(), // AES-256
  isClearedForTravel: boolean('is_cleared_for_travel').default(false).notNull(),
  medicalMilestone: integer('medical_milestone').default(0).notNull(), // 0: Recovery Start, 1: Stable, 2: Mobile, 3: Full Recovery
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const vitals = pgTable('vitals', {
  id: uuid('id').primaryKey().defaultRandom(),
  patientId: uuid('patient_id').references(() => users.id).notNull(),
  nurseId: uuid('nurse_id').references(() => users.id).notNull(),
  bloodPressure: text('blood_pressure').notNull(),
  pulse: integer('pulse').notNull(),
  temperature: text('temperature').notNull(),
  oxygenLevel: integer('oxygen_level').notNull(),
  timestamp: timestamp('timestamp').defaultNow(),
});

export const travelActivities = pgTable('travel_activities', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  requiredMilestone: integer('required_milestone').notNull(),
  category: text('category').notNull(), // "Wellness", "Leisure", "Adventure"
  priceRange: text('price_range').notNull(),
});

export const itineraries = pgTable('itineraries', {
  id: uuid('id').primaryKey().defaultRandom(),
  patientId: uuid('patient_id').references(() => users.id).notNull(),
  selectedActivities: jsonb('selected_activities').default([]).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});
