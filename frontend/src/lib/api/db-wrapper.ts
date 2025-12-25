import { Collection, ObjectId } from 'mongodb';
import { ApiError } from './error-handler';

/**
 * Wrapper for MongoDB operations with timeout and error handling
 */
export class DbWrapper<T> {
  constructor(private collection: Collection<T>) {}

  /**
   * Find documents with timeout
   */
  async find(query: Record<string, unknown> = {}, options: { sort?: Record<string, number>; skip?: number; limit?: number } = {}) {
    try {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database query timeout')), 30000)
      );

      let cursor = this.collection.find(query);
      
      // Apply sort, skip, limit if provided
      if (options.sort) {
        cursor = cursor.sort(options.sort);
      }
      if (options.skip) {
        cursor = cursor.skip(options.skip);
      }
      if (options.limit) {
        cursor = cursor.limit(options.limit);
      }

      const queryPromise = cursor.toArray();
      return await Promise.race([queryPromise, timeout]) as T[];
    } catch (error) {
      if (error instanceof Error && error.message === 'Database query timeout') {
        throw new ApiError('Database query timeout. Please try again.', 504);
      }
      throw new ApiError('Failed to fetch data from database', 500);
    }
  }

  /**
   * Find one document with timeout
   */
  async findOne(query: Record<string, unknown>, options: Record<string, unknown> = {}) {
    try {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database query timeout')), 30000)
      );

      const queryPromise = this.collection.findOne(query, options);
      return await Promise.race([queryPromise, timeout]) as T | null;
    } catch (error) {
      throw new ApiError('Failed to fetch data from database', 500);
    }
  }

  /**
   * Count documents with timeout
   */
  async countDocuments(query: Record<string, unknown> = {}) {
    try {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database query timeout')), 30000)
      );

      const queryPromise = this.collection.countDocuments(query);
      return await Promise.race([queryPromise, timeout]) as number;
    } catch (error) {
      throw new ApiError('Failed to count documents', 500);
    }
  }

  /**
   * Insert one document with timeout
   */
  async insertOne(document: Partial<T>) {
    try {
      // Remove undefined values but keep empty strings for required fields
      // Only remove empty strings for optional fields
      const cleanDocument = Object.fromEntries(
        Object.entries(document).filter(([_, value]) => value !== undefined)
      ) as T;

      console.log('DbWrapper.insertOne - Document to insert:', JSON.stringify(cleanDocument, null, 2));

      // Create timeout promise
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error('Database operation timeout'));
        }, 30000);
      });

      // Create insert promise
      const insertPromise = this.collection.insertOne(cleanDocument);
      
      // Race between insert and timeout
      const result = await Promise.race([insertPromise, timeoutPromise]);
      
      console.log('DbWrapper.insertOne - Result:', {
        insertedId: result?.insertedId?.toString(),
        acknowledged: result?.acknowledged,
      });
      
      if (!result || !result.insertedId) {
        console.error('DbWrapper.insertOne - No insertedId in result:', result);
        throw new ApiError('Failed to insert document - no insertedId returned', 500);
      }
      
      return result;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof Error && error.message === 'Database operation timeout') {
        throw new ApiError('Database operation timeout. Please try again.', 504);
      }
      console.error('DbWrapper.insertOne - Error details:', {
        error,
        errorName: error instanceof Error ? error.name : 'Unknown',
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
        documentKeys: Object.keys(document),
      });
      throw new ApiError(`Failed to create record: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  }

  /**
   * Update one document with timeout
   */
  async updateOne(filter: Record<string, unknown>, update: Record<string, unknown>, options: Record<string, unknown> = {}) {
    try {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database operation timeout')), 30000)
      );

      const updatePromise = this.collection.updateOne(filter, update, options);
      return await Promise.race([updatePromise, timeout]) as any;
    } catch (error) {
      throw new ApiError('Failed to update record', 500);
    }
  }

  /**
   * Find one and update with timeout
   */
  async findOneAndUpdate(filter: Record<string, unknown>, update: Record<string, unknown>, options: Record<string, unknown> = {}) {
    try {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database operation timeout')), 30000)
      );

      const updatePromise = this.collection.findOneAndUpdate(filter, update, options);
      return await Promise.race([updatePromise, timeout]) as any;
    } catch (error) {
      throw new ApiError('Failed to update record', 500);
    }
  }

  /**
   * Delete one document with timeout
   */
  async deleteOne(filter: Record<string, unknown>) {
    try {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database operation timeout')), 30000)
      );

      const deletePromise = this.collection.deleteOne(filter);
      return await Promise.race([deletePromise, timeout]) as any;
    } catch (error) {
      throw new ApiError('Failed to delete record', 500);
    }
  }

  /**
   * Convert MongoDB document to API response format
   */
  static toApiResponse<T extends { _id: ObjectId }>(doc: T | null): Omit<T, '_id'> & { id: string } | null {
    if (!doc) return null;
    const { _id, ...rest } = doc as any;
    return {
      ...rest,
      id: _id.toString(),
    } as any;
  }

  /**
   * Convert array of MongoDB documents to API response format
   */
  static toApiResponseArray<T extends { _id: ObjectId }>(docs: T[]): (Omit<T, '_id'> & { id: string })[] {
    return docs.map(doc => {
      const { _id, ...rest } = doc as any;
      return {
        ...rest,
        id: _id.toString(),
      } as any;
    });
  }
}

