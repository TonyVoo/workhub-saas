
# WorkHub Database Design

## 1. Database
- PostgreSQL
- Prisma ORM
- UUID primary keys
- Timestamp with timezone

## 2. Core Entities
- User
- Workspace
- WorkspaceMember
- Project
- Task
- Comment
- ActivityLog

## 3. Relationships
- User has many WorkspaceMembers.
- Workspace has many WorkspaceMembers.
- Workspace has many Projects.
- Project has many Tasks.
- WorkspaceMember can be assigned many Tasks.
- Task has many Comments.
- Workspace has many ActivityLogs.

## 4. Constraints
- User email must be unique.
- Workspace slug must be unique.
- (workspaceId, userId) must be unique.
- Task assignee must belong to the same workspace.
- Project and Task must belong to the same workspace.

## 5. Soft Delete
- Task uses deletedAt.
- null means active.
- non-null means deleted.
- Normal application queries exclude deleted tasks.

## 6. Tenant Isolation
- Every workspace-scoped query must validate membership.
- Never trust workspaceId supplied by the frontend.
- Verify resource ownership and membership on the backend.
- Cross-workspace access must be rejected.

## 7. Security
- Passwords are stored as secure hashes, never plaintext.
- Authorization is enforced server-side.
- Activity logs record important user actions.
