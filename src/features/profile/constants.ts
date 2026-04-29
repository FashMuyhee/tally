import {
  CloudIcon as Cloud
} from 'lucide-nativewind';

export const CURRENCIES = [
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling' },
];

export const SYNC_OPTIONS = [
  { id: 'icloud', label: 'iCloud Drive', icon: Cloud },
  { id: 'gdrive', label: 'Google Drive', icon: Cloud },
] as const;