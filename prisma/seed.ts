import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean up existing data
  await prisma.treeNode.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Technology',
        description: 'Technology-related nodes',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Business',
        description: 'Business-related nodes',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Personal',
        description: 'Personal-related nodes',
      },
    }),
  ]);

  console.log('✅ Categories created:', categories.length);

  // Create root nodes
  const rootNodes = await Promise.all([
    prisma.treeNode.create({
      data: {
        label: 'Root Technology',
        categories: {
          connect: [{ id: categories[0].id }],
        },
      },
    }),
    prisma.treeNode.create({
      data: {
        label: 'Root Business',
        categories: {
          connect: [{ id: categories[1].id }],
        },
      },
    }),
    prisma.treeNode.create({
      data: {
        label: 'Root Personal',
        categories: {
          connect: [{ id: categories[2].id }],
        },
      },
    }),
  ]);

  console.log('✅ Root nodes created:', rootNodes.length);

  // Create child nodes for Technology
  const techChildren = await Promise.all([
    prisma.treeNode.create({
      data: {
        label: 'Programming Languages',
        parentId: rootNodes[0].id,
        categories: {
          connect: [{ id: categories[0].id }],
        },
      },
    }),
    prisma.treeNode.create({
      data: {
        label: 'Frameworks',
        parentId: rootNodes[0].id,
        categories: {
          connect: [{ id: categories[0].id }],
        },
      },
    }),
  ]);

  // Create grandchild nodes
  await Promise.all([
    prisma.treeNode.create({
      data: {
        label: 'JavaScript',
        parentId: techChildren[0].id,
        categories: {
          connect: [{ id: categories[0].id }],
        },
      },
    }),
    prisma.treeNode.create({
      data: {
        label: 'TypeScript',
        parentId: techChildren[0].id,
        categories: {
          connect: [{ id: categories[0].id }],
        },
      },
    }),
    prisma.treeNode.create({
      data: {
        label: 'React',
        parentId: techChildren[1].id,
        categories: {
          connect: [{ id: categories[0].id }],
        },
      },
    }),
    prisma.treeNode.create({
      data: {
        label: 'Node.js',
        parentId: techChildren[1].id,
        categories: {
          connect: [{ id: categories[0].id }],
        },
      },
    }),
  ]);

  // Create child nodes for Business
  await Promise.all([
    prisma.treeNode.create({
      data: {
        label: 'Marketing',
        parentId: rootNodes[1].id,
        categories: {
          connect: [{ id: categories[1].id }],
        },
      },
    }),
    prisma.treeNode.create({
      data: {
        label: 'Sales',
        parentId: rootNodes[1].id,
        categories: {
          connect: [{ id: categories[1].id }],
        },
      },
    }),
  ]);

  // Create child nodes for Personal
  await Promise.all([
    prisma.treeNode.create({
      data: {
        label: 'Health',
        parentId: rootNodes[2].id,
        categories: {
          connect: [{ id: categories[2].id }],
        },
      },
    }),
    prisma.treeNode.create({
      data: {
        label: 'Hobbies',
        parentId: rootNodes[2].id,
        categories: {
          connect: [{ id: categories[2].id }],
        },
      },
    }),
  ]);

  console.log('✅ Child nodes created successfully');

  // Verify the tree structure
  const allNodes = await prisma.treeNode.findMany({
    include: {
      parent: true,
      children: true,
      categories: true,
    },
    orderBy: [{ parentId: 'asc' }, { createdAt: 'asc' }],
  });

  console.log('📊 Database seeding completed!');
  console.log(`Total nodes: ${allNodes.length}`);
  console.log(`Root nodes: ${allNodes.filter(n => n.parentId === null).length}`);
  console.log(`Categories: ${categories.length}`);

  // Display tree structure
  console.log('\n🌳 Tree Structure:');
  const rootNodesWithChildren = allNodes.filter(n => n.parentId === null);

  function displayTree(node: any, level: number = 0) {
    const indent = '  '.repeat(level);
    const categories = node.categories.map((c: any) => c.name).join(', ');
    console.log(`${indent}${node.label} (ID: ${node.id}) [${categories}]`);

    const children = allNodes.filter(n => n.parentId === node.id);
    children.forEach(child => displayTree(child, level + 1));
  }

  rootNodesWithChildren.forEach(node => displayTree(node));
}

main()
  .catch(e => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
