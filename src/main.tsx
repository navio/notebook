import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import "./App.css";

import { rootRoute } from "./routes/root";
import { indexRoute } from "./routes/home";
import { noteRoute } from "./routes/note";

const routeTree = rootRoute.addChildren([indexRoute, noteRoute]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
