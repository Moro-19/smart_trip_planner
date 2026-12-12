import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { TripProvider } from "./context/TripProvider";
import { worker } from "./mocks/browser";

async function startApp() {
  await worker.start({ onUnhandledRequest: "bypass" });

  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <ErrorBoundary>
        <TripProvider>
          <App />
        </TripProvider>
      </ErrorBoundary>
    </StrictMode>,
  );
}

startApp();
