import React, { useState, useEffect } from 'react';
import { TreeNode, TreeFormData } from '../types';
import { X, Save, Plus } from 'lucide-react';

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
  availableParents = []
}) => {
  const [formData, setFormData] = useState<TreeFormData>({
    label: '',
    parentId: null
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const isEditing = !!node;
  const title = isEditing ? 'Edit Node' : 'Add New Node';

  useEffect(() => {
    if (node) {
      setFormData({
        label: node.label,
        parentId: node.parentId || null
      });
    } else {
      setFormData({
        label: '',
        parentId: parentId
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Label Input */}
          <div>
            <label htmlFor="label" className="block text-sm font-medium text-gray-700 mb-2">
              Node Label *
            </label>
            <input
              type="text"
              id="label"
              value={formData.label}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              className={`
                w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500
                ${errors.label ? 'border-red-300' : 'border-gray-300'}
              `}
              placeholder="Enter node label"
              maxLength={255}
            />
            {errors.label && (
              <p className="mt-1 text-sm text-red-600">{errors.label}</p>
            )}
          </div>

          {/* Parent Selection */}
          <div>
            <label htmlFor="parentId" className="block text-sm font-medium text-gray-700 mb-2">
              Parent Node
            </label>
            <select
              id="parentId"
              value={formData.parentId || ''}
              onChange={(e) => setFormData({ 
                ...formData, 
                parentId: e.target.value ? parseInt(e.target.value) : null 
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">No parent (root node)</option>
              {availableParents.map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.label}
                </option>
              ))}
            </select>
            {errors.parentId && (
              <p className="mt-1 text-sm text-red-600">{errors.parentId}</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {isEditing ? (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add Node
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NodeForm;
