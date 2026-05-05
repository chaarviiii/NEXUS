/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Language {
  EN = 'en',
  HI = 'hi',
  KN = 'kn'
}

export type ProfileType = 'general' | 'pregnant' | 'senior' | 'child' | 'allergy';

export interface Medicine {
  name: string;
  dosage: string;
  sideEffects: string[];
  unsafeFor: ProfileType[];
  warningFor: Partial<Record<ProfileType, string>>;
  allergyFlags?: string[];
  notes: string;
}

export interface SymptomRule {
  id: string;
  condition: string;
  requiredSymptoms: string[];
  optionalSymptoms: string[];
  matchScore: number;
  riskLevel: 'low' | 'moderate' | 'high';
  medicines: string[];
  whenToSeekDoctor: string;
}

export interface ScheduledMedicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  doseTimes: string[]; // Multiple times: HH:mm
  logs: { timestamp: number; status: 'taken' }[];
  createdAt: number;
}

export interface MedicineStatus {
  id: string;
  name: string;
  dosage: string;
  scheduledTime: number;
  status: 'taken' | 'missed' | 'pending';
}
