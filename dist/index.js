#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
// Configuration
const VIKUNJA_URL = process.env.VIKUNJA_URL || "http://localhost:3456";
const VIKUNJA_TOKEN = process.env.VIKUNJA_TOKEN || "";
const VIKUNJA_USERNAME = process.env.VIKUNJA_USERNAME || "";
const VIKUNJA_PASSWORD = process.env.VIKUNJA_PASSWORD || "";
// Helper function for API calls
async function vikunjaRequest(endpoint, method = "GET", body, token) {
    const url = `${VIKUNJA_URL}/api/v1${endpoint}`;
    const headers = {
        "Content-Type": "application/json",
    };
    // Use provided token, or fall back to environment token
    const authToken = token || VIKUNJA_TOKEN;
    if (authToken) {
        headers["Authorization"] = `Bearer ${authToken}`;
    }
    const options = {
        method,
        headers,
    };
    if (body && (method === "POST" || method === "PUT" || method === "PATCH")) {
        options.body = JSON.stringify(body);
    }
    const response = await fetch(url, options);
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Vikunja API error (${response.status}): ${errorText}`);
    }
    // Handle empty responses
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        return await response.json();
    }
    return null;
}
// Login to get token
async function login(username, password) {
    const response = await fetch(`${VIKUNJA_URL}/api/v1/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Login failed (${response.status}): ${errorText}`);
    }
    const data = await response.json();
    return data.token;
}
// Server setup
const server = new Server({
    name: "vikunja-mcp-server",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// Tool handlers
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "login",
                description: "Authenticate with Vikunja and get an access token",
                inputSchema: {
                    type: "object",
                    properties: {
                        username: {
                            type: "string",
                            description: "Vikunja username",
                        },
                        password: {
                            type: "string",
                            description: "Vikunja password",
                        },
                    },
                    required: ["username", "password"],
                },
            },
            {
                name: "list_projects",
                description: "List all projects accessible to the user",
                inputSchema: {
                    type: "object",
                    properties: {
                        page: {
                            type: "number",
                            description: "Page number for pagination (default: 1)",
                        },
                    },
                },
            },
            {
                name: "get_project",
                description: "Get details of a specific project",
                inputSchema: {
                    type: "object",
                    properties: {
                        project_id: {
                            type: "number",
                            description: "ID of the project",
                        },
                    },
                    required: ["project_id"],
                },
            },
            {
                name: "create_project",
                description: "Create a new project",
                inputSchema: {
                    type: "object",
                    properties: {
                        title: {
                            type: "string",
                            description: "Project title",
                        },
                        description: {
                            type: "string",
                            description: "Project description (optional)",
                        },
                        parent_project_id: {
                            type: "number",
                            description: "ID of parent project for nested projects (optional)",
                        },
                    },
                    required: ["title"],
                },
            },
            {
                name: "update_project",
                description: "Update an existing project",
                inputSchema: {
                    type: "object",
                    properties: {
                        project_id: {
                            type: "number",
                            description: "ID of the project to update",
                        },
                        title: {
                            type: "string",
                            description: "New project title",
                        },
                        description: {
                            type: "string",
                            description: "New project description",
                        },
                    },
                    required: ["project_id"],
                },
            },
            {
                name: "delete_project",
                description: "Delete a project",
                inputSchema: {
                    type: "object",
                    properties: {
                        project_id: {
                            type: "number",
                            description: "ID of the project to delete",
                        },
                    },
                    required: ["project_id"],
                },
            },
            {
                name: "list_tasks",
                description: "List tasks in a project",
                inputSchema: {
                    type: "object",
                    properties: {
                        project_id: {
                            type: "number",
                            description: "ID of the project",
                        },
                        page: {
                            type: "number",
                            description: "Page number for pagination (default: 1)",
                        },
                    },
                    required: ["project_id"],
                },
            },
            {
                name: "get_task",
                description: "Get details of a specific task",
                inputSchema: {
                    type: "object",
                    properties: {
                        task_id: {
                            type: "number",
                            description: "ID of the task",
                        },
                    },
                    required: ["task_id"],
                },
            },
            {
                name: "create_task",
                description: "Create a new task in a project",
                inputSchema: {
                    type: "object",
                    properties: {
                        project_id: {
                            type: "number",
                            description: "ID of the project",
                        },
                        title: {
                            type: "string",
                            description: "Task title",
                        },
                        description: {
                            type: "string",
                            description: "Task description (optional)",
                        },
                        priority: {
                            type: "number",
                            description: "Task priority (1-5, optional)",
                        },
                        due_date: {
                            type: "string",
                            description: "Due date in ISO format (optional)",
                        },
                        labels: {
                            type: "array",
                            items: { type: "number" },
                            description: "Array of label IDs (optional)",
                        },
                    },
                    required: ["project_id", "title"],
                },
            },
            {
                name: "update_task",
                description: "Update an existing task. Note: To update labels, use the update_task_labels tool instead.",
                inputSchema: {
                    type: "object",
                    properties: {
                        task_id: {
                            type: "number",
                            description: "ID of the task to update",
                        },
                        title: {
                            type: "string",
                            description: "New task title",
                        },
                        description: {
                            type: "string",
                            description: "New task description",
                        },
                        priority: {
                            type: "number",
                            description: "New task priority (1-5)",
                        },
                        due_date: {
                            type: "string",
                            description: "New due date in ISO format",
                        },
                        done: {
                            type: "boolean",
                            description: "Whether the task is completed",
                        },
                    },
                    required: ["task_id"],
                },
            },
            {
                name: "delete_task",
                description: "Delete a task",
                inputSchema: {
                    type: "object",
                    properties: {
                        task_id: {
                            type: "number",
                            description: "ID of the task to delete",
                        },
                    },
                    required: ["task_id"],
                },
            },
            {
                name: "list_labels",
                description: "List all labels",
                inputSchema: {
                    type: "object",
                    properties: {
                        project_id: {
                            type: "number",
                            description: "Filter labels by project ID (optional)",
                        },
                    },
                },
            },
            {
                name: "create_label",
                description: "Create a new label",
                inputSchema: {
                    type: "object",
                    properties: {
                        title: {
                            type: "string",
                            description: "Label title",
                        },
                        description: {
                            type: "string",
                            description: "Label description (optional)",
                        },
                        color: {
                            type: "string",
                            description: "Label color in hex format (e.g., #FF0000)",
                        },
                        project_id: {
                            type: "number",
                            description: "Project ID for project-specific label (optional)",
                        },
                    },
                    required: ["title"],
                },
            },
            {
                name: "update_task_labels",
                description: "Update labels assigned to a task. This replaces all existing labels with the provided ones. IMPORTANT: Labels require both id AND title fields to work.",
                inputSchema: {
                    type: "object",
                    properties: {
                        task_id: {
                            type: "number",
                            description: "ID of the task",
                        },
                        labels: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    id: {
                                        type: "number",
                                        description: "Label ID",
                                    },
                                    title: {
                                        type: "string",
                                        description: "Label title (REQUIRED - API requires this field)",
                                    },
                                    hex_color: {
                                        type: "string",
                                        description: "Label color in hex format (e.g., #FF0000)",
                                    },
                                },
                                required: ["id", "title"],
                            },
                            description: "Array of label objects with id and title. Existing labels not in this list will be removed.",
                        },
                    },
                    required: ["task_id", "labels"],
                },
            },
            {
                name: "get_user_info",
                description: "Get information about the current user",
                inputSchema: {
                    type: "object",
                    properties: {},
                },
            },
        ],
    };
});
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case "login": {
                const { username, password } = args;
                const token = await login(username, password);
                return {
                    content: [
                        {
                            type: "text",
                            text: `Successfully authenticated. Token: ${token}`,
                        },
                    ],
                };
            }
            case "list_projects": {
                const { page = 1 } = args;
                const projects = await vikunjaRequest(`/projects?page=${page}`);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(projects, null, 2),
                        },
                    ],
                };
            }
            case "get_project": {
                const { project_id } = args;
                const project = await vikunjaRequest(`/projects/${project_id}`);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(project, null, 2),
                        },
                    ],
                };
            }
            case "create_project": {
                const { title, description, parent_project_id } = args;
                const project = await vikunjaRequest("/projects", "PUT", {
                    title,
                    description,
                    parent_project_id,
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(project, null, 2),
                        },
                    ],
                };
            }
            case "update_project": {
                const { project_id, title, description } = args;
                const project = await vikunjaRequest(`/projects/${project_id}`, "POST", {
                    title,
                    description,
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(project, null, 2),
                        },
                    ],
                };
            }
            case "delete_project": {
                const { project_id } = args;
                await vikunjaRequest(`/projects/${project_id}`, "DELETE");
                return {
                    content: [
                        {
                            type: "text",
                            text: `Project ${project_id} deleted successfully`,
                        },
                    ],
                };
            }
            case "list_tasks": {
                const { project_id, page = 1 } = args;
                const tasks = await vikunjaRequest(`/projects/${project_id}/tasks?page=${page}`);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(tasks, null, 2),
                        },
                    ],
                };
            }
            case "get_task": {
                const { task_id } = args;
                const task = await vikunjaRequest(`/tasks/${task_id}`);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(task, null, 2),
                        },
                    ],
                };
            }
            case "create_task": {
                const { project_id, title, description, priority, due_date, labels } = args;
                const task = await vikunjaRequest(`/projects/${project_id}/tasks`, "PUT", {
                    title,
                    description,
                    priority,
                    due_date,
                    labels,
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(task, null, 2),
                        },
                    ],
                };
            }
            case "update_task": {
                const { task_id, title, description, priority, due_date, done } = args;
                const task = await vikunjaRequest(`/tasks/${task_id}`, "POST", {
                    title,
                    description,
                    priority,
                    due_date,
                    done,
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(task, null, 2),
                        },
                    ],
                };
            }
            case "delete_task": {
                const { task_id } = args;
                await vikunjaRequest(`/tasks/${task_id}`, "DELETE");
                return {
                    content: [
                        {
                            type: "text",
                            text: `Task ${task_id} deleted successfully`,
                        },
                    ],
                };
            }
            case "list_labels": {
                const { project_id } = args;
                const endpoint = project_id ? `/projects/${project_id}/labels` : "/labels";
                const labels = await vikunjaRequest(endpoint);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(labels, null, 2),
                        },
                    ],
                };
            }
            case "create_label": {
                const { title, description, color, project_id } = args;
                const endpoint = project_id ? `/projects/${project_id}/labels` : "/labels";
                const label = await vikunjaRequest(endpoint, "PUT", {
                    title,
                    description,
                    color,
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(label, null, 2),
                        },
                    ],
                };
            }
            case "update_task_labels": {
                const { task_id, labels } = args;
                // Filter out undefined fields to avoid validation errors
                const cleanLabels = labels.map(l => ({
                    id: l.id,
                    title: l.title,
                    ...(l.hex_color && { hex_color: l.hex_color })
                }));
                const result = await vikunjaRequest(`/tasks/${task_id}/labels/bulk`, "POST", {
                    labels: cleanLabels,
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(result, null, 2),
                        },
                    ],
                };
            }
            case "get_user_info": {
                const userInfo = await vikunjaRequest("/user");
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(userInfo, null, 2),
                        },
                    ],
                };
            }
            default:
                throw new Error(`Unknown tool: ${name}`);
        }
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
            content: [
                {
                    type: "text",
                    text: `Error: ${errorMessage}`,
                },
            ],
            isError: true,
        };
    }
});
// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Vikunja MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map