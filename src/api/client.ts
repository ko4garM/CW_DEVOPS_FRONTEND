import { getServerUrl } from "../utils/serverUrl";

export interface Experiment {
  id: number;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface CreateExperiment {
  name: string;
  description: string;
}

export interface ExperimentResult {
  id: number;
  experiment_id: number;
  algorithm: string;
  input_size: number;
  execution_time_ms: number;
  memory_usage_mb: number;
  accuracy: number;
  created_at: string;
}

export interface CreateResult {
  algorithm: string;
  input_size: number;
  execution_time_ms: number;
  memory_usage_mb: number;
  accuracy: number;
}

export interface AlgorithmStatistics {
  algorithm: string;
  measurements: number;
  avg_execution_time_ms: number;
  avg_memory_usage_mb: number;
  avg_accuracy: number;
}

export interface ComparisonGroup {
  input_size: number;
  algorithms: AlgorithmStatistics[];
  fastest: string;
  most_memory_efficient: string;
  highest_accuracy: string;
}

export interface ComparisonResponse {
  experiment_id: number;
  comparisons: ComparisonGroup[];
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = getServerUrl().replace(/\/+$/, "");

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = `Ошибка сервера: ${response.status}`;

    try {
      const data = await response.json();
      message = data.error || message;
    } catch {
      // Если сервер вернул не JSON, используем сообщение по умолчанию.
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const api = {
  async checkHealth() {
    return request<{ status: string; service: string }>("/health");
  },

  async getExperiments() {
    const data = await request<Experiment[] | null>("/api/v1/experiments");
    return data ?? [];
  },

  async createExperiment(data: CreateExperiment) {
    return request<Experiment>("/api/v1/experiments", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getExperiment(id: number) {
    return request<Experiment>(`/api/v1/experiments/${id}`);
  },

  async deleteExperiment(id: number) {
    return request<{ message: string }>(`/api/v1/experiments/${id}`, {
      method: "DELETE",
    });
  },

  async getResults(id: number) {
    const data = await request<ExperimentResult[] | null>(
      `/api/v1/experiments/${id}/results`,
    );
    return data ?? [];
  },

  async createResult(id: number, data: CreateResult) {
    return request<ExperimentResult>(`/api/v1/experiments/${id}/results`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async compareExperiment(id: number) {
    return request<ComparisonResponse>(`/api/v1/experiments/${id}/compare`);
  },
};
