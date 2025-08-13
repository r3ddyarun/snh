export interface TreeNode {
  id: number;
  label: string;
  parentId?: number | null;
  children: TreeNode[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateNodeRequest {
  label: string;
  parentId?: number | null;
}

export interface CreateNodeResponse {
  id: number;
  label: string;
  parentId?: number | null;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface TreeFormData {
  label: string;
  parentId: number | null;
}
