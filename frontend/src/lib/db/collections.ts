import { Collection } from 'mongodb';
import { getCollection } from './mongodb';
import { Livestock } from '@/types/livestock';
import { Shed } from '@/types/shed';
import { EggProduction } from '@/types/egg-production';
import { MortalityRecord } from '@/types/mortality';
import { Expense } from '@/types/expenses';
import { Payment } from '@/types/payments';
import { Purchase } from '@/types/purchase';
import { Sale } from '@/types/sales';
import { Food } from '@/types/food';
import { Vaccine } from '@/types/vaccine';
import { LivestockAssignment } from '@/types/livestock-assignment';
import { User } from '@/types/user';

/**
 * Collection names for the database
 */
export const COLLECTIONS = {
  USERS: 'Users',
  LIVESTOCK: 'livestock',
  SHEDS: 'sheds',
  EGG_PRODUCTION: 'egg_production',
  MORTALITY: 'mortality',
  EXPENSES: 'expenses',
  PAYMENTS: 'payments',
  PURCHASES: 'purchases',
  SALES: 'sales',
  FOOD: 'food',
  FEED_USAGE: 'feed_usage',
  VACCINES: 'vaccines',
  LIVESTOCK_ASSIGNMENTS: 'livestock_assignments',
  DEATH_RECORDS: 'death_records',
  TRANSFER_RECORDS: 'transfer_records',
} as const;

/**
 * Get collection helpers with type safety
 */
export const getUsersCollection = () => getCollection<User>(COLLECTIONS.USERS);
export const getLivestockCollection = () => getCollection<Livestock>(COLLECTIONS.LIVESTOCK);
export const getShedsCollection = () => getCollection<Shed>(COLLECTIONS.SHEDS);
export const getEggProductionCollection = () => getCollection<EggProduction>(COLLECTIONS.EGG_PRODUCTION);
export const getMortalityCollection = () => getCollection<MortalityRecord>(COLLECTIONS.MORTALITY);
export const getExpensesCollection = () => getCollection<Expense>(COLLECTIONS.EXPENSES);
export const getPaymentsCollection = () => getCollection<Payment>(COLLECTIONS.PAYMENTS);
export const getPurchasesCollection = () => getCollection<Purchase>(COLLECTIONS.PURCHASES);
export const getSalesCollection = () => getCollection<Sale>(COLLECTIONS.SALES);
export const getFoodCollection = () => getCollection<Food>(COLLECTIONS.FOOD);
export const getFeedUsageCollection = () => getCollection(COLLECTIONS.FEED_USAGE);
export const getVaccinesCollection = () => getCollection<Vaccine>(COLLECTIONS.VACCINES);
export const getLivestockAssignmentsCollection = () => getCollection<LivestockAssignment>(COLLECTIONS.LIVESTOCK_ASSIGNMENTS);
export const getDeathRecordsCollection = () => getCollection(COLLECTIONS.DEATH_RECORDS);
export const getTransferRecordsCollection = () => getCollection(COLLECTIONS.TRANSFER_RECORDS);

