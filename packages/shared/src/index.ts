export type WorkspaceRole = "owner" | "member";

export interface ApiResponse<T> {
  data: T;
  message?: string;
}