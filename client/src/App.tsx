import React, { useState, useEffect } from 'react';
import { TreeNode, TreeFormData } from './types';
import { treeApi } from './services/api';
import TreeView from './components/TreeView';
import NodeForm from './components/NodeForm';
import { Plus, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';

function App() {
  const [trees, setTrees] = useState<TreeNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<TreeNode | null>(null);
  const [selectedParentId, setSelectedParentId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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
    if (window.confirm(`Are you sure you want to delete "${node.label}" and all its children?`)) {
      try {
        await treeApi.deleteNode(node.id);
        setSuccessMessage(`Node "${node.label}" deleted successfully`);
        fetchTrees(); // Refresh the tree
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (err) {
        setError('Failed to delete node. Please try again.');
        console.error('Error deleting node:', err);
        setTimeout(() => setError(null), 5000);
      }
    }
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
          parentId: data.parentId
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
        if (node.children.length > 0) {
          collectNodes(node.children);
        }
      });
    };
    
    collectNodes(trees);
    return allNodes.filter(n => !editingNode || n.id !== editingNode.id);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading tree structure...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Tree Manager</h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchTrees}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              <button
                onClick={() => handleAddNode(null)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Root Node
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-green-800">{successMessage}</p>
          </div>
        )}

        {/* Tree View */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6">
            <TreeView
              nodes={trees}
              onAddNode={handleAddNode}
              onEditNode={handleEditNode}
              onDeleteNode={handleDeleteNode}
            />
          </div>
        </div>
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
    </div>
  );
}

export default App;
