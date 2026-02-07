# Vikunja MCP Server

A Model Context Protocol (MCP) server for interacting with [Vikunja](https://vikunja.io/), a self-hosted task management application.

## Features

This MCP server provides tools to:

- **Authentication**: Login to Vikunja
- **Projects**: List, create, update, and delete projects
- **Tasks**: List, create, update, and delete tasks
- **Labels**: List and create labels
- **User Info**: Get current user information

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VIKUNJA_URL` | Base URL of your Vikunja instance | Yes |
| `VIKUNJA_TOKEN` | API token for authentication (optional if using username/password) | No |
| `VIKUNJA_USERNAME` | Username for login (optional if using token) | No |
| `VIKUNJA_PASSWORD` | Password for login (optional if using token) | No |

### Using with Docker MCP Gateway

1. Build the Docker image:
   ```bash
   docker compose build
   ```

2. The server is automatically configured via the `custom.yaml` catalog in your docker-mcp-gateway setup.

## Available Tools

### Authentication
- `login` - Authenticate with username/password and get a token

### Projects
- `list_projects` - List all accessible projects
- `get_project` - Get project details
- `create_project` - Create a new project
- `update_project` - Update an existing project
- `delete_project` - Delete a project

### Tasks
- `list_tasks` - List tasks in a project
- `get_task` - Get task details
- `create_task` - Create a new task
- `update_task` - Update an existing task
- `delete_task` - Delete a task

### Labels
- `list_labels` - List all labels
- `create_label` - Create a new label

### User
- `get_user_info` - Get current user information

## Development

### Prerequisites

- Node.js 20+
- npm

### Setup

```bash
npm install
npm run build
npm start
```

### Build Docker Image

```bash
docker build -t vikunja-mcp-server:latest .
```

## License

MIT
