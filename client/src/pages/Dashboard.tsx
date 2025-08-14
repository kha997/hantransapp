import { useEffect, useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DollarSign,
  FileText,
  Users,
  UserCheck,
  Clock,
  CheckCircle,
  Plus,
  Briefcase,
  Star,
  TrendingUp,
  CreditCard,
  UserPlus
} from 'lucide-react'
import { getDashboardAnalytics } from '@/api/reports'
import { getOrders, type Order } from '@/api/orders'
import { getContractorTasks, type ContractorTask } from '@/api/contractors' // Giả sử có file api/contractors.ts
import { useToast } from '@/hooks/useToast'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/contexts/PermissionsContext'
import { useNavigate } from 'react-router-dom'
import { PERMISSIONS } from '@/utils/permissions'

// --- Interfaces for Type Safety ---
interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  activeClients: number;
  activeContractors: number;
  averageDeliveryTime: number;
  customerSatisfaction: number;
  completedThisMonth: number;
  recentActivity: { message: string; timestamp: string }[];
}

// --- Helper Components ---
const StatCard = ({ title, value, icon: Icon, description }: { title: string, value: string | number, icon: React.ElementType, description?: string }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </CardContent>
  </Card>
);

const LoadingSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-32 bg-gray-200 rounded"></div>
      ))}
    </div>
  </div>
);

// --- Dashboard Components ---

function AdminDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await getDashboardAnalytics() as { analytics: AnalyticsData }
        setAnalytics(response.analytics)
      } catch (error: any) {
        toast({
          title: "Lỗi",
          description: error.message || "Không thể tải dữ liệu dashboard",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [toast])

  if (loading) return <LoadingSkeleton />

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Tổng doanh thu" value={`${(analytics?.totalRevenue || 0).toLocaleString()} ₫`} icon={DollarSign} description="Từ các đơn hàng đã hoàn thành" />
        <StatCard title="Tổng đơn hàng" value={analytics?.totalOrders || 0} icon={FileText} description={`${analytics?.pendingOrders || 0} đơn hàng chờ xử lý`} />
        <StatCard title="Khách hàng" value={analytics?.activeClients || 0} icon={Users} description="Khách hàng đã đăng ký" />
        <StatCard title="Cộng tác viên" value={analytics?.activeContractors || 0} icon={UserCheck} description="Cộng tác viên sẵn sàng" />
      </div>
      {/* Thêm các biểu đồ và báo cáo chi tiết khác ở đây */}
    </div>
  )
}

function ClientDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchClientOrders = async () => {
      try {
        const response = await getOrders() as { orders: Order[] }
        setOrders(response.orders || [])
      } catch (error: any) {
        toast({
          title: "Lỗi",
          description: error.message || "Không thể tải danh sách đơn hàng",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    fetchClientOrders()
  }, [toast])

  if (loading) return <LoadingSkeleton />

  const activeOrders = orders.filter(o => ['new', 'quoted', 'awaiting_payment', 'paid', 'in_progress'].includes(o.status))
  const pendingPayments = orders.filter(o => o.status === 'awaiting_payment')
  const completedOrders = orders.filter(o => ['completed', 'delivered'].includes(o.status))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Xin chào, {user?.email?.split('@')[0]}!</h1>
        <Button onClick={() => navigate('/client-portal')}>
          <Plus className="h-4 w-4 mr-2" />
          Tạo đơn hàng mới
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Đơn hàng đang xử lý" value={activeOrders.length} icon={Clock} />
        <StatCard title="Đơn hàng hoàn thành" value={completedOrders.length} icon={CheckCircle} />
        <StatCard title="Chờ thanh toán" value={pendingPayments.length} icon={CreditCard} />
        <StatCard title="Tổng số đơn hàng" value={orders.length} icon={FileText} />
      </div>
    </div>
  )
}

function ContractorDashboard() {
  const [tasks, setTasks] = useState<ContractorTask[]>([])
  const [loading, setLoading] = useState(true)
  const [contractorNotFound, setContractorNotFound] = useState(false)
  const { toast } = useToast()
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user?._id) {
      setLoading(false)
      return
    }
    const fetchContractorData = async () => {
      try {
        const response = await getContractorTasks(user._id) as { tasks: ContractorTask[] }
        setTasks(response.tasks || [])
      } catch (error: any) {
        if (error.message.includes('not found')) {
          setContractorNotFound(true)
        } else {
          toast({
            title: "Lỗi",
            description: error.message || "Không thể tải dữ liệu cộng tác viên",
            variant: "destructive",
          })
        }
      } finally {
        setLoading(false)
      }
    }
    fetchContractorData()
  }, [user?._id, toast])

  if (loading) return <LoadingSkeleton />

  if (contractorNotFound) {
    return (
      <div className="text-center p-8">
        <UserPlus className="mx-auto h-12 w-12 text-blue-500" />
        <h2 className="mt-4 text-2xl font-bold">Hoàn tất hồ sơ Cộng tác viên</h2>
        <p className="mt-2 text-muted-foreground">Để bắt đầu nhận việc, bạn cần hoàn tất hồ sơ của mình.</p>
        <Button className="mt-6" onClick={() => navigate('/contractor-portal')}>
          Đi đến trang hồ sơ
        </Button>
      </div>
    )
  }

  const activeTasks = tasks.filter(t => ['assigned', 'in_progress'].includes(t.status))
  const completedTasks = tasks.filter(t => t.status === 'completed')
  const totalEarnings = tasks.reduce((sum, task) => sum + (task.earnings || 0), 0)
  const qualityRating = 4.8 // Dữ liệu giả, sẽ lấy từ API
  const onTimeRate = 98 // Dữ liệu giả, sẽ lấy từ API

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Xin chào, {user?.email?.split('@')[0]}!</h1>
        <Button onClick={() => navigate('/contractor-portal')}>
          <Briefcase className="h-4 w-4 mr-2" />
          Xem tất cả công việc
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Việc đang làm" value={activeTasks.length} icon={Clock} />
        <StatCard title="Thu nhập tháng này" value={`${totalEarnings.toLocaleString()} ₫`} icon={DollarSign} description={`Từ ${completedTasks.length} việc hoàn thành`} />
        <StatCard title="Đánh giá chất lượng" value={`${qualityRating}/5.0`} icon={Star} description="Từ khách hàng" />
        <StatCard title="Giao bài đúng hạn" value={`${onTimeRate}%`} icon={TrendingUp} />
      </div>
    </div>
  )
}

export function Dashboard() {
  const { user } = useAuth()
  const { hasAnyPermission } = usePermissions()

  const renderDashboard = useCallback(() => {
    const isAdmin = hasAnyPermission([PERMISSIONS.REPORTS_VIEW_REVENUE]) && ['admin', 'accountant', 'sales_manager'].includes(user?.role || '');
    const isContractor = hasAnyPermission([PERMISSIONS.ORDERS_VIEW_OWN]) && ['contractor', 'translator'].includes(user?.role || '');
    
    if (isAdmin) {
      return <AdminDashboard />
    }
    if (isContractor) {
      return <ContractorDashboard />
    }
    // Mặc định là Client Dashboard
    return <ClientDashboard />
  }, [user, hasAnyPermission])

  return <div className="p-4 sm:p-6 lg:p-8">{renderDashboard()}</div>
}
