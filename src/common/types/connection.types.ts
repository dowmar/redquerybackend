export interface ConnectionRecord {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  password: string;
  database_name: string;
  ssl_enabled: boolean;
  environment: string | null;
  color: string | null;
  created_at: string;
  updated_at: string;
}

export interface QueryHistoryRecord {
  id: string;
  connection_id: string | null;
  query: string;
  status: string;
  row_count: number;
  execution_time_ms: number;
  truncated: boolean;
  error_message: string | null;
  created_at: string;
}

export interface SnippetRecord {
  id: string;
  name: string;
  sql: string;
  created_at: string;
  updated_at: string;
}
