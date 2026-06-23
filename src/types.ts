export interface City {
  id: string;
  name: string;
  japanese: string;
  romaji: string;
  alternatives: string[]; // for typo correction and autocomplete search
  x: number; // SVG map X coordinate (out of 1000)
  y: number; // SVG map Y coordinate (out of 800)
  region: string;
  description: string;
}

export type TrainType = 'shinkansen' | 'express' | 'local';
export type SeatType = 'unreserved' | 'reserved' | 'green';

export interface Route {
  id: string;
  from: string; // city ID
  to: string; // city ID
  date: string; // "YYYY-MM-DD"
  trainType: TrainType;
  seatType: SeatType;
  roundTrip: boolean;
}

export interface Currency {
  code: string;
  symbol: string;
  rate: number; // Relative to JPY (1 JPY = X foreign currency units)
  label: string;
}

export interface JRPassOption {
  id: string;
  name: string;
  japanese: string;
  durationDays: number;
  type: 'national' | 'regional';
  classType: 'ordinary' | 'green';
  priceJPY: number;
  coveredAreas: string[];
  description: string;
}

export interface OptimizationTip {
  id: string;
  type: 'warning' | 'tip' | 'success' | 'save';
  title: string;
  description: string;
  estimatedSavingsJPY?: number;
}

export interface ItineraryPreset {
  id: string;
  name: string;
  durationDays: number;
  description: string;
  routes: Omit<Route, 'id'>[];
}
