export interface ReleaseStep {
  id: number;
  releaseId: number;
  stepKey: string;
  completed: boolean;
  label: string;
}

export interface Release {
  id: number;
  name: string;
  dueDate: string;
  additionalInfo: string | null;
  createdAt: string;
  status: "planned" | "ongoing" | "done";
  steps: ReleaseStep[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error: string | null;
}
