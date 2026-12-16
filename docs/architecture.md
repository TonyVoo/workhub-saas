# WorkHub Architecture

## Architecture Style

Modular monorepo with independently organized frontend and backend applications.

## Applications

### Web
- Next.js
- React
- TypeScript

### API
- Node.js
- Express
- TypeScript
- Prisma ORM
- Zod validation

### Shared
- Shared TypeScript types
- Shared validation schemas

## Database

- PostgreSQL
- Relational data model
- Workspace-based multi-tenancy

## Authorization

Initial workspace roles:
- owner
- member

Users can access workspace resources only when they
have valid membership in the relevant workspace.

## Data Integrity

- Email addresses must be unique.
- Workspace membership must be unique per user/workspace pair.
- Task assignees must belong to the relevant workspace.
- Soft deletion is required for tasks.

## Security Principles

- Cookie-based authentication
- Server-side authorization
- Input validation
- Secure HTTP headers
- Environment variables for secrets
