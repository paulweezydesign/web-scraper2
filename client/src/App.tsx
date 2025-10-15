import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ThemeProvider } from "./components/ui/theme-provider"
import { Toaster } from "./components/ui/toaster"
import { Toaster as SonnerToaster } from "sonner"
import { AuthProvider } from "./contexts/AuthContext"
import { Layout } from "./components/Layout"
import { Home } from "./pages/Home"
import { SingleScrape } from "./pages/SingleScrape"
import { MultipleScrape } from "./pages/MultipleScrape"
import { SiteScrape } from "./pages/SiteScrape"
import { KnowledgeBase } from "./pages/KnowledgeBase"

function App() {
  return (
    <AuthProvider>
        <ThemeProvider defaultTheme="light" storageKey="ui-theme">
          <Router>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="/scrape/single" element={<SingleScrape />} />
                <Route path="/scrape/multiple" element={<MultipleScrape />} />
                <Route path="/scrape/site" element={<SiteScrape />} />
                <Route path="/knowledge" element={<KnowledgeBase />} />
              </Route>
            </Routes>
          </Router>
          <SonnerToaster position="top-right" />
          <Toaster />
        </ThemeProvider>
    </AuthProvider>
  )
}

export default App