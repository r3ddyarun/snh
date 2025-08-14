import {
  ChevronDown,
  ChevronRight,
  Edit,
  FileText,
  Folder,
  FolderOpen,
  Plus,
  Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { TreeNode } from '../types';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Separator } from './ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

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
  onDeleteNode,
}) => {
  const [isExpanded, setIsExpanded] = useState(level === 0);
  const [isHovered, setIsHovered] = useState(false);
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

  const getNodeIcon = () => {
    if (hasChildren) {
      return isExpanded ? (
        <div className='w-8 h-8 rounded-lg corporate-gradient flex items-center justify-center shadow-corporate'>
          <FolderOpen className='w-5 h-5 text-white' />
        </div>
      ) : (
        <div className='w-8 h-8 rounded-lg corporate-gradient-secondary flex items-center justify-center shadow-corporate'>
          <Folder className='w-5 h-5 text-white' />
        </div>
      );
    }
    return (
      <div className='w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center'>
        <FileText className='w-5 h-5 text-gray-500' />
      </div>
    );
  };

  return (
    <div className='group'>
      <Card
        className={cn(
          'transition-all duration-300 ease-in-out border-0 glass-card shadow-corporate hover:shadow-corporate-hover',
          'hover:bg-gradient-to-r hover:from-blue-50/80 hover:to-indigo-50/80',
          isHovered &&
            'bg-gradient-to-r from-blue-50/80 to-indigo-50/80 shadow-corporate-hover transform scale-[1.02]',
          level > 0 && 'ml-6',
          'animate-in fade-in-0 slide-in-from-left-2 duration-500'
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <CardContent className='p-3'>
          <div className='flex items-center gap-3'>
            {/* Expand/Collapse Icon */}
            {hasChildren ? (
              <Button
                variant='ghost'
                size='icon'
                className='h-8 w-8 p-0 corporate-gradient-accent hover:shadow-corporate transition-all duration-300 text-white'
                onClick={e => {
                  e.stopPropagation();
                  setIsExpanded(!isExpanded);
                }}
              >
                {isExpanded ? (
                  <ChevronDown className='w-4 h-4' />
                ) : (
                  <ChevronRight className='w-4 h-4' />
                )}
              </Button>
            ) : (
              <div className='w-8' />
            )}

            {/* Node Icon */}
            <div className='flex-shrink-0'>{getNodeIcon()}</div>

            {/* Node Content */}
            <div className='flex-1 min-w-0'>
              <div className='flex items-center gap-3'>
                <span className='font-medium text-gray-900 truncate'>{node.label}</span>
                {hasChildren && (
                  <Badge
                    variant='secondary'
                    className='corporate-gradient-accent text-white border-0 shadow-corporate'
                  >
                    {node.children.length} {node.children.length === 1 ? 'child' : 'children'}
                  </Badge>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div
              className={cn(
                'flex items-center gap-2 transition-all duration-300',
                isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2'
              )}
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 p-0 corporate-gradient-success hover:shadow-corporate text-white transition-all duration-300'
                      onClick={handleAddChild}
                    >
                      <Plus className='w-4 h-4' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Add child node</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 p-0 corporate-gradient-warning hover:shadow-corporate text-white transition-all duration-300'
                      onClick={handleEdit}
                    >
                      <Edit className='w-4 h-4' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Edit node</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 p-0 corporate-gradient-danger hover:shadow-corporate text-white transition-all duration-300'
                      onClick={handleDelete}
                    >
                      <Trash2 className='w-4 h-4' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      {hasChildren
                        ? `Delete "${node.label}" and all ${node.children.length} children`
                        : `Delete "${node.label}"`}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Children */}
      {isExpanded && hasChildren && (
        <div className='mt-2 space-y-2'>
          <Separator className='ml-8 w-px h-4 corporate-gradient-accent' />
          {node.children.map((child, index) => (
            <div key={child.id} className='relative'>
              {index < node.children.length - 1 && (
                <Separator
                  orientation='vertical'
                  className='absolute left-8 top-0 w-px h-full corporate-gradient-accent'
                />
              )}
              <TreeNodeComponent
                node={child}
                level={level + 1}
                onAddNode={onAddNode}
                onEditNode={onEditNode}
                onDeleteNode={onDeleteNode}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const TreeView: React.FC<TreeViewProps> = ({ nodes, onAddNode, onEditNode, onDeleteNode }) => {
  const handleAddRoot = () => {
    onAddNode(null);
  };

  if (nodes.length === 0) {
    return (
      <Card className='text-center py-16 glass-card shadow-corporate border-dashed border-2 border-white/30'>
        <CardContent className='p-8'>
          <div className='mx-auto w-20 h-20 corporate-gradient rounded-full flex items-center justify-center mb-6 shadow-corporate'>
            <Folder className='w-10 h-10 text-white' />
          </div>
          <h3 className='text-xl font-semibold text-gray-900 mb-3'>No tree nodes found</h3>
          <p className='text-gray-600 mb-8 text-lg'>Get started by creating your first root node</p>
          <Button
            onClick={handleAddRoot}
            className='inline-flex items-center gap-2 px-8 py-4 corporate-gradient text-white font-medium rounded-xl shadow-corporate hover:shadow-corporate-hover transition-all duration-300 transform hover:scale-105'
          >
            <Plus className='w-5 h-5' />
            Create Root Node
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className='space-y-3'>
      {nodes.map((node, index) => (
        <div key={node.id}>
          <TreeNodeComponent
            node={node}
            level={0}
            onAddNode={onAddNode}
            onEditNode={onEditNode}
            onDeleteNode={onDeleteNode}
          />
          {index < nodes.length - 1 && <Separator className='my-4 corporate-gradient-secondary' />}
        </div>
      ))}
    </div>
  );
};

export default TreeView;
