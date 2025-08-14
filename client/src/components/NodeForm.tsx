import { Plus, Save, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { cn } from '../lib/utils';
import { TreeFormData, TreeNode } from '../types';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface NodeFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TreeFormData) => void;
  node?: TreeNode | null;
  parentId?: number | null;
  availableParents?: TreeNode[];
}

const NodeForm: React.FC<NodeFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  node,
  parentId,
  availableParents = [],
}) => {
  const [formData, setFormData] = useState<TreeFormData>({
    label: '',
    parentId: null,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const isEditing = !!node;
  const title = isEditing ? 'Edit Node' : 'Add New Node';

  useEffect(() => {
    if (node) {
      setFormData({
        label: node.label,
        parentId: node.parentId || null,
      });
    } else {
      setFormData({
        label: '',
        parentId,
      });
    }
    setErrors({});
  }, [node, parentId]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.label.trim()) {
      newErrors.label = 'Label is required';
    } else if (formData.label.length > 255) {
      newErrors.label = 'Label must be less than 255 characters';
    }

    if (formData.parentId !== null && formData.parentId <= 0) {
      newErrors.parentId = 'Invalid parent ID';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
      onClose();
    }
  };

  const handleClose = () => {
    setFormData({ label: '', parentId: null });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
      <Card className='w-full max-w-md animate-slide-up glass-card shadow-corporate'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-4'>
          <CardTitle className='text-xl font-semibold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent'>
            {title}
          </CardTitle>
          <Button
            variant='ghost'
            size='icon'
            onClick={handleClose}
            className='h-8 w-8 p-0 glass hover:bg-white/20 transition-all duration-300'
          >
            <X className='w-4 h-4' />
          </Button>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className='space-y-4'>
            {/* Label Input */}
            <div className='space-y-2'>
              <label htmlFor='label' className='text-sm font-medium text-gray-700'>
                Node Label *
              </label>
              <input
                type='text'
                id='label'
                value={formData.label}
                onChange={e => setFormData({ ...formData, label: e.target.value })}
                className={cn(
                  'w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-300 glass',
                  errors.label
                    ? 'border-red-300/50 focus:ring-red-500 focus:border-red-400'
                    : 'border-white/30 focus:ring-blue-500 focus:border-blue-400'
                )}
                placeholder='Enter node label'
                maxLength={255}
              />
              {errors.label && <p className='text-sm text-red-600'>{errors.label}</p>}
            </div>

            {/* Parent Selection */}
            <div className='space-y-2'>
              <label htmlFor='parentId' className='text-sm font-medium text-gray-700'>
                Parent Node
              </label>
              <select
                id='parentId'
                value={formData.parentId || ''}
                onChange={e =>
                  setFormData({
                    ...formData,
                    parentId: e.target.value ? parseInt(e.target.value) : null,
                  })
                }
                className='w-full px-4 py-3 border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 glass'
              >
                <option value=''>No parent (root node)</option>
                {availableParents.map(parent => (
                  <option key={parent.id} value={parent.id}>
                    {parent.label}
                  </option>
                ))}
              </select>
              {errors.parentId && <p className='text-sm text-red-600'>{errors.parentId}</p>}
            </div>

            {/* Action Buttons */}
            <div className='flex items-center justify-end gap-3 pt-4'>
              <Button
                type='button'
                variant='outline'
                onClick={handleClose}
                className='px-4 py-2 glass hover:bg-white/20 transition-all duration-300'
              >
                Cancel
              </Button>
              <Button
                type='submit'
                className='inline-flex items-center gap-2 px-4 py-2 corporate-gradient text-white shadow-corporate hover:shadow-corporate-hover transform hover:scale-105 transition-all duration-300'
              >
                {isEditing ? (
                  <>
                    <Save className='w-4 h-4' />
                    Save Changes
                  </>
                ) : (
                  <>
                    <Plus className='w-4 h-4' />
                    Add Node
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default NodeForm;
