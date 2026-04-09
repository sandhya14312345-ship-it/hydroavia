
import React from 'react';
import { 
  FileText, 
  Briefcase, 
  Box
} from 'lucide-react';

export const BUILDINGS = [
  { id: '1', name: 'Building A', floors: 31, risk: 'Low Risk', rank: 1 },
  { id: '2', name: 'Building B', floors: 31, risk: 'Medium Risk', rank: 2 },
  { id: '3', name: 'Building C', floors: 18, risk: 'High Risk', rank: 4 },
  { id: '4', name: 'Building F', floors: 19, risk: 'Medium', rank: 7 },
];

export const MISSIONS = [
  { icon: <Box size={16} />, label: 'Mission 46' },
  { icon: <FileText size={16} />, label: 'Mission 98' },
  { icon: <Briefcase size={16} />, label: 'HA-07' },
];

export const RISK_CLASSES = {
  'Low Risk': 'risk-low',
  'Medium Risk': 'risk-medium',
  'High Risk': 'risk-high',
  'Medium': 'risk-low', // Matching visual behavior from original design
};


export const MOCK_BUILDINGS = [
  { id: '1', name: 'Building A', floorCount: 25 },
  { id: '2', name: 'Medium R', floorCount: 31, tag: 'H' },
  { id: '3', name: 'Building C', floorCount: 0, riskLevel: "high"},
  { id: '4', name: 'Building F', floorCount: 0, riskLevel:"critical" },
  { id: '5', name: 'Building F', floorCount: 10, isLocked: true },
];

export const FLOOR_STATUSES = [
  { id: 1, type: 'Critical' },
  { id: 2, type: 'Issue' },
  { id: 3, type: 'Pass' },
  { id: 4, type: 'Pass' },
  { id: 5, type: 'Pass' },
];
