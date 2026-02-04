/**
 * Tool definitions for the AI chat agent.
 * Tools can require human confirmation or execute automatically.
 */
import { tool, type ToolSet } from "ai";
import { z } from "zod";
import { getCurrentAgent } from "agents";
import { scheduleSchema } from "agents/schedule";
import type { Chat } from "./server";

const getWeatherInformation = tool({
  description: "Show the weather in a given city to the user",
  parameters: z.object({ city: z.string() }),
});

const getLocalTime = tool({
  description: "Get the local time for a specified location",
  parameters: z.object({ location: z.string() }),
  execute: async ({ location }) => {
    const now = new Date();
    return `Local time for ${location}: ${now.toLocaleTimeString("en-US", { timeZone: "UTC" })} (UTC sample)`;
  },
});

const scheduleTask = tool({
  description:
    "Schedule a task to run later. 'when' can be a date, delay in seconds, or cron pattern.",
  parameters: scheduleSchema,
  execute: async ({ when, description }) => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) return "Agent context not available.";
    if (when.type === "no-schedule") return "Not a valid schedule input.";
    const input =
      when.type === "scheduled"
        ? when.date
        : when.type === "delayed"
          ? when.delayInSeconds
          : when.type === "cron"
            ? when.cron
            : undefined;
    if (input === undefined) return "Invalid schedule input.";
    try {
      agent.schedule(input, "executeTask", description);
      return `Task scheduled (${when.type}): ${String(input)}`;
    } catch (error) {
      return `Error scheduling task: ${error}`;
    }
  },
});

const getScheduledTasks = tool({
  description: "List all scheduled tasks",
  parameters: z.object({}),
  execute: async () => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) return "Agent context not available.";
    try {
      const tasks = agent.getSchedules();
      if (!tasks?.length) return "No scheduled tasks.";
      return JSON.stringify(tasks, null, 2);
    } catch (error) {
      return `Error: ${error}`;
    }
  },
});

const cancelScheduledTask = tool({
  description: "Cancel a scheduled task by ID",
  parameters: z.object({ taskId: z.string() }),
  execute: async ({ taskId }) => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) return "Agent context not available.";
    try {
      await agent.cancelSchedule(taskId);
      return `Task ${taskId} canceled.`;
    } catch (error) {
      return `Error canceling task: ${error}`;
    }
  },
});

export const tools = {
  getWeatherInformation,
  getLocalTime,
  scheduleTask,
  getScheduledTasks,
  cancelScheduledTask,
} satisfies ToolSet;

export const executions: Record<
  string,
  (args: unknown, context: { toolCallId: string }) => Promise<unknown>
> = {
  getWeatherInformation: async ({ city }: { city: string }) => {
    return `The weather in ${city} is sunny (sample). Use a real API in production.`;
  },
};
