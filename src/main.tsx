import React from "react"
import ReactDOM from "react-dom/client"
import "@fontsource-variable/jetbrains-mono/wght.css"
import "./styles/landing.css"
import "./cockpit/cockpit.css"
import "./d3/dashboard.css"
import { App } from "./App.tsx"

const rootElement = document.getElementById("root")
if (!rootElement) throw new Error("Failed to find the root element")

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

