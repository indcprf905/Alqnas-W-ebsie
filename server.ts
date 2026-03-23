import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Proxy NowPayments API to keep the key secret
  app.post("/api/payment", async (req, res) => {
    const apiKey = process.env.NOWPAYMENTS_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ error: "NowPayments API Key is missing on the server." });
    }

    try {
      const response = await fetch("https://api.nowpayments.io/v1/payment", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req.body),
      });

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (error) {
      console.error("Server error creating payment:", error);
      res.status(500).json({ error: "Failed to create payment on the server." });
    }
  });

  // Check payment status
  app.get("/api/payment/:id", async (req, res) => {
    const apiKey = process.env.NOWPAYMENTS_API_KEY;
    const paymentId = req.params.id;
    
    if (!apiKey) {
      return res.status(500).json({ error: "NowPayments API Key is missing on the server." });
    }

    try {
      const response = await fetch(`https://api.nowpayments.io/v1/payment/${paymentId}`, {
        method: "GET",
        headers: {
          "x-api-key": apiKey,
        },
      });

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (error) {
      console.error("Server error checking payment status:", error);
      res.status(500).json({ error: "Failed to check payment status on the server." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
