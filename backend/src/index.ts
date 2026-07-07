import "dotenv/config";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes";
import routesRoutes from "./routes/routes.routes";
import trackingRoutes from "./routes/tracking.routes";
import favoritesRoutes from "./routes/favorites.routes";
import ticketsRoutes from "./routes/tickets.routes";
import { startTrackingSimulator } from "./services/trackingSimulator";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok", service: "busroute-api" }));

app.use("/auth", authRoutes);
app.use(routesRoutes);
app.use(trackingRoutes);
app.use(favoritesRoutes);
app.use(ticketsRoutes);

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`BusRoute API rodando em http://localhost:${PORT}`);
  startTrackingSimulator();
});
