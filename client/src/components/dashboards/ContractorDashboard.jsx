import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/use-toast';
import { 
  FileText, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Calendar,
  Languages,
  Bell
} from 'lucide-react';
import { getContractorTasks, getContractorStats } from '@/api/contractor';

const ContractorDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    monthlyOrders: 0,
    monthlyPages: 0,
    monthlyEarnings: 0,
    unpaidAmount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      console.log('Fetching contractor dashboard data...');
      
      const [tasksResponse, statsResponse] = await Promise.all([
        getContractorTasks(),
        getContractorStats()
      ]);

      console.log('Tasks data received:', tasksResponse);
      console.log('Stats data received:', statsResponse);

      setTasks(tasksResponse || []);
      setStats(statsResponse || {
        monthlyOrders: 0,
        monthlyPages: 0,
        monthlyEarnings: 0,
        unpaidAmount: 0
      });

    } catch (error) {
      console.error('Error fetching contractor dashboard data:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error.message || "Không thể tải dữ liệu dashboard"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'assigned': { label: 'Đã giao', variant: 'secondary' },
      'in_progress': { label: 'Đang thực hiện', variant: 'default' },
      'completed': { label: 'Hoàn thành', variant: 'success' },
      'delivered': { label: 'Đã giao hàng', variant: 'success' },
      'pending': { label: 'Chờ xử lý', variant: 'warning' }
    };

    const config = statusConfig[status] || { label: status, variant: 'secondary' };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Dịch thuật viên</h1>
          <p className="text-muted-foreground">
            Quản lý công việc và theo dõi thu nhập của bạn
          </p>
        </div>
        <Button onClick={fetchDashboardData} variant="outline">
          Làm mới
        </Button>
      </div>

      {/* Monthly Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Đơn hàng tháng này</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.monthlyOrders}</div>
            <p className="text-xs text-muted-foreground">
              Tổng số đơn hàng được giao
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trang đã dịch</CardTitle>
            <Languages className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.monthlyPages}</div>
            <p className="text-xs text-muted-foreground">
              Số trang hoàn thành tháng này
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Thu nhập tháng này</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.monthlyEarnings)}</div>
            <p className="text-xs text-muted-foreground">
              Tổng thu nhập tháng hiện tại
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chưa thanh toán</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.unpaidAmount)}</div>
            <p className="text-xs text-muted-foreground">
              Thanh toán vào ngày 5 hàng tháng
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Thông báo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-blue-900">Ưu đãi đặc biệt</p>
                <p className="text-sm text-blue-700">
                  Hoàn thành đơn hàng trước thời hạn để nhận thêm 10% thưởng
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-green-900">Thanh toán</p>
                <p className="text-sm text-green-700">
                  Thanh toán tháng trước đã được chuyển vào ngày 5
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assigned Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Đơn hàng được giao</CardTitle>
          <p className="text-sm text-muted-foreground">
            Danh sách các đơn hàng hiện tại của bạn
          </p>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Hiện tại không có đơn hàng nào</p>
              <p className="text-sm text-muted-foreground mt-1">
                Các đơn hàng mới sẽ xuất hiện ở đây khi được giao cho bạn
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <div key={task.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">Đơn hàng #{task.orderId}</h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <Calendar className="h-4 w-4" />
                        Ngày giao: {formatDate(task.assignedDate)}
                      </p>
                    </div>
                    {getStatusBadge(task.status)}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Ngôn ngữ</p>
                      <p className="font-medium">{task.sourceLanguage} → {task.targetLanguage}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Số trang</p>
                      <p className="font-medium">{task.pages} trang</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Giá trị</p>
                      <p className="font-medium">{formatCurrency(task.price)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Hạn chót</p>
                      <p className="font-medium">{formatDate(task.deadline)}</p>
                    </div>
                  </div>

                  {task.notes && (
                    <>
                      <Separator className="my-3" />
                      <div>
                        <p className="text-sm text-muted-foreground">Ghi chú:</p>
                        <p className="text-sm mt-1">{task.notes}</p>
                      </div>
                    </>
                  )}

                  <div className="flex gap-2 mt-4">
                    {task.status === 'assigned' && (
                      <Button size="sm">Bắt đầu làm việc</Button>
                    )}
                    {task.status === 'in_progress' && (
                      <Button size="sm">Gửi bản dịch</Button>
                    )}
                    <Button size="sm" variant="outline">Xem chi tiết</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Information */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin thanh toán</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="font-medium">Chu kỳ thanh toán</p>
                <p className="text-sm text-muted-foreground">
                  Thanh toán được thực hiện vào ngày 5 hàng tháng
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-muted-foreground" />
            </div>
            
            {stats.unpaidAmount > 0 && (
              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                <div>
                  <p className="font-medium text-yellow-900">Số tiền chờ thanh toán</p>
                  <p className="text-sm text-yellow-700">
                    Sẽ được thanh toán vào ngày 5 tháng tới
                  </p>
                </div>
                <p className="text-lg font-bold text-yellow-900">
                  {formatCurrency(stats.unpaidAmount)}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorDashboard;