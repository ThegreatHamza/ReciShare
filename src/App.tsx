import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { queryClient } from './lib/queryClient'
import { ErrorBoundary } from './components/utils/ErrorBoundary'
import { AppHeader } from './components/global/AppHeader'
import { Footer } from './components/global/Footer'
import { useAuth } from './hooks/useAuth'
import { Loading } from './components/utils/Loading'

// Pages
import { SignUp } from './pages/auth/SignUp'
import { SignIn } from './pages/auth/SignIn'
import { ResetPassword } from './pages/auth/ResetPassword'
import { RecipeFeed } from './components/recipes/RecipeFeed'
import { RecipePage } from './pages/recipe/RecipePage'
import { RecipeEditor } from './pages/recipe/RecipeEditor'
import { UserProfile } from './pages/profile/UserProfile'
import { EditProfile } from './pages/profile/EditProfile'
import { Following } from './pages/profile/Following'
import { Followers } from './pages/profile/Followers'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <Loading text="Loading..." />
  }

  if (!user) {
    return <Navigate to="/signin" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
            <AppHeader />
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <Routes>
                <Route path="/" element={<RecipeFeed />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/signin" element={<SignIn />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/recipe/:id" element={<RecipePage />} />
                <Route
                  path="/recipe/new"
                  element={
                    <ProtectedRoute>
                      <RecipeEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/recipe/:id/edit"
                  element={
                    <ProtectedRoute>
                      <RecipeEditor />
                    </ProtectedRoute>
                  }
                />
                <Route path="/profile/:userId" element={<UserProfile />} />
                <Route
                  path="/profile/:userId/edit"
                  element={
                    <ProtectedRoute>
                      <EditProfile />
                    </ProtectedRoute>
                  }
                />
                <Route path="/profile/:userId/following" element={<Following />} />
                <Route path="/profile/:userId/followers" element={<Followers />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <Toaster position="top-right" />
          </div>
        </BrowserRouter>
      </ErrorBoundary>
    </QueryClientProvider>
  )
}

export default App


