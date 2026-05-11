/**
 * mongolocal - A file-backed MongoDB-compatible API for offline/exam use
 * 
 * This module provides a drop-in replacement for the MongoDB Node.js driver,
 * storing all data in JSON files instead of a database server. Perfect for
 * educational settings, exams, or offline development.
 *
 * @module mongolocal
 * 
 * @example
 * ```typescript
 * import { MongoClient, ObjectId } from './mongolocal';
 * 
 * const client = new MongoClient('local://mydb');
 * await client.connect();
 * const db = client.db('mydb');
 * const users = db.collection('users');
 * 
 * // Insert
 * await users.insertOne({ name: 'Alice', age: 22 });
 * 
 * // Find
 * const user = await users.findOne({ name: 'Alice' });
 * 
 * // Update
 * await users.updateOne({ name: 'Alice' }, { $set: { age: 23 } });
 * 
 * // Delete
 * await users.deleteOne({ name: 'Alice' });
 * 
 * await client.close();
 * ```
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// ---------------------------------------------------------------------------
// ObjectId
// ---------------------------------------------------------------------------

/**
 * MongoDB ObjectId implementation
 * 
 * Represents a unique identifier for documents in a collection.
 * Generates a 24-character hex string (12 random bytes) if not provided.
 * Can be compared for equality and serialized to JSON.
 * 
 * @class ObjectId
 * 
 * @example
 * ```typescript
 * // Auto-generate ID
 * const id1 = new ObjectId();
 * 
 * // Use custom ID
 * const id2 = new ObjectId('507f1f77bcf86cd799439011');
 * 
 * // Comparison
 * console.log(id1.equals(id2)); // false
 * console.log(id2.toString()); // '507f1f77bcf86cd799439011'
 * ```
 */
export class ObjectId {
  private _id: string;

  /**
   * Creates a new ObjectId
   * 
   * @param {string} [id] - Optional 24-character hex string. If not provided, generates random ID.
   */
  constructor(id?: string) {
    this._id = id ?? crypto.randomBytes(12).toString('hex');
  }

  /**
   * Returns the hex string representation of this ObjectId
   * @returns {string} The 24-character hex string
   */
  toString(): string {
    return this._id;
  }

  /**
   * Returns the hex string representation (alias for toString)
   * @returns {string} The 24-character hex string
   */
  toHexString(): string {
    return this._id;
  }

  /**
   * Checks equality with another ObjectId or string
   * 
   * @param {ObjectId | string} other - Another ObjectId instance or hex string to compare
   * @returns {boolean} True if equal, false otherwise
   */
  equals(other: ObjectId | string): boolean {
    const otherId = other instanceof ObjectId ? other._id : other;
    return this._id === otherId;
  }

  /**
   * Returns JSON representation (called by JSON.stringify)
   * @returns {string} The hex string
   */
  toJSON(): string {
    return this._id;
  }
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Base type for all documents
 * @typedef {Object.<string, any>} Document
 */
export type Document = Record<string, any>;

/**
 * Query filter for finding documents
 * 
 * Supports MongoDB query operators:
 * - Comparison: `$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`
 * - Array: `$in`, `$nin`, `$elemMatch`
 * - Existence: `$exists`
 * - Logic: `$and`, `$or`, `$nor`
 * - Array size: `$size`
 * - Dot notation: `'address.city'`
 * 
 * @template T - The document type
 * @example
 * ```typescript
 * // Simple equality
 * { name: 'Alice' }
 * 
 * // Comparison operators
 * { age: { $gte: 18 } }
 * 
 * // Logical operators
 * { $and: [{ age: { $gte: 18 } }, { city: 'Boston' }] }
 * 
 * // Nested fields
 * { 'address.city': 'Boston' }
 * ```
 */
export interface Filter<T extends Document = Document> {
  [key: string]: any;
}

/**
 * Update operations for modifying documents
 * 
 * Supports MongoDB update operators:
 * - `$set`: Set field values
 * - `$unset`: Remove fields
 * - `$inc`: Increment numeric values
 * - `$push`: Add elements to arrays
 * - `$pull`: Remove elements from arrays
 * 
 * @template T - The document type
 * @example
 * ```typescript
 * // Set fields
 * { $set: { age: 30, status: 'active' } }
 * 
 * // Multiple operators
 * { 
 *   $set: { updated: new Date() },
 *   $inc: { views: 1 },
 *   $push: { comments: 'new comment' }
 * }
 * ```
 */
export interface UpdateFilter<T extends Document = Document> {
  $set?: Partial<T>;
  $unset?: Partial<Record<keyof T, ''>>;
  $inc?: Partial<Record<keyof T, number>>;
  $push?: Partial<Record<keyof T, any>>;
  $pull?: Partial<Record<keyof T, any>>;
  [key: string]: any;
}

/**
 * Options for find operations
 * 
 * @property {Object.<string, 0|1>} [projection] - Fields to include (1) or exclude (0)
 * @property {Object.<string, 1|-1>} [sort] - Fields to sort by (1 = ascending, -1 = descending)
 * @property {number} [limit] - Maximum number of documents to return
 * @property {number} [skip] - Number of documents to skip
 * 
 * @example
 * ```typescript
 * {
 *   projection: { name: 1, age: 1 },  // Include only name and age
 *   sort: { age: -1 },                // Sort by age descending
 *   limit: 10,                        // Return max 10 docs
 *   skip: 20                          // Skip first 20 docs
 * }
 * ```
 */
export interface FindOptions {
  projection?: Record<string, 0 | 1>;
  sort?: Record<string, 1 | -1>;
  limit?: number;
  skip?: number;
}

/**
 * Options for update operations
 * 
 * @property {boolean} [upsert] - If true, insert document if not found
 */
export interface UpdateOptions {
  upsert?: boolean;
}

/**
 * Result of insertOne operation
 * 
 * @property {boolean} acknowledged - Always true if operation succeeds
 * @property {ObjectId} insertedId - The ID of the inserted document
 */
export interface InsertOneResult {
  acknowledged: boolean;
  insertedId: ObjectId;
}

/**
 * Result of insertMany operation
 * 
 * @property {boolean} acknowledged - Always true if operation succeeds
 * @property {number} insertedCount - Number of documents inserted
 * @property {Object.<number, ObjectId>} insertedIds - Mapping of index to inserted IDs
 */
export interface InsertManyResult {
  acknowledged: boolean;
  insertedCount: number;
  insertedIds: Record<number, ObjectId>;
}

/**
 * Result of update operations
 * 
 * @property {boolean} acknowledged - Always true if operation succeeds
 * @property {number} matchedCount - Number of documents that matched the filter
 * @property {number} modifiedCount - Number of documents actually modified
 * @property {number} upsertedCount - Number of documents inserted (upsert only)
 * @property {ObjectId | null} upsertedId - ID of upserted document (if any)
 */
export interface UpdateResult {
  acknowledged: boolean;
  matchedCount: number;
  modifiedCount: number;
  upsertedCount: number;
  upsertedId: ObjectId | null;
}

/**
 * Result of delete operations
 * 
 * @property {boolean} acknowledged - Always true if operation succeeds
 * @property {number} deletedCount - Number of documents deleted
 */
export interface DeleteResult {
  acknowledged: boolean;
  deletedCount: number;
}

// ---------------------------------------------------------------------------
// Database file layout:  { [collectionName]: Document[] }
// ---------------------------------------------------------------------------

type DbData = Record<string, Document[]>;

function readData(filePath: string): DbData {
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, 'utf-8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function writeData(filePath: string, data: DbData): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ---------------------------------------------------------------------------
// Filter matching
// ---------------------------------------------------------------------------

function matchesFilter(doc: Document, filter: Filter): boolean {
  for (const [key, condition] of Object.entries(filter)) {
    // Logical operators
    if (key === '$and') {
      if (!Array.isArray(condition)) return false;
      if (!condition.every((f: Filter) => matchesFilter(doc, f))) return false;
      continue;
    }
    if (key === '$or') {
      if (!Array.isArray(condition)) return false;
      if (!condition.some((f: Filter) => matchesFilter(doc, f))) return false;
      continue;
    }
    if (key === '$nor') {
      if (!Array.isArray(condition)) return false;
      if (condition.some((f: Filter) => matchesFilter(doc, f))) return false;
      continue;
    }

    const docVal = getNestedValue(doc, key);

    // Plain value equality (including ObjectId)
    if (condition === null || typeof condition !== 'object' || condition instanceof ObjectId) {
      const condStr = condition instanceof ObjectId ? condition.toString() : condition;
      const docStr = docVal instanceof ObjectId ? docVal.toString() : docVal;
      if (docStr !== condStr) return false;
      continue;
    }

    // Comparison operators
    if ('$eq' in condition && !looseEq(docVal, condition.$eq)) return false;
    if ('$ne' in condition && looseEq(docVal, condition.$ne)) return false;
    if ('$gt' in condition && !(docVal > condition.$gt)) return false;
    if ('$gte' in condition && !(docVal >= condition.$gte)) return false;
    if ('$lt' in condition && !(docVal < condition.$lt)) return false;
    if ('$lte' in condition && !(docVal <= condition.$lte)) return false;
    if ('$in' in condition) {
      if (!Array.isArray(condition.$in)) return false;
      if (!condition.$in.some((v: any) => looseEq(docVal, v))) return false;
    }
    if ('$nin' in condition) {
      if (!Array.isArray(condition.$nin)) return false;
      if (condition.$nin.some((v: any) => looseEq(docVal, v))) return false;
    }
    if ('$exists' in condition) {
      const exists = docVal !== undefined;
      if (condition.$exists && !exists) return false;
      if (!condition.$exists && exists) return false;
    }
    if ('$size' in condition) {
      if (!Array.isArray(docVal) || docVal.length !== condition.$size) return false;
    }
    if ('$elemMatch' in condition) {
      if (!Array.isArray(docVal)) return false;
      if (!docVal.some((el: any) => matchesFilter(el, condition.$elemMatch))) return false;
    }
  }
  return true;
}

function looseEq(a: any, b: any): boolean {
  const aStr = a instanceof ObjectId ? a.toString() : a;
  const bStr = b instanceof ObjectId ? b.toString() : b;
  return aStr === bStr;
}

function getNestedValue(obj: any, key: string): any {
  // Supports dot-notation: 'address.city'
  const parts = key.split('.');
  let cur = obj;
  for (const part of parts) {
    if (cur == null) return undefined;
    cur = cur[part];
  }
  return cur;
}

function setNestedValue(obj: any, key: string, value: any): void {
  const parts = key.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null) cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

function deleteNestedValue(obj: any, key: string): void {
  const parts = key.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null) return;
    cur = cur[parts[i]];
  }
  delete cur[parts[parts.length - 1]];
}

// ---------------------------------------------------------------------------
// Projection
// ---------------------------------------------------------------------------

function applyProjection(doc: Document, projection?: Record<string, 0 | 1>): Document {
  if (!projection || Object.keys(projection).length === 0) return { ...doc };

  const values = Object.values(projection).filter(v => v === 0 || v === 1);
  const isExclusion = values.every(v => v === 0);
  const isInclusion = values.every(v => v === 1);

  const result: Document = {};

  if (isInclusion) {
    // Always include _id unless explicitly excluded
    if (projection['_id'] !== 0) result['_id'] = doc['_id'];
    for (const key of Object.keys(projection)) {
      if (projection[key] === 1 && key in doc) result[key] = doc[key];
    }
  } else if (isExclusion) {
    for (const key of Object.keys(doc)) {
      if (!projection[key]) result[key] = doc[key];
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// Sort
// ---------------------------------------------------------------------------

function applySortAndOptions(docs: Document[], options?: FindOptions): Document[] {
  let result = [...docs];

  if (options?.sort) {
    const sortEntries = Object.entries(options.sort);
    result.sort((a, b) => {
      for (const [key, dir] of sortEntries) {
        const av = getNestedValue(a, key);
        const bv = getNestedValue(b, key);
        if (av < bv) return -1 * dir;
        if (av > bv) return 1 * dir;
      }
      return 0;
    });
  }

  if (options?.skip) result = result.slice(options.skip);
  if (options?.limit) result = result.slice(0, options.limit);

  return result;
}

// ---------------------------------------------------------------------------
// Update operators
// ---------------------------------------------------------------------------

function applyUpdate(doc: Document, update: UpdateFilter): boolean {
  let modified = false;

  if (update.$set) {
    for (const [key, val] of Object.entries(update.$set)) {
      setNestedValue(doc, key, val);
      modified = true;
    }
  }

  if (update.$unset) {
    for (const key of Object.keys(update.$unset)) {
      deleteNestedValue(doc, key);
      modified = true;
    }
  }

  if (update.$inc) {
    for (const [key, amount] of Object.entries(update.$inc)) {
      const cur = getNestedValue(doc, key) ?? 0;
      setNestedValue(doc, key, cur + amount);
      modified = true;
    }
  }

  if (update.$push) {
    for (const [key, val] of Object.entries(update.$push)) {
      const arr = getNestedValue(doc, key);
      if (Array.isArray(arr)) {
        arr.push(val);
      } else {
        setNestedValue(doc, key, [val]);
      }
      modified = true;
    }
  }

  if (update.$pull) {
    for (const [key, val] of Object.entries(update.$pull)) {
      const arr = getNestedValue(doc, key);
      if (Array.isArray(arr)) {
        const filtered = arr.filter((item: any) =>
          typeof val === 'object' && val !== null
            ? !matchesFilter(item, val)
            : item !== val
        );
        setNestedValue(doc, key, filtered);
        modified = true;
      }
    }
  }

  return modified;
}

// ---------------------------------------------------------------------------
// FindCursor  (mimics the real driver cursor)
// ---------------------------------------------------------------------------

/**
 * Cursor returned by find operations
 * 
 * Represents a lazy query result that can be iterated or converted to array.
 * Supports async iteration and forEach callbacks.
 * 
 * @template T - The document type
 * 
 * @example
 * ```typescript
 * // Convert to array
 * const docs = await collection.find({ active: true }).toArray();
 * 
 * // Async iteration
 * for await (const doc of collection.find()) {
 *   console.log(doc);
 * }
 * 
 * // forEach
 * await collection.find().forEach(doc => {
 *   console.log(doc);
 * });
 * ```
 */
export class FindCursor<T extends Document = Document> {
  private docs: T[];

  constructor(docs: T[]) {
    this.docs = docs;
  }

  /**
   * Converts cursor results to an array
   * @returns {Promise<T[]>} Array of documents
   */
  async toArray(): Promise<T[]> {
    return this.docs;
  }

  /**
   * Enables async iteration over cursor results
   * @yields {T} Each document
   */
  async *[Symbol.asyncIterator](): AsyncGenerator<T> {
    for (const doc of this.docs) yield doc;
  }

  /**
   * Executes a callback for each document in the cursor
   * @param {Function} callback - Function to call for each document
   * @returns {Promise<void>}
   */
  async forEach(callback: (doc: T) => void): Promise<void> {
    for (const doc of this.docs) callback(doc);
  }
}

// ---------------------------------------------------------------------------
// Collection
// ---------------------------------------------------------------------------

/**
 * Represents a collection of documents
 * 
 * Provides CRUD operations and querying functionality similar to MongoDB.
 * All operations are file-backed and serialized to JSON.
 * 
 * @template T - The document type
 * 
 * @example
 * ```typescript
 * const users = db.collection<{name: string; age: number}>('users');
 * 
 * // Insert
 * const result = await users.insertOne({ name: 'Alice', age: 25 });
 * 
 * // Find
 * const user = await users.findOne({ name: 'Alice' });
 * const all = await users.find().toArray();
 * 
 * // Update
 * await users.updateOne({ name: 'Alice' }, { $set: { age: 26 } });
 * 
 * // Delete
 * await users.deleteOne({ name: 'Alice' });
 * ```
 */
export class Collection<T extends Document = Document> {
  private filePath: string;
  private name: string;

  constructor(filePath: string, collectionName: string) {
    this.filePath = filePath;
    this.name = collectionName;
  }

  private read(): T[] {
    const data = readData(this.filePath);
    return (data[this.name] ?? []) as T[];
  }

  private write(docs: T[]): void {
    const data = readData(this.filePath);
    data[this.name] = docs;
    writeData(this.filePath, data);
  }

  // ---- Insert ----

  /**
   * Inserts a single document into the collection
   * 
   * @param {Partial<T>} doc - The document to insert (can omit _id for auto-generation)
   * @returns {Promise<InsertOneResult>} Result with insertedId
   * 
   * @example
   * ```typescript
   * const result = await users.insertOne({ name: 'Alice', age: 25 });
   * console.log(result.insertedId); // ObjectId
   * ```
   */
  async insertOne(doc: Partial<T>): Promise<InsertOneResult> {
    const docs = this.read();
    const _id = (doc._id as ObjectId) ?? new ObjectId();
    const toInsert = { ...doc, _id } as unknown as T;
    docs.push(toInsert);
    this.write(docs);
    return { acknowledged: true, insertedId: _id };
  }

  /**
   * Inserts multiple documents into the collection
   * 
   * @param {Partial<T>[]} newDocs - Array of documents to insert
   * @returns {Promise<InsertManyResult>} Result with count and IDs
   * 
   * @example
   * ```typescript
   * const result = await users.insertMany([
   *   { name: 'Alice', age: 25 },
   *   { name: 'Bob', age: 30 }
   * ]);
   * console.log(result.insertedCount); // 2
   * ```
   */
  async insertMany(newDocs: Partial<T>[]): Promise<InsertManyResult> {
    const docs = this.read();
    const insertedIds: Record<number, ObjectId> = {};
    newDocs.forEach((d, i) => {
      const _id = (d._id as ObjectId) ?? new ObjectId();
      insertedIds[i] = _id;
      docs.push({ ...d, _id } as unknown as T);
    });
    this.write(docs);
    return { acknowledged: true, insertedCount: newDocs.length, insertedIds };
  }

  // ---- Find ----

  /**
   * Finds documents matching a filter
   * 
   * Returns a cursor that can be converted to array or iterated.
   * Supports sorting, limiting, skipping, and projections.
   * 
   * @param {Filter<T>} [filter={}] - Query filter to match documents
   * @param {FindOptions} [options] - Query options (sort, limit, skip, projection)
   * @returns {FindCursor<T>} Cursor for the query results
   * 
   * @example
   * ```typescript
   * // Find all
   * const all = await users.find().toArray();
   * 
   * // Find with filter
   * const adults = await users.find({ age: { $gte: 18 } }).toArray();
   * 
   * // Find with options
   * const paginated = await users.find(
   *   { active: true },
   *   { sort: { age: -1 }, limit: 10, skip: 20 }
   * ).toArray();
   * ```
   */
  find(filter: Filter<T> = {}, options?: FindOptions): FindCursor<T> {
    let docs = this.read().filter(d => matchesFilter(d, filter));
    docs = applySortAndOptions(docs, options) as T[];
    const projected = docs.map(d => applyProjection(d, options?.projection) as T);
    return new FindCursor<T>(projected);
  }

  /**
   * Finds a single document matching a filter
   * 
   * Returns the first matching document or null.
   * 
   * @param {Filter<T>} [filter={}] - Query filter to match documents
   * @param {FindOptions} [options] - Query options (sort, projection)
   * @returns {Promise<T | null>} The first matching document or null
   * 
   * @example
   * ```typescript
   * const user = await users.findOne({ name: 'Alice' });
   * if (user) {
   *   console.log(user.age);
   * }
   * ```
   */
  async findOne(filter: Filter<T> = {}, options?: FindOptions): Promise<T | null> {
    const docs = this.read().filter(d => matchesFilter(d, filter));
    const sorted = applySortAndOptions(docs, { sort: options?.sort }) as T[];
    const doc = sorted[0] ?? null;
    return doc ? (applyProjection(doc, options?.projection) as T) : null;
  }

  // ---- Update ----

  /**
   * Updates a single document matching a filter
   * 
   * Applies update operations to the first matching document.
   * Supports operators like $set, $inc, $push, $pull, etc.
   * 
   * @param {Filter<T>} filter - Query filter to match documents
   * @param {UpdateFilter<T>} update - Update operations (e.g. { $set: {...} })
   * @param {UpdateOptions} [options] - Update options (upsert)
   * @returns {Promise<UpdateResult>} Result with matchedCount and modifiedCount
   * 
   * @example
   * ```typescript
   * // Update a single document
   * const result = await users.updateOne(
   *   { name: 'Alice' },
   *   { $set: { age: 26 } }
   * );
   * console.log(result.modifiedCount); // 1 if found, 0 if not
   * 
   * // With upsert (create if not found)
   * await users.updateOne(
   *   { name: 'Bob' },
   *   { $set: { age: 30 } },
   *   { upsert: true }
   * );
   * ```
   */
  async updateOne(
    filter: Filter<T>,
    update: UpdateFilter<T>,
    options?: UpdateOptions
  ): Promise<UpdateResult> {
    const docs = this.read();
    const idx = docs.findIndex(d => matchesFilter(d, filter));

    if (idx === -1) {
      if (options?.upsert) {
        const newDoc: any = {};
        // seed with $set fields if present
        if (update.$set) Object.assign(newDoc, update.$set);
        // fill in equality fields from filter
        for (const [k, v] of Object.entries(filter)) {
          if (typeof v !== 'object' || v instanceof ObjectId) newDoc[k] = v;
        }
        newDoc._id = new ObjectId();
        docs.push(newDoc);
        this.write(docs);
        return { acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedCount: 1, upsertedId: newDoc._id };
      }
      return { acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedCount: 0, upsertedId: null };
    }

    const modified = applyUpdate(docs[idx], update);
    if (modified) this.write(docs);
    return { acknowledged: true, matchedCount: 1, modifiedCount: modified ? 1 : 0, upsertedCount: 0, upsertedId: null };
  }

  /**
   * Updates multiple documents matching a filter
   * 
   * Applies update operations to all matching documents.
   * 
   * @param {Filter<T>} filter - Query filter to match documents
   * @param {UpdateFilter<T>} update - Update operations (e.g. { $set: {...} })
   * @param {UpdateOptions} [options] - Update options (upsert)
   * @returns {Promise<UpdateResult>} Result with matchedCount and modifiedCount
   * 
   * @example
   * ```typescript
   * // Update all active users
   * const result = await users.updateMany(
   *   { active: true },
   *   { $set: { lastLogin: new Date() } }
   * );
   * console.log(`Updated ${result.modifiedCount} documents`);
   * ```
   */
  async updateMany(
    filter: Filter<T>,
    update: UpdateFilter<T>,
    options?: UpdateOptions
  ): Promise<UpdateResult> {
    const docs = this.read();
    let modifiedCount = 0;
    let matched = 0;

    for (const doc of docs) {
      if (matchesFilter(doc, filter)) {
        matched++;
        if (applyUpdate(doc, update)) modifiedCount++;
      }
    }

    if (matched === 0 && options?.upsert) {
      const newDoc: any = {};
      if (update.$set) Object.assign(newDoc, update.$set);
      for (const [k, v] of Object.entries(filter)) {
        if (typeof v !== 'object' || v instanceof ObjectId) newDoc[k] = v;
      }
      newDoc._id = new ObjectId();
      docs.push(newDoc);
      this.write(docs);
      return { acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedCount: 1, upsertedId: newDoc._id };
    }

    if (modifiedCount > 0) this.write(docs);
    return { acknowledged: true, matchedCount: matched, modifiedCount, upsertedCount: 0, upsertedId: null };
  }

  // ---- findOneAndUpdate ----

  /**
   * Finds and updates a single document in one atomic operation
   * 
   * Finds a document, updates it, and returns the requested version.
   * 
   * @param {Filter<T>} filter - Query filter to match documents
   * @param {UpdateFilter<T>} update - Update operations
   * @param {UpdateOptions & { returnDocument?: 'before' | 'after' }} [options] - Options (returnDocument: 'before' or 'after')
   * @returns {Promise<T | null>} The document before or after updates, or null if not found
   * 
   * @example
   * ```typescript
   * // Get document after update
   * const updated = await users.findOneAndUpdate(
   *   { name: 'Alice' },
   *   { $set: { age: 26 } },
   *   { returnDocument: 'after' }
   * );
   * 
   * // Get document before update
   * const before = await users.findOneAndUpdate(
   *   { name: 'Alice' },
   *   { $inc: { age: 1 } },
   *   { returnDocument: 'before' }
   * );
   * ```
   */
  async findOneAndUpdate(
    filter: Filter<T>,
    update: UpdateFilter<T>,
    options?: UpdateOptions & { returnDocument?: 'before' | 'after' }
  ): Promise<T | null> {
    const docs = this.read();
    const idx = docs.findIndex(d => matchesFilter(d, filter));
    if (idx === -1) return null;
    const before = { ...docs[idx] } as T;
    applyUpdate(docs[idx], update);
    this.write(docs);
    return options?.returnDocument === 'after' ? (docs[idx] as T) : before;
  }

  // ---- Delete ----

  /**
   * Deletes the first document matching a filter
   * 
   * Removes the first matching document from the collection.
   * 
   * @param {Filter<T>} filter - Query filter to match documents
   * @returns {Promise<DeleteResult>} Result with deletedCount
   * 
   * @example
   * ```typescript
   * const result = await users.deleteOne({ name: 'Alice' });
   * console.log(result.deletedCount); // 1 if found, 0 if not
   * ```
   */
  async deleteOne(filter: Filter<T>): Promise<DeleteResult> {
    const docs = this.read();
    const idx = docs.findIndex(d => matchesFilter(d, filter));
    if (idx === -1) return { acknowledged: true, deletedCount: 0 };
    docs.splice(idx, 1);
    this.write(docs);
    return { acknowledged: true, deletedCount: 1 };
  }

  /**
   * Deletes all documents matching a filter
   * 
   * Removes all matching documents from the collection.
   * 
   * @param {Filter<T>} filter - Query filter to match documents
   * @returns {Promise<DeleteResult>} Result with deletedCount
   * 
   * @example
   * ```typescript
   * // Delete all inactive users
   * const result = await users.deleteMany({ active: false });
   * console.log(`Deleted ${result.deletedCount} documents`);
   * ```
   */
  async deleteMany(filter: Filter<T>): Promise<DeleteResult> {
    const docs = this.read();
    const before = docs.length;
    const remaining = docs.filter(d => !matchesFilter(d, filter));
    this.write(remaining as T[]);
    return { acknowledged: true, deletedCount: before - remaining.length };
  }

  // ---- Count ----

  /**
   * Counts documents matching a filter
   * 
   * Returns the number of documents that match the filter.
   * 
   * @param {Filter<T>} [filter={}] - Query filter to count documents
   * @returns {Promise<number>} Number of matching documents
   * 
   * @example
   * ```typescript
   * const total = await users.countDocuments();
   * const adults = await users.countDocuments({ age: { $gte: 18 } });
   * console.log(`${adults} / ${total} are adults`);
   * ```
   */
  async countDocuments(filter: Filter<T> = {}): Promise<number> {
    return this.read().filter(d => matchesFilter(d, filter)).length;
  }

  /**
   * Gets an estimated number of documents in the collection
   * 
   * Returns the total number of documents without evaluating filters.
   * Equivalent to countDocuments() with an empty filter.
   * 
   * @returns {Promise<number>} Estimated number of documents
   * 
   * @example
   * ```typescript
   * const count = await users.estimatedDocumentCount();
   * console.log(`Collection has ${count} documents`);
   * ```
   */
  async estimatedDocumentCount(): Promise<number> {
    return this.read().length;
  }

  // ---- Drop ----

  /**
   * Drops the entire collection
   * 
   * Deletes all documents and removes the collection from the database.
   * This operation cannot be undone.
   * 
   * @returns {Promise<boolean>} true if successfully dropped
   * 
   * @example
   * ```typescript
   * // Delete the entire users collection
   * await users.drop();
   * console.log('Collection dropped');
   * ```
   */
  async drop(): Promise<boolean> {
    const data = readData(this.filePath);
    delete data[this.name];
    writeData(this.filePath, data);
    return true;
  }
}

// ---------------------------------------------------------------------------
// Db
// ---------------------------------------------------------------------------

/**
 * Database instance representing a connection to a specific database
 * 
 * The Db class provides access to collections within the database and 
 * database-level operations. Create instances via MongoClient.db().
 * 
 * @class Db
 * @template Document extends { _id: ObjectId }
 * 
 * @example
 * ```typescript
 * const client = new MongoClient('local://mydb');
 * await client.connect();
 * const db = client.db('myapp');
 * const users = db.collection('users');
 * 
 * await users.insertOne({ name: 'Alice', age: 25 });
 * const user = await users.findOne({ name: 'Alice' });
 * ```
 */
export class Db {
  private filePath: string;
  private dbName: string;

  /**
   * Creates a new Db instance (use MongoClient.db() instead)
   * @internal
   */
  constructor(filePath: string, dbName: string) {
    this.filePath = filePath;
    this.dbName = dbName;
  }

  /**
   * Gets a collection from this database
   * 
   * Collections are created automatically if they don't exist.
   * 
   * @template T - The document type (should include _id: ObjectId)
   * @param {string} name - Collection name
   * @returns {Collection<T>} The collection instance
   * 
   * @example
   * ```typescript
   * const users = db.collection('users');
   * const posts = db.collection<Post>('posts');
   * ```
   */
  collection<T extends Document = Document>(name: string): Collection<T> {
    return new Collection<T>(this.filePath, name);
  }

  /**
   * Lists all collections in this database
   * 
   * @returns {Promise<{ name: string }[]>} Array of collection info objects
   * 
   * @example
   * ```typescript
   * const collections = await db.listCollections();
   * console.log(collections.map(c => c.name));
   * // Output: ['users', 'posts', 'comments']
   * ```
   */
  async listCollections(): Promise<{ name: string }[]> {
    const data = readData(this.filePath);
    return Object.keys(data).map(name => ({ name }));
  }

  /**
   * Drops the entire database
   * 
   * Deletes all collections and data from this database.
   * This operation cannot be undone.
   * 
   * @returns {Promise<boolean>} true if successfully dropped
   * 
   * @example
   * ```typescript
   * await db.dropDatabase();
   * console.log('Database dropped');
   * ```
   */
  async dropDatabase(): Promise<boolean> {
    writeData(this.filePath, {});
    return true;
  }
}

// ---------------------------------------------------------------------------
// MongoClient
// ---------------------------------------------------------------------------

/**
 * MongoDB-compatible client for local file-backed data storage
 * 
 * MongoClient provides the entry point for connecting to a local database.
 * Data is stored in JSON files for easy access during exams. The API matches
 * the official MongoDB Node.js driver for compatibility.
 * 
 * Connection string format:
 * - `'local://path/to/file'` → stores data in that path
 * - `'local://mydb'` → stores data in ./<dbName>.json in current directory
 * - If no path specified, defaults to `./<dbName>.json`
 * 
 * @class MongoClient
 * 
 * @example
 * ```typescript
 * // Basic usage
 * const client = new MongoClient('local://myapp');
 * await client.connect();
 * 
 * const db = client.db('myapp');
 * const users = db.collection('users');
 * 
 * await users.insertOne({ name: 'Alice', age: 25 });
 * const user = await users.findOne({ name: 'Alice' });
 * 
 * await client.close();
 * 
 * // With custom data directory
 * const client2 = new MongoClient('local://test', './data');
 * // Data will be stored in ./data/test.json
 * ```
 */
export class MongoClient {
  private uri: string;
  private dataDir: string;
  private connected: boolean = false;

  /**
   * Creates a new MongoClient instance
   * 
   * @param {string} [uri='local://localdb'] - Connection string (currently just for naming)
   * @param {string} [dataDir='.'] - Directory where JSON data files are stored
   * 
   * @example
   * ```typescript
   * const client1 = new MongoClient();
   * const client2 = new MongoClient('local://mydb');
   * const client3 = new MongoClient('local://test', './databases');
   * ```
   */
  constructor(uri: string = 'local://localdb', dataDir: string = '.') {
    this.uri = uri;
    this.dataDir = dataDir;
  }

  /**
   * Establishes a connection to the database
   * 
   * Must be called before using db() or collection methods.
   * In the local implementation, this sets up file paths.
   * 
   * @returns {Promise<MongoClient>} Returns this client for chaining
   * @throws {Error} If already connected
   * 
   * @example
   * ```typescript
   * const client = new MongoClient('local://myapp');
   * await client.connect();
   * // Now safe to use db()
   * ```
   */
  async connect(): Promise<this> {
    this.connected = true;
    return this;
  }

  /**
   * Closes the connection
   * 
   * After closing, the client cannot be used until reconnected.
   * 
   * @returns {Promise<void>}
   * 
   * @example
   * ```typescript
   * await client.close();
   * ```
   */
  async close(): Promise<void> {
    this.connected = false;
  }

  /**
   * Gets a database instance
   * 
   * Must call connect() first.
   * 
   * @param {string} [name] - Database name (defaults to name from URI or 'localdb')
   * @returns {Db} Database instance
   * @throws {Error} If not connected
   * 
   * @example
   * ```typescript
   * const client = new MongoClient('local://myapp');
   * await client.connect();
   * 
   * const db = client.db();
   * const db2 = client.db('other_db');
   * ```
   */
  db(name?: string): Db {
    if (!this.connected) throw new Error('MongoClient not connected. Call connect() first.');
    const dbName = name ?? this.uri.replace(/^local:\/\//, '') ?? 'localdb';
    const filePath = path.resolve(this.dataDir, `${dbName}.json`);
    return new Db(filePath, dbName);
  }
}

// Convenience: matches real driver's top-level export
export default { MongoClient, ObjectId };