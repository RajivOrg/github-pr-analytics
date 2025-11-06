import type { Express } from "express";
import { createServer, type Server } from "http";
import { githubService } from "./github";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/repositories", async (req, res) => {
    try {
      const repos = await githubService.getUserRepositories();
      res.json(repos);
    } catch (error) {
      console.error("Error fetching repositories:", error);
      res.status(500).json({ error: "Failed to fetch repositories" });
    }
  });

  app.get("/api/stats/:owner/:repo", async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const daysBack = parseInt(req.query.days as string) || 30;
      
      const stats = await githubService.getRepositoryStats(owner, repo, daysBack);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching repository stats:", error);
      res.status(500).json({ error: "Failed to fetch repository statistics" });
    }
  });

  app.get("/api/pulls/:owner/:repo", async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const state = (req.query.state as "open" | "closed" | "all") || "all";
      const daysBack = parseInt(req.query.days as string) || 30;
      
      const since = new Date();
      since.setDate(since.getDate() - daysBack);
      
      const prs = await githubService.getPullRequests(owner, repo, state, since);
      res.json(prs);
    } catch (error) {
      console.error("Error fetching pull requests:", error);
      res.status(500).json({ error: "Failed to fetch pull requests" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
