import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  DollarSign,
  FileText,
  Users,
  UserCheck,
  Clock,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Plus,
  Download,
  CreditCard,
  User,
  MessageCircle,
  Star
} from 'lucide-react'
import { getDashboardAnalytics } from '@/api/reports'
import { getOrders } from '@/api/orders'
import { useToast } from '@/hooks/useToast'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/contexts/PermissionsContext'
import { useNavigate } from 'react-router-dom'
import { PERMISSIONS } from '@/utils/permissions'

// Admin Dashboard Component
function AdminDashboard() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  console.log('[DASHBOARD] AdminDashboard component rendered')

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        console.log('[DASHBOARD] Fetching admin analytics...')
        const response = await getDashboardAnalytics() as any
        console.log('[DASHBOARD] Admin analytics fetched successfully:', response)
        setAnalytics(response.analytics)
      } catch (error: any) {
        console.error('[DASHBOARD] Error fetching admin analytics:', error)
        toast({
          title: "Error",
          description: error.message || "Failed to load dashboard analytics",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [toast])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-4 w-4 bg-gray-200 rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Admin Dashboard
        </h1>
        <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
          Generate Report
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              ${analytics?.totalRevenue?.toLocaleString() || '0'}
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">
              Total Orders
            </CardTitle>
            <FileText className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900 dark:text-green-100">
              {analytics?.totalOrders || 0}
            </div>
            <p className="text-xs text-green-600 dark:text-green-400">
              +8% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">
              Active Clients
            </CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
              {analytics?.activeClients || 0}
            </div>
            <p className="text-xs text-purple-600 dark:text-purple-400">
              +5% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-orange-200 dark:border-orange-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">
              Active Contractors
            </CardTitle>
            <UserCheck className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">
              {analytics?.activeContractors || 0}
            </div>
            <p className="text-xs text-orange-600 dark:text-orange-400">
              +2% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Recent Activity */}
        <Card className="lg:col-span-2 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
            <CardDescription>
              Latest updates from your translation projects
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {analytics?.recentActivity?.map((activity: any, index: number) => (
              <div key={index} className="flex items-center space-x-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                <div className="flex-shrink-0">
                  {activity.type === 'order_completed' && (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                  {activity.type === 'new_client' && (
                    <Users className="h-5 w-5 text-blue-500" />
                  )}
                  {activity.type === 'payment_received' && (
                    <DollarSign className="h-5 w-5 text-green-500" />
                  )}
                  {activity.type === 'order_assigned' && (
                    <FileText className="h-5 w-5 text-orange-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {activity.message}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance
            </CardTitle>
            <CardDescription>
              Key performance indicators
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Avg. Delivery Time</span>
                <span className="text-sm text-gray-500">
                  {analytics?.averageDeliveryTime || 0} days
                </span>
              </div>
              <Progress value={75} className="h-2" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Customer Satisfaction</span>
                <span className="text-sm text-gray-500">
                  {analytics?.customerSatisfaction || 0}/5.0
                </span>
              </div>
              <Progress value={94} className="h-2" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Completed This Month</span>
                <span className="text-sm text-gray-500">
                  {analytics?.completedThisMonth || 0}
                </span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Orders Alert */}
      {analytics?.pendingOrders > 0 && (
        <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
              <AlertCircle className="h-5 w-5" />
              Attention Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-orange-700 dark:text-orange-300">
              You have {analytics.pendingOrders} orders pending assignment or review.
            </p>
            <Button variant="outline" className="mt-3 border-orange-300 text-orange-700 hover:bg-orange-100">
              View Pending Orders
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Client Dashboard Component
function ClientDashboard() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const { user } = useAuth()
  const navigate = useNavigate()

  console.log('[DASHBOARD] ClientDashboard component rendered')
  console.log('[DASHBOARD] ClientDashboard user:', user)

  useEffect(() => {
    const fetchClientOrders = async () => {
      try {
        console.log('[DASHBOARD] Fetching client orders...')
        const response = await getOrders() as any
        // Filter orders for current client (in real app, this would be done on backend)
        const clientOrders = response.orders || []
        console.log('[DASHBOARD] Client orders fetched successfully:', clientOrders)
        setOrders(clientOrders)
      } catch (error: any) {
        console.error('[DASHBOARD] Error fetching client orders:', error)
        toast({
          title: "Error",
          description: error.message || "Failed to load orders",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchClientOrders()
  }, [toast])

  const activeOrders = orders.filter(order => !['completed', 'delivered'].includes(order.status))
  const completedOrders = orders.filter(order => ['completed', 'delivered'].includes(order.status))
  const pendingPayments = orders.filter(order => order.status === 'awaiting_payment')

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-20"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Welcome back, {user?.email?.split('@')[0]}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your translation requests and track progress
          </p>
        </div>
        <Button
          onClick={() => navigate('/quote')}
          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Translation Request
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">
              Active Orders
            </CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              {activeOrders.length}
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400">
              Currently in progress
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">
              Completed Orders
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900 dark:text-green-100">
              {completedOrders.length}
            </div>
            <p className="text-xs text-green-600 dark:text-green-400">
              Ready for download
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-orange-200 dark:border-orange-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">
              Pending Payments
            </CardTitle>
            <CreditCard className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">
              {pendingPayments.length}
            </div>
            <p className="text-xs text-orange-600 dark:text-orange-400">
              Awaiting payment
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">
              Total Orders
            </CardTitle>
            <FileText className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
              {orders.length}
            </div>
            <p className="text-xs text-purple-600 dark:text-purple-400">
              All time
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Active Orders */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Active Orders
            </CardTitle>
            <CardDescription>
              Track the progress of your current translation requests
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No active orders</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => navigate('/quote')}
                >
                  Create New Request
                </Button>
              </div>
            ) : (
              activeOrders.slice(0, 3).map((order: any) => (
                <div key={order._id} className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">Order #{order._id?.slice(-6)}</h4>
                    <Badge variant={order.status === 'in_progress' ? 'default' : 'secondary'}>
                      {order.status?.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {order.sourceLanguage} → {order.targetLanguage}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      Due: {new Date(order.deliveryDate).toLocaleDateString()}
                    </span>
                    <Progress value={order.status === 'in_progress' ? 60 : 30} className="w-20 h-2" />
                  </div>
                </div>
              ))
            )}
            {activeOrders.length > 3 && (
              <Button variant="outline" className="w-full" onClick={() => navigate('/client-portal')}>
                View All Active Orders
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Recent Completed Orders */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Recent Completed Orders
            </CardTitle>
            <CardDescription>
              Download your completed translations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {completedOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No completed orders yet</p>
              </div>
            ) : (
              completedOrders.slice(0, 3).map((order: any) => (
                <div key={order._id} className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">Order #{order._id?.slice(-6)}</h4>
                    <Badge variant="default" className="bg-green-500">
                      COMPLETED
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {order.sourceLanguage} → {order.targetLanguage}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      Completed: {new Date(order.completedAt || order.createdAt).toLocaleDateString()}
                    </span>
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              ))
            )}
            {completedOrders.length > 3 && (
              <Button variant="outline" className="w-full" onClick={() => navigate('/client-portal')}>
                View All Completed Orders
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Account & Support Section */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Account Info */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Email</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Company</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{user?.company || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Member Since</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {new Date(user?.createdAt || '').toLocaleDateString()}
              </p>
            </div>
            <Button variant="outline" className="w-full mt-4">
              Edit Profile
            </Button>
          </CardContent>
        </Card>

        {/* Pending Payments */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingPayments.length > 0 ? (
              <>
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200">
                  <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                    {pendingPayments.length} payment(s) pending
                  </p>
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                    Total: ${pendingPayments.reduce((sum, order) => sum + (order.totalAmount || 0), 0)}
                  </p>
                </div>
                <Button className="w-full bg-orange-500 hover:bg-orange-600">
                  Pay Now
                </Button>
              </>
            ) : (
              <div className="text-center py-4 text-gray-500">
                <CreditCard className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No pending payments</p>
              </div>
            )}
            <Button variant="outline" className="w-full">
              Payment History
            </Button>
          </CardContent>
        </Card>

        {/* Support */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Support & Feedback
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              <MessageCircle className="h-4 w-4 mr-2" />
              Contact Support
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Star className="h-4 w-4 mr-2" />
              Rate Our Service
            </Button>
            <div className="pt-2 text-center">
              <p className="text-xs text-gray-500">
                Need help? We're here 24/7
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400">
                support@hanu.com
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications */}
      {pendingPayments.length > 0 && (
        <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
              <AlertCircle className="h-5 w-5" />
              Action Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-orange-700 dark:text-orange-300">
              You have {pendingPayments.length} order(s) awaiting payment to proceed with translation.
            </p>
            <Button className="mt-3 bg-orange-500 hover:bg-orange-600">
              Pay Now
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export function Dashboard() {
  const { user, loading } = useAuth()
  const { hasPermission } = usePermissions()

  console.log('[DASHBOARD] Dashboard component rendered')
  console.log('[DASHBOARD] User object:', user)
  console.log('[DASHBOARD] User role:', user?.role)
  console.log('[DASHBOARD] Loading state:', loading)

  // Show loading while user is being fetched
  if (loading) {
    console.log('[DASHBOARD] Showing loading state')
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Check permissions to determine which dashboard to show
  if (hasPermission(PERMISSIONS.DASHBOARD_VIEW_CLIENT) && !hasPermission(PERMISSIONS.DASHBOARD_VIEW_ADMIN)) {
    console.log('[DASHBOARD] Rendering ClientDashboard based on permissions')
    return <ClientDashboard />
  }

  // Default to admin dashboard for users with admin permissions
  console.log('[DASHBOARD] Rendering AdminDashboard based on permissions')
  return <AdminDashboard />
}