import React, { useState } from 'react';
import { TreeNode } from '../types';
import { ChevronRight, ChevronDown, Plus, Edit, Trash2 } from 'lucide-react';
import clsx from 'clsx';

interface TreeViewProps {
  nodes: TreeNode[];
  onAddNode: (parentId: number | null) => void;
  onEditNode: (node: TreeNode) => void;
  onDeleteNode: (node: TreeNode) => void;
}

interface TreeNodeProps {
  node: TreeNode;
  level: number;
  onAddNode: (parentId: number | null) => void;
  onEditNode: (node: TreeNode) => void;
  onDeleteNode: (node: TreeNode) => void;
}

const TreeNodeComponent: React.FC<TreeNodeProps> = ({ 
  node, 
  level, 
  onAddNode, 
  onEditNode, 
  onDeleteNode 
}) => {
  const [isExpanded, setIsExpanded] = useState(level === 0);
  const hasChildren = node.children && node.children.length > 0;

  const handleToggle = () => {
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleAddChild = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddNode(node.id);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEditNode(node);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteNode(node);
  };

  return (
    <div className="select-none">
      <div
        className={clsx(
          "flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer",
          "border border-transparent hover:border-gray-200"
        )}
        style={{ paddingLeft: `${level * 20 + 12}px` }}
        onClick={handleToggle}
      >
        {/* Expand/Collapse Icon */}
        {hasChildren ? (
          <button
            className="p-1 hover:bg-gray-200 rounded transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-600" />
            )}
          </button>
        ) : (
          <div className="w-6" />
        )}

        {/* Node Label */}
        <span className="flex-1 font-medium text-gray-800">
          {node.label}
        </span>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleAddChild}
            className="p-1.5 hover:bg-blue-100 text-blue-600 rounded transition-colors"
            title="Add child node"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={handleEdit}
            className="p-1.5 hover:bg-yellow-100 text-yellow-600 rounded transition-colors"
            title="Edit node"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={handleDelete}
            className="p-1.5 hover:bg-red-100 text-red-600 rounded transition-colors"
            title="Delete node"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Children */}
      {isExpanded && hasChildren && (
        <div className="ml-4 border-l border-gray-200">
          {node.children.map((child) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              level={level + 1}
              onAddNode={onAddNode}
              onEditNode={onEditNode}
              onDeleteNode={onDeleteNode}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const TreeView: React.FC<TreeViewProps> = ({ 
  nodes, 
  onAddNode, 
  onEditNode, 
  onDeleteNode 
}) => {
  const handleAddRoot = () => {
    onAddNode(null);
  };

  if (nodes.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 mb-4">No tree nodes found</div>
        <button
          onClick={handleAddRoot}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Root Node
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {nodes.map((node) => (
        <TreeNodeComponent
          key={node.id}
          node={node}
          level={0}
          onAddNode={onAddNode}
          onEditNode={onEditNode}
          onDeleteNode={onDeleteNode}
        />
      ))}
    </div>
  );
};

export default TreeView;
