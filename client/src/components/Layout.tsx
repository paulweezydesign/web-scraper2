import { Outlet } from "react-router-dom"
import { Suspense, useState, useEffect } from "react"
import { Header } from "./Header"
import { Footer } from "./Footer"
import { Loading } from "./Loading"

export function Layout() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial load to ensure components are mounted
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary">
      <Header />
      <div className="flex h-[calc(100vh-4rem)] pt-16">
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-7xl">
            {isLoading ? (
              <Loading />
            ) : (
              <Suspense fallback={<Loading />}>
                <Outlet />
              </Suspense>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  )
}