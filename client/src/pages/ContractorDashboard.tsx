import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  DollarSign,
  FileText,
  CreditCard,
  Briefcase,
  Bell,
  Eye,
  UserPlus
} from 'lucide-react'
import { getContractorTasks } from '@/api/contractors'
import { useToast } from '@/hooks/useToast'
import { useAuth } from '@/contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function ContractorDashboard() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [contractorNotFound, setContractorNotFound] = useState(false)
  const { toast } = useToast()
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user?._id) {
      console.log('[CONTRACTOR_DASHBOARD] No user ID available')
      setLoading(false)
      return
    }

    const fetchContractorData = async () => {
      try {
        console.log('[CONTRACTOR_DASHBOARD] Attempting to fetch contractor orders for user ID:', user._id)
        const tasksResponse = await getContractorTasks(user._id) as any
        console.log('[CONTRACTOR_DASHBOARD] Tasks response:', tasksResponse)

        // Handle both possible response structures
        const tasks = tasksResponse.tasks || tasksResponse.data?.tasks || []
        console.log('[CONTRACTOR_DASHBOARD] Final tasks array:', tasks)

        setOrders(tasks)
        setContractorNotFound(false)
        console.log('[CONTRACTOR_DASHBOARD] Contractor orders fetched successfully:', tasks.length)
      } catch (error: any) {
        console.error('[CONTRACTOR_DASHBOARD] Error fetching contractor orders:', error)
        if (error.message.includes('Contractor not found') || error.message.includes('404')) {
          console.log('[CONTRACTOR_DASHBOARD] Contractor profile not found for user:', user.email)
          setContractorNotFound(true)
        } else {
          toast({
            title: "Error",
            description: error.message || "Failed to load contractor data",
            variant: "destructive",
          })
        }
      } finally {
        setLoading(false)
      }
    }
    fetchContractorData()
  }, [user?._id, toast])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid gap-4 md:grid-cols-1">
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (contractorNotFound) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">
          Welcome, {user?.email?.split('@')[0]}!
        </h1>
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <UserPlus className="h-6 w-6 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Contractor Profile Setup Required</CardTitle>
            <CardDescription className="text-base">
              To start receiving translation assignments, you need to complete your contractor profile setup.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-left">
              <h3 className="font-semibold mb-2">Your profile will include:</h3>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Personal information and contact details</li>
                <li>• Language pairs you can translate</li>
                <li>• Specialization areas (legal, medical, technical, etc.)</li>
                <li>• Certifications and qualifications</li>
                <li>• Rate structure and availability</li>
              </ul>
            </div>
            <Button
              className="mt-6"
              size="lg"
              onClick={() => navigate('/contractor-portal')}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Go to Contractor Portal
            </Button>
            <p className="text-xs text-gray-500 mt-2">
              You will be redirected to the contractor portal where you can set up your profile
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Mock data for demonstration since we don't have the proper API endpoints yet
  const mockOrders = [
    {
      _id: '1',
      orderId: 'ORD-2024-001',
      createdAt: '2024-01-15T10:30:00Z',
      sourceLanguage: 'English',
      targetLanguage: 'Vietnamese',
      pages: 5,
      price: 250,
      status: 'in_progress'
    },
    {
      _id: '2',
      orderId: 'ORD-2024-002',
      createdAt: '2024-01-10T14:20:00Z',
      sourceLanguage: 'Vietnamese',
      targetLanguage: 'English',
      pages: 3,
      price: 150,
      status: 'completed'
    },
    {
      _id: '3',
      orderId: 'ORD-2024-003',
      createdAt: '2024-01-08T09:15:00Z',
      sourceLanguage: 'English',
      targetLanguage: 'Vietnamese',
      pages: 8,
      price: 400,
      status: 'payment_pending'
    }
  ]

  const displayOrders = orders.length > 0 ? orders : mockOrders

  // Calculate monthly summary
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  const monthlyOrders = displayOrders.filter(order => {
    const orderDate = new Date(order.createdAt)
    return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear
  })

  const totalOrders = monthlyOrders.length
  const totalPages = monthlyOrders.reduce((sum, order) => sum + (order.pages || 0), 0)
  const totalMoney = monthlyOrders.reduce((sum, order) => sum + (order.price || 0), 0)
  const unpaidOrders = displayOrders.filter(order => order.status === 'payment_pending' || order.status === 'awaiting_payment')

  const getStatusBadge = (status: string) => {
    const statusMap = {
      'pending': { label: 'Pending', variant: 'secondary' as const },
      'in_progress': { label: 'In Progress', variant: 'default' as const },
      'completed': { label: 'Completed', variant: 'default' as const },
      'payment_pending': { label: 'Payment Pending', variant: 'destructive' as const },
      'paid': { label: 'Paid', variant: 'default' as const },
      'awaiting_payment': { label: 'Awaiting Payment', variant: 'destructive' as const }
    }

    const statusInfo = statusMap[status as keyof typeof statusMap] || { label: status, variant: 'secondary' as const }
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
  }

  // Mock notifications
  const mockNotifications = [
    {
      id: 1,
      type: 'discount',
      message: 'New discount available: 10% off for medical translations',
      date: '2024-01-15T10:30:00Z'
    },
    {
      id: 2,
      type: 'order_update',
      message: 'Order ORD-2024-001 deadline extended to Jan 20',
      date: '2024-01-14T15:45:00Z'
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">
          Contractor Dashboard - {user?.email?.split('@')[0]}
        </h1>
        <Button onClick={() => navigate('/contractor-portal')}>
          <Briefcase className="h-4 w-4 mr-2" />
          View All Tasks
        </Button>
      </div>

      {/* Monthly Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders This Month</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pages</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPages}</div>
            <p className="text-xs text-muted-foreground">
              Pages translated this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalMoney.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              This month's earnings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unpaid Orders</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unpaidOrders.length}</div>
            <p className="text-xs text-muted-foreground">
              Payment due 5th of month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Assigned Orders List */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Assigned Orders (Danh sách Order được giao)
            </CardTitle>
            <CardDescription>
              Your current and recent translation assignments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Languages</TableHead>
                  <TableHead>Pages</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayOrders.slice(0, 10).map((order) => (
                  <TableRow key={order._id}>
                    <TableCell className="font-medium">
                      {order.orderId || `ORD-${order._id?.slice(-6)}`}
                    </TableCell>
                    <TableCell>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {order.sourceLanguage} → {order.targetLanguage}
                    </TableCell>
                    <TableCell>{order.pages || 0}</TableCell>
                    <TableCell>${order.price || 0}</TableCell>
                    <TableCell>
                      {getStatusBadge(order.status)}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {displayOrders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      No orders assigned yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Notifications and Payment Details */}
        <div className="space-y-4">
          {/* Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Details
              </CardTitle>
              <CardDescription>
                Unpaid orders (settled on 5th of each month)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {unpaidOrders.slice(0, 5).map((order) => (
                  <div key={order._id} className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {order.orderId || `ORD-${order._id?.slice(-6)}`}
                    </span>
                    <span className="text-green-600 font-semibold">
                      ${order.price || 0}
                    </span>
                  </div>
                ))}
                {unpaidOrders.length === 0 && (
                  <div className="text-sm text-muted-foreground">
                    No pending payments
                  </div>
                )}
                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between font-semibold">
                    <span>Total Pending:</span>
                    <span className="text-green-600">
                      ${unpaidOrders.reduce((sum, order) => sum + (order.price || 0), 0)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notifications (Thông báo)
              </CardTitle>
              <CardDescription>
                Recent updates and announcements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockNotifications.map((notification) => (
                  <div key={notification.id} className="flex items-start space-x-2 text-sm">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      notification.type === 'discount' ? 'bg-green-500' : 'bg-blue-500'
                    }`}></div>
                    <div className="flex-1">
                      <p className="text-sm">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(notification.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
                {mockNotifications.length === 0 && (
                  <div className="text-sm text-muted-foreground">
                    No new notifications
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}