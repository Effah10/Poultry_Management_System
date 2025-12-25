/**
 * Backend Module Exports
 * 
 * This file provides a central export point for all backend functionality.
 * Use these imports in your API routes and services.
 */

// Database
export * from './database/mongodb';
export * from './database/collections';
export { DbWrapper } from './database/db-wrapper';

// Middleware
export * from './middleware/auth';

// Utils
export * from './utils/error-handler';
export * from './utils/jwt';

