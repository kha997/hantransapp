import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/useToast'

export function Login() {
  console.log('[LOGIN] Login component rendered');
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()

  console.log('[LOGIN] Current auth state:', { 
    user: user?.email || 'null', 
    authLoading, 
    userExists: !!user 
  });

  // Redirect if already authenticated
  useEffect(() => {
    console.log('[LOGIN] useEffect - checking if user should be redirected');
    console.log('[LOGIN] Auth state:', { user: user?.email, authLoading });
    
    if (!authLoading && user) {
      console.log('[LOGIN] User is authenticated, redirecting to dashboard');
      navigate('/', { replace: true });
    } else if (!authLoading && !user) {
      console.log('[LOGIN] User is not authenticated, staying on login page');
    } else {
      console.log('[LOGIN] Still loading auth state, waiting...');
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('[LOGIN] Form submitted with email:', email);
    
    if (!email || !password) {
      console.log('[LOGIN] Validation failed - missing email or password');
      toast({
        title: "Error",
        description: "Please enter both email and password",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    console.log('[LOGIN] Attempting login...');

    try {
      await login(email, password)
      console.log('[LOGIN] Login successful, should redirect automatically via useEffect');
      toast({
        title: "Success",
        description: "Logged in successfully",
      })
    } catch (error: any) {
      console.error('[LOGIN] Login failed:', error);
      toast({
        title: "Error",
        description: error.message || "Login failed",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Show loading while checking authentication
  if (authLoading) {
    console.log('[LOGIN] Showing loading state while checking auth');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  console.log('[LOGIN] Rendering login form');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Sign in</CardTitle>
          <CardDescription className="text-center">
            Enter your email and password to access your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 hover:underline">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}