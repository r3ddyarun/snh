import { AlertCircle, CheckCircle, Minus, Plus, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import NodeForm from './components/NodeForm';
import TreeView from './components/TreeView';
import { Button } from './components/ui/button';
import { Card, CardContent } from './components/ui/card';
import { treeApi } from './services/api';
import { TreeFormData, TreeNode } from './types';

function App() {
  const [trees, setTrees] = useState<TreeNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<TreeNode | null>(null);
  const [selectedParentId, setSelectedParentId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    node: TreeNode;
    descendants: TreeNode[];
    isOpen: boolean;
  } | null>(null);

  // Fetch trees on component mount
  useEffect(() => {
    fetchTrees();
  }, []);

  const fetchTrees = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await treeApi.getAllTrees();
      setTrees(data);
    } catch (err) {
      setError('Failed to fetch trees. Please try again.');
      console.error('Error fetching trees:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNode = (parentId: number | null) => {
    setSelectedParentId(parentId);
    setEditingNode(null);
    setIsFormOpen(true);
  };

  const handleEditNode = (node: TreeNode) => {
    setEditingNode(node);
    setSelectedParentId(null);
    setIsFormOpen(true);
  };

  const handleDeleteNode = async (node: TreeNode) => {
    try {
      // Get descendants information
      const descendants = await treeApi.getDescendants(node.id);

      // Show confirmation dialog with descendants
      setDeleteConfirmation({
        node,
        descendants,
        isOpen: true,
      });
    } catch (err) {
      setError('Failed to get node information. Please try again.');
      console.error('Error getting node information:', err);
      setTimeout(() => setError(null), 5000);
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirmation) return;

    try {
      const result = await treeApi.deleteNode(deleteConfirmation.node.id);

      if (result.success) {
        setSuccessMessage(
          `Node "${deleteConfirmation.node.label}" and all descendants deleted successfully`
        );
        fetchTrees(); // Refresh the tree
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setError(result.error || 'Failed to delete node');
        setTimeout(() => setError(null), 5000);
      }
    } catch (err) {
      setError('Failed to delete node. Please try again.');
      console.error('Error deleting node:', err);
      setTimeout(() => setError(null), 5000);
    } finally {
      setDeleteConfirmation(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmation(null);
  };

  const handleFormSubmit = async (data: TreeFormData) => {
    try {
      if (editingNode) {
        // Update existing node
        await treeApi.updateNode(editingNode.id, data.label);
        setSuccessMessage(`Node "${data.label}" updated successfully`);
      } else {
        // Create new node
        await treeApi.createNode({
          label: data.label,
          parentId: data.parentId,
        });
        setSuccessMessage(`Node "${data.label}" created successfully`);
      }

      fetchTrees(); // Refresh the tree
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError('Failed to save node. Please try again.');
      console.error('Error saving node:', err);
      setTimeout(() => setError(null), 5000);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingNode(null);
    setSelectedParentId(null);
  };

  // Get all available parent nodes for the form
  const getAvailableParents = (): TreeNode[] => {
    const allNodes: TreeNode[] = [];

    const collectNodes = (nodes: TreeNode[]) => {
      nodes.forEach(node => {
        allNodes.push(node);
        if (node.children?.length) {
          collectNodes(node.children);
        }
      });
    };

    collectNodes(trees);
    return allNodes.filter(n => !editingNode || n.id !== editingNode.id);
  };

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <Card className='text-center p-8 shadow-corporate glass-card'>
          <CardContent className='p-0'>
            <div className='w-16 h-16 mx-auto mb-4 rounded-full corporate-gradient-accent flex items-center justify-center'>
              <RefreshCw className='w-8 h-8 text-white animate-spin' />
            </div>
            <p className='text-gray-700 font-medium'>Loading tree structure...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className='min-h-screen relative'>
      {/* Background decorative elements */}
      <div className='absolute inset-0 overflow-hidden pointer-events-none'>
        <div className='absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl'></div>
        <div className='absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl'></div>
        <div className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-indigo-400/10 to-purple-400/10 rounded-full blur-3xl'></div>
      </div>
      {/* Header */}
      <header className='glass-card shadow-corporate border-b border-white/20 relative z-20'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between h-20'>
            <div className='flex items-center'>
              <div className='w-10 h-10 rounded-xl corporate-gradient mr-4 flex items-center justify-center'>
                <span className='text-white font-bold text-xl'>🌳</span>
              </div>
              <h1 className='text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent'>
                Tree Manager
              </h1>
            </div>
            <div className='flex items-center gap-3'>
              <Button
                variant='outline'
                onClick={fetchTrees}
                className='inline-flex items-center gap-2 glass hover:bg-white/20 transition-all duration-300'
              >
                <RefreshCw className='w-4 h-4' />
                Refresh
              </Button>
              <Button
                onClick={() => handleAddNode(null)}
                className='inline-flex items-center gap-2 corporate-gradient text-white shadow-corporate hover:shadow-corporate-hover transform hover:scale-105 transition-all duration-300'
              >
                <Plus className='w-4 h-4' />
                Add Root Node
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10'>
        {/* Messages */}
        {error && (
          <Card className='mb-6 glass-card shadow-corporate border-red-200/50'>
            <CardContent className='p-4 flex items-center gap-3'>
              <div className='w-8 h-8 rounded-full corporate-gradient-danger flex items-center justify-center'>
                <AlertCircle className='w-4 h-4 text-white' />
              </div>
              <p className='text-red-800 font-medium'>{error}</p>
            </CardContent>
          </Card>
        )}

        {successMessage && (
          <Card className='mb-6 glass-card shadow-corporate border-green-200/50'>
            <CardContent className='p-4 flex items-center gap-3'>
              <div className='w-8 h-8 rounded-full corporate-gradient-success flex items-center justify-center'>
                <CheckCircle className='w-4 h-4 text-white' />
              </div>
              <p className='text-green-800 font-medium'>{successMessage}</p>
            </CardContent>
          </Card>
        )}

        {/* Tree View */}
        <Card className='glass-card shadow-corporate hover:shadow-corporate-hover transition-all duration-300'>
          <CardContent className='p-6'>
            <TreeView
              nodes={trees}
              onAddNode={handleAddNode}
              onEditNode={handleEditNode}
              onDeleteNode={handleDeleteNode}
            />
          </CardContent>
        </Card>
      </main>

      {/* Node Form Modal */}
      <NodeForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
        node={editingNode}
        parentId={selectedParentId}
        availableParents={getAvailableParents()}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
          <Card className='max-w-md w-full glass-card shadow-corporate'>
            <CardContent className='p-6'>
              <div className='flex items-center gap-3 mb-4'>
                <div className='w-12 h-12 corporate-gradient-danger rounded-full flex items-center justify-center'>
                  <Minus className='w-6 h-6 text-white' />
                </div>
                <div>
                  <h3 className='text-lg font-semibold text-gray-900'>Delete Node</h3>
                  <p className='text-sm text-gray-600'>This action cannot be undone</p>
                </div>
              </div>

              <div className='mb-6'>
                <p className='text-gray-800 mb-3'>
                  Are you sure you want to delete{' '}
                  <span className='font-semibold'>"{deleteConfirmation.node.label}"</span>?
                </p>

                {deleteConfirmation.descendants.length > 0 && (
                  <div className='glass border-red-200/50 rounded-lg p-3'>
                    <p className='text-sm text-red-800 font-medium mb-2'>
                      ⚠️ This will also delete {deleteConfirmation.descendants.length} descendant
                      node
                      {deleteConfirmation.descendants.length !== 1 ? 's' : ''}:
                    </p>
                    <div className='max-h-32 overflow-y-auto'>
                      {deleteConfirmation.descendants.map(descendant => (
                        <div key={descendant.id} className='text-sm text-red-700 py-1'>
                          • {descendant.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className='flex gap-3 justify-end'>
                <Button
                  variant='outline'
                  onClick={cancelDelete}
                  className='glass hover:bg-white/20'
                >
                  Cancel
                </Button>
                <Button
                  variant='destructive'
                  onClick={confirmDelete}
                  className='corporate-gradient-danger text-white shadow-corporate hover:shadow-corporate-hover'
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default App;
