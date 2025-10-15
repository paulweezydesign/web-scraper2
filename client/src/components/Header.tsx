import { Link, useNavigate } from "react-router-dom"
import { Book, Database, FileType2, Globe, Layers, MoonStar, Sun } from "lucide-react"
import { Button } from "./ui/button"
import { ThemeToggle } from "./ui/theme-toggle"
import { useAuth } from "@/contexts/AuthContext"

export function Header() {
  const navigate = useNavigate()
  return (
    <header className="fixed top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="text-xl font-bold flex items-center">
            <Database className="h-6 w-6 mr-2 text-blue-600 dark:text-blue-400" />
            WebDocScraper
          </Link>
          <nav className="hidden md:flex items-center gap-5">
            <Link to="/" className="text-sm font-medium hover:text-primary">
              Home
            </Link>
            <Link to="/scrape/single" className="text-sm font-medium hover:text-primary flex items-center">
              <FileType2 className="h-4 w-4 mr-1" />
              Single
            </Link>
            <Link to="/scrape/multiple" className="text-sm font-medium hover:text-primary flex items-center">
              <Layers className="h-4 w-4 mr-1" />
              Multiple
            </Link>
            <Link to="/scrape/site" className="text-sm font-medium hover:text-primary flex items-center">
              <Globe className="h-4 w-4 mr-1" />
              Full Site
            </Link>
            <Link to="/knowledge" className="text-sm font-medium hover:text-primary flex items-center">
              <Book className="h-4 w-4 mr-1" />
              Knowledge Base
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}