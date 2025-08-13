import db from './connection';
import logger from '../utils/logger';

const sampleData = [
  { label: 'root', parentId: null },
  { label: 'bear', parentId: 1 },
  { label: 'frog', parentId: 1 },
  { label: 'cat', parentId: 2 },
  { label: 'dog', parentId: 2 },
  { label: 'elephant', parentId: 3 },
  { label: 'giraffe', parentId: 3 }
];

async function seedDatabase(): Promise<void> {
  try {
    await db.connect();
    
    // Check if data already exists
    const existingData = await db.query('SELECT COUNT(*) FROM trees');
    const count = parseInt(existingData.rows[0].count, 10);
    
    if (count > 1) { // More than just the root node
      logger.info('Database already contains data, skipping seed');
      return;
    }
    
    logger.info('Starting database seeding...');
    
    // Insert sample data
    for (const item of sampleData) {
      if (item.label === 'root') continue; // Skip root as it's already inserted by migration
      
      await db.query(
        'INSERT INTO trees (label, parent_id) VALUES ($1, $2)',
        [item.label, item.parentId]
      );
      
      logger.info(`Inserted: ${item.label} (parent: ${item.parentId || 'root'})`);
    }
    
    logger.info('Database seeding completed successfully');
    
    // Verify the data
    const result = await db.query('SELECT COUNT(*) FROM trees');
    logger.info(`Total nodes in database: ${result.rows[0].count}`);
    
  } catch (error) {
    logger.error('Database seeding failed:', error);
    throw error;
  } finally {
    await db.disconnect();
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      logger.info('Seeding process completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Seeding process failed:', error);
      process.exit(1);
    });
}

export { seedDatabase };
