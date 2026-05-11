# MongoLocal API Reference

**MongoLocal** is a file-backed MongoDB-compatible API designed for exam environments. It stores data in JSON files for easy access and debugging, while providing a familiar MongoDB interface.

## Quick Start

```typescript
import { MongoClient, ObjectId } from './mongolocal';

// 1. Create client and connect
const client = new MongoClient('local://myapp');
await client.connect();

// 2. Get database
const db = client.db('myapp');

// 3. Get collection  
const users = db.collection('users');

// 4. Insert documents
await users.insertOne({ name: 'Alice', age: 25 });
await users.insertMany([
  { name: 'Bob', age: 30 },
  { name: 'Charlie', age: 28 }
]);

// 5. Find documents
const alice = await users.findOne({ name: 'Alice' });
const allUsers = await users.find().toArray();
const adults = await users.find({ age: { $gte: 18 } }).toArray();

// 6. Update documents
await users.updateOne({ name: 'Alice' }, { $set: { age: 26 } });
await users.updateMany({ age: { $gte: 30 } }, { $set: { senior: true } });

// 7. Delete documents
await users.deleteOne({ name: 'Charlie' });
await users.deleteMany({ senior: true });

// 8. Count documents
const total = await users.countDocuments();
const count = await users.countDocuments({ age: { $gte: 18 } });

// 9. Close connection
await client.close();
```

---

## Core Classes

### MongoClient

The entry point for connecting to a local database.

#### Constructor
```typescript
new MongoClient(uri?: string, dataDir?: string)
```

- **uri** (default: `'local://localdb'`): Connection identifier. Unused in local mode but matches official MongoDB API.
- **dataDir** (default: `'.'`): Directory where JSON data files are stored.

#### Methods

**`async connect(): Promise<MongoClient>`**
- Establishes connection (required before using `db()`).
- Returns: this client for chaining.

**`async close(): Promise<void>`**
- Closes the connection.

**`db(name?: string): Db`**
- Gets a database instance.
- **name**: Database name (defaults to name extracted from URI).
- Throws: Error if not connected.

#### Example
```typescript
const client = new MongoClient('local://exam', './data');
await client.connect();
const db = client.db('exam');
await client.close();
```
This example stores the data in `./data/exam.json`.

---

### Db

Represents a database and provides access to collections.

#### Methods

**`collection<T>(name: string): Collection<T>`**
- Gets a collection from the database.
- Collections are created automatically if they don't exist.
- **T**: Generic type for documents in the collection (should extend `{ _id: ObjectId }`).
- Returns: Collection instance.

**`async listCollections(): Promise<{ name: string }[]>`**
- Lists all collections in the database.
- Returns: Array of collection info objects.

**`async dropDatabase(): Promise<boolean>`**
- Drops the entire database (deletes all collections and data).
- **This operation cannot be undone.**
- Returns: true if successful.

#### Example
```typescript
const db = client.db('myapp');

// Get collections
const users = db.collection('users');
const posts = db.collection<PostDocument>('posts');

// List all collections
const collections = await db.listCollections();
console.log(collections.map(c => c.name)); // ['users', 'posts']

// Drop everything
await db.dropDatabase();
```

---

### Collection<T>

Represents a collection of documents and provides CRUD operations.

#### Insert Operations

**`async insertOne(doc: T): Promise<InsertOneResult>`**
- Inserts a single document.
- **doc**: Document to insert (without `_id`; it's added automatically).
- Returns: `{ acknowledged: true, insertedId: ObjectId }`

```typescript
const result = await users.insertOne({ name: 'Alice', age: 25 });
console.log(result.insertedId); // ObjectId
```

**`async insertMany(docs: T[]): Promise<InsertManyResult>`**
- Inserts multiple documents.
- **docs**: Array of documents to insert.
- Returns: `{ acknowledged: true, insertedIds: ObjectId[] }`

```typescript
const result = await users.insertMany([
  { name: 'Bob', age: 30 },
  { name: 'Charlie', age: 28 }
]);
console.log(result.insertedIds); // [ObjectId, ObjectId, ...]
```

---

#### Find Operations

**`find(filter?: Filter<T>, options?: FindOptions): FindCursor<T>`**
- Finds documents matching a filter.
- **filter**: Query filter (default: `{}`).
- **options**: Query options (sort, limit, skip, projection).
- Returns: Cursor for lazy evaluation.

```typescript
// Convert to array
const all = await users.find().toArray();

// With filter
const adults = await users.find({ age: { $gte: 18 } }).toArray();

// With options
const results = await users.find(
  { active: true },
  {
    sort: { age: -1 },
    limit: 10,
    skip: 5,
    projection: { name: 1, age: 1 }
  }
).toArray();

// Iterate manually
for await (const doc of users.find({ age: { $gte: 18 } })) {
  console.log(doc.name);
}
```

**`async findOne(filter?: Filter<T>, options?: FindOptions): Promise<T | null>`**
- Finds the first document matching a filter.
- **filter**: Query filter (default: `{}`).
- **options**: Query options (sort, projection).
- Returns: Document or null if not found.

```typescript
const alice = await users.findOne({ name: 'Alice' });
if (alice) {
  console.log(alice.age);
}

// With sorting
const oldest = await users.findOne({}, { sort: { age: -1 } });
```

---

#### Update Operations

**`async updateOne(filter: Filter<T>, update: UpdateFilter<T>, options?: UpdateOptions): Promise<UpdateResult>`**
- Updates the first document matching a filter.
- **filter**: Query filter.
- **update**: Update operations (e.g., `{ $set: {...} }`).
- **options**: `{ upsert?: boolean }` - insert if not found.
- Returns: `{ acknowledged, matchedCount, modifiedCount, upsertedCount, upsertedId }`

```typescript
// Update existing
const result = await users.updateOne(
  { name: 'Alice' },
  { $set: { age: 26 } }
);
console.log(result.modifiedCount); // 0 or 1

// Upsert (create if not found)
await users.updateOne(
  { name: 'David' },
  { $set: { age: 32 } },
  { upsert: true }
);
```

**`async updateMany(filter: Filter<T>, update: UpdateFilter<T>, options?: UpdateOptions): Promise<UpdateResult>`**
- Updates all documents matching a filter.
- Same parameters and return as `updateOne`, but affects multiple documents.

```typescript
const result = await users.updateMany(
  { age: { $gte: 30 } },
  { $set: { senior: true } }
);
console.log(`Updated ${result.modifiedCount} documents`);
```

**`async findOneAndUpdate(filter: Filter<T>, update: UpdateFilter<T>, options?: { returnDocument?: 'before' | 'after' }): Promise<T | null>`**
- Finds and updates a document atomically.
- Returns the document before or after the update.

```typescript
// Get updated version
const updated = await users.findOneAndUpdate(
  { name: 'Alice' },
  { $inc: { age: 1 } },
  { returnDocument: 'after' }
);

// Get old version
const before = await users.findOneAndUpdate(
  { name: 'Alice' },
  { $set: { active: false } },
  { returnDocument: 'before' }
);
```

---

#### Delete Operations

**`async deleteOne(filter: Filter<T>): Promise<DeleteResult>`**
- Deletes the first document matching a filter.
- **filter**: Query filter.
- Returns: `{ acknowledged: true, deletedCount: 0 | 1 }`

```typescript
const result = await users.deleteOne({ name: 'Charlie' });
console.log(result.deletedCount); // 0 or 1
```

**`async deleteMany(filter: Filter<T>): Promise<DeleteResult>`**
- Deletes all documents matching a filter.
- Same return as `deleteOne`, but can delete multiple documents.

```typescript
const result = await users.deleteMany({ age: { $lt: 18 } });
console.log(`Deleted ${result.deletedCount} documents`);
```

---

#### Count & Management

**`async countDocuments(filter?: Filter<T>): Promise<number>`**
- Counts documents matching a filter.
- **filter**: Query filter (default: `{}`).

```typescript
const total = await users.countDocuments();
const adults = await users.countDocuments({ age: { $gte: 18 } });
```

**`async estimatedDocumentCount(): Promise<number>`**
- Gets total document count without evaluating filter (faster).
- Equivalent to `countDocuments({})`.

```typescript
const count = await users.estimatedDocumentCount();
```

**`async drop(): Promise<boolean>`**
- Drops the entire collection (deletes all documents).
- ⚠️ This operation cannot be undone.

```typescript
await users.drop();
```

---

## Query Filters

### Comparison Operators

```typescript
{ age: 25 }              // Exact match
{ age: { $eq: 25 } }     // Equal
{ age: { $ne: 25 } }     // Not equal
{ age: { $gt: 25 } }     // Greater than
{ age: { $gte: 25 } }    // Greater than or equal
{ age: { $lt: 25 } }     // Less than
{ age: { $lte: 25 } }    // Less than or equal
{ age: { $in: [25, 30, 35] } }     // In array
{ age: { $nin: [25, 30] } }        // Not in array
```

### Logical Operators

```typescript
{ $and: [{ age: { $gte: 18 } }, { active: true }] }
{ $or: [{ age: { $gt: 60 } }, { dept: 'admin' }] }
{ $nor: [{ age: { $lt: 18 } }, { banned: true }] }
{ $not: { age: { $gte: 65 } } }
```

### Array Operators

```typescript
{ tags: 'mongodb' }      // Contains string
{ tags: { $size: 3 } }   // Array length
{ scores: { $elemMatch: { $gte: 80 } } }  // Element matches condition
```

### Existence

```typescript
{ email: { $exists: true } }   // Field exists
{ email: { $exists: false } }  // Field doesn't exist
```

---

## Update Operators

```typescript
// $set: Set field value
{ $set: { age: 26, active: true } }

// $unset: Remove field
{ $unset: { tempField: "" } }

// $inc: Increment numeric field
{ $inc: { age: 1, score: 10 } }

// $push: Add element to array
{ $push: { tags: 'new-tag' } }

// $pull: Remove element from array
{ $pull: { tags: 'old-tag' } }

// $pop: Remove first/last element
{ $pop: { tags: -1 } }  // Remove first
{ $pop: { tags: 1 } }   // Remove last
```

---

## ObjectId

Represents MongoDB's 12-byte unique identifier.

```typescript
import { ObjectId } from './mongolocal';

// Generate new ID
const id = new ObjectId();

// From hex string
const id2 = new ObjectId('507f1f77bcf86cd799439011');

// Methods
id.toString();        // Get hex string
id.toHexString();     // Alias for toString()
id.equals(id2);       // Compare IDs
id.toJSON();          // For JSON serialization
```

---

## Find Options

```typescript
interface FindOptions {
  sort?: Record<string, 1 | -1>;     // 1 = ascending, -1 = descending
  limit?: number;                     // Max documents to return
  skip?: number;                      // Documents to skip
  projection?: Record<string, 0 | 1>; // Fields to include/exclude
}
```

### Projection Examples

```typescript
// Include fields
{ projection: { name: 1, age: 1 } }  // Only name, age, and _id

// Exclude fields
{ projection: { password: 0 } }      // Everything except password

// Always included: _id
// Always excluded by default: fields set to 0
```

---

## FindCursor

Represents a query cursor for lazy evaluation and iteration.

```typescript
const cursor = users.find({ age: { $gte: 18 } });

// Convert to array
const array = await cursor.toArray();

// Iterate manually
for await (const doc of cursor) {
  console.log(doc);
}

// Using forEach
await cursor.forEach(doc => {
  console.log(doc.name);
});
```

---

## Data Storage

MongoLocal stores data in JSON files:

```
project/
  myapp.json
  {
    "users": [
      { "_id": "507f1f77bcf...", "name": "Alice", "age": 25 },
      { "_id": "507f28ba18c...", "name": "Bob", "age": 30 }
    ],
    "posts": [
      { "_id": "507f28ba18e...", "title": "Hello", "userId": "507f1f77bcf..." }
    ]
  }
```

### Key Points:
- **One file per database** (e.g., `myapp.json` for database `myapp`)
- **Collections are top-level keys** in the JSON object
- **No transactions, limited concurrency**

---

## Complete Example

```typescript
import { MongoClient, ObjectId } from './mongolocal';

async function runExam() {
  const client = new MongoClient('local://exam', './data');
  await client.connect();

  const db = client.db('exam');
  const students = db.collection<{ name: string; score: number; passed: boolean }>('students');

  // Insert student records
  await students.insertMany([
    { name: 'Alice', score: 85, passed: true },
    { name: 'Bob', score: 72, passed: true },
    { name: 'Charlie', score: 45, passed: false },
    { name: 'Diana', score: 92, passed: true }
  ]);

  // Find passing students
  const passing = await students.find({ passed: true }).toArray();
  console.log(`${passing.length} students passed`);

  // Find top scorer
  const topScorer = await students.findOne({}, { sort: { score: -1 } });
  console.log(`Top scorer: ${topScorer?.name} with ${topScorer?.score}`);

  // Add bonus points to passing students
  await students.updateMany(
    { passed: true },
    { $inc: { score: 5 } }
  );

  // Count total students
  const total = await students.countDocuments();
  const avgScore = (await students.find().toArray())
    .reduce((sum, s) => sum + s.score, 0) / total;
  console.log(`Average score: ${avgScore.toFixed(2)}`);

  await client.close();
}

runExam().catch(console.error);
```
