// Mock database configuration for WebContainer environment
// In production, this would connect to a real MongoDB instance

let isConnected = false;
const mockData = {
  users: [],
  jobs: [],
  applications: [],
  companies: []
};

const connectDB = async () => {
  try {
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    isConnected = true;
    console.log('✅ Mock Database Connected (In-Memory Storage)');
    console.log('📝 Note: Using in-memory storage. Data will not persist between restarts.');
    
    return { connection: { host: 'localhost (mock)' } };
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

// Mock database operations
export const mockDB = {
  isConnected: () => isConnected,
  getData: (collection) => mockData[collection] || [],
  insertOne: (collection, data) => {
    if (!mockData[collection]) mockData[collection] = [];
    const item = { ...data, _id: Date.now().toString() };
    mockData[collection].push(item);
    return item;
  },
  findOne: (collection, query) => {
    if (!mockData[collection]) return null;
    return mockData[collection].find(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });
  },
  find: (collection, query = {}) => {
    if (!mockData[collection]) return [];
    if (Object.keys(query).length === 0) return mockData[collection];
    return mockData[collection].filter(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });
  },
  updateOne: (collection, query, update) => {
    if (!mockData[collection]) return null;
    const index = mockData[collection].findIndex(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });
    if (index !== -1) {
      mockData[collection][index] = { ...mockData[collection][index], ...update };
      return mockData[collection][index];
    }
    return null;
  },
  deleteOne: (collection, query) => {
    if (!mockData[collection]) return null;
    const index = mockData[collection].findIndex(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });
    if (index !== -1) {
      return mockData[collection].splice(index, 1)[0];
    }
    return null;
  }
};

export default connectDB;