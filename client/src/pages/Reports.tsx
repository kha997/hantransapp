import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DatePickerWithRange } from '@/components/ui/date-range-picker'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { DateRange } from 'react-day-picker'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts'
import {
  DollarSign,
  TrendingUp,
  Users,
  FileText,
  Download,
  Calendar,
  Database
} from 'lucide-react'
import { getRevenueReport, getContractorReport, getClientReport } from '@/api/reports'
import { seedAllData } from '@/api/seed'
import { useToast } from '@/hooks/useToast'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4']

export function Reports() {
  const [revenueData, setRevenueData] = useState<any>(null)
  const [contractorData, setContractorData] = useState<any>(null)
  const [clientData, setClientData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2024, 0, 1), // January 1, 2024
    to: new Date(2024, 0, 31)   // January 31, 2024
  })
  const { toast } = useToast()

  const fetchReports = async () => {
    try {
      setLoading(true)

      const params = {
        startDate: dateRange?.from?.toISOString().split('T')[0] || '2024-01-01',
        endDate: dateRange?.to?.toISOString().split('T')[0] || '2024-01-31'
      }

      console.log('Reports Page: Fetching reports with params:', params)
      console.log('Reports Page: Date range state:', dateRange)

      const [revenueResponse, contractorResponse, clientResponse] = await Promise.all([
        getRevenueReport(params) as any,
        getContractorReport(params) as any,
        getClientReport(params) as any
      ])

      console.log('Reports Page: Revenue response:', revenueResponse)
      console.log('Reports Page: Contractor response:', contractorResponse)
      console.log('Reports Page: Client response:', clientResponse)

      setRevenueData(revenueResponse.report)
      setContractorData(contractorResponse.contractors)
      setClientData(clientResponse.clients)

      console.log('Reports Page: State updated with data')
    } catch (error: any) {
      console.error('Reports Page: Error fetching reports:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSeedData = async () => {
    try {
      setSeeding(true)
      console.log('Reports Page: Seeding sample data...')

      await seedAllData()

      toast({
        title: "Success",
        description: "Sample data has been created successfully!",
      })

      // Refresh the reports after seeding
      await fetchReports()
    } catch (error: any) {
      console.error('Reports Page: Error seeding data:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setSeeding(false)
    }
  }

  useEffect(() => {
    console.log('Reports Page: useEffect triggered, dateRange:', dateRange)
    fetchReports()
  }, [dateRange])

  const handleDateRangeChange = (newDateRange: DateRange | undefined) => {
    console.log('Reports Page: Date range changed - Previous:', dateRange)
    console.log('Reports Page: Date range changed - New:', newDateRange)
    console.log('Reports Page: Date range changed - New from:', newDateRange?.from)
    console.log('Reports Page: Date range changed - New to:', newDateRange?.to)
    setDateRange(newDateRange)
    setShowDatePicker(false)
  }

  const handleExportReport = async () => {
    try {
      setExporting(true)
      console.log('Reports Page: Exporting report as PDF...')

      // Create a new jsPDF instance
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      let yPosition = 20

      // Add title
      pdf.setFontSize(20)
      pdf.setFont('helvetica', 'bold')
      pdf.text('HANU Translation Company - Reports & Analytics', pageWidth / 2, yPosition, { align: 'center' })
      yPosition += 15

      // Add date range
      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'normal')
      const dateRangeText = `Report Period: ${dateRange?.from?.toLocaleDateString()} - ${dateRange?.to?.toLocaleDateString()}`
      pdf.text(dateRangeText, pageWidth / 2, yPosition, { align: 'center' })
      yPosition += 15

      // Add generated date
      pdf.setFontSize(10)
      pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, yPosition, { align: 'center' })
      yPosition += 20

      // Add key metrics section
      pdf.setFontSize(16)
      pdf.setFont('helvetica', 'bold')
      pdf.text('Key Metrics', 20, yPosition)
      yPosition += 10

      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'normal')

      // Revenue metrics
      pdf.text(`Total Revenue: $${revenueData?.totalRevenue?.toLocaleString() || '0'}`, 20, yPosition)
      yPosition += 7
      pdf.text(`Total Orders: ${revenueData?.totalOrders || '0'}`, 20, yPosition)
      yPosition += 7
      pdf.text(`Average Order Value: $${revenueData?.averageOrderValue?.toFixed(2) || '0.00'}`, 20, yPosition)
      yPosition += 7
      pdf.text(`Active Clients: ${clientData?.length || '0'}`, 20, yPosition)
      yPosition += 15

      // Revenue by Language Pairs
      if (revenueData?.revenueByLanguage?.length > 0) {
        pdf.setFontSize(14)
        pdf.setFont('helvetica', 'bold')
        pdf.text('Revenue by Language Pairs', 20, yPosition)
        yPosition += 10

        pdf.setFontSize(10)
        pdf.setFont('helvetica', 'normal')

        revenueData.revenueByLanguage.slice(0, 5).forEach((item: any) => {
          pdf.text(`${item.languagePair}: $${item.revenue.toLocaleString()} (${item.orders} orders)`, 25, yPosition)
          yPosition += 6
        })
        yPosition += 10
      }

      // Revenue by Document Types
      if (revenueData?.revenueByDocumentType?.length > 0) {
        pdf.setFontSize(14)
        pdf.setFont('helvetica', 'bold')
        pdf.text('Revenue by Document Types', 20, yPosition)
        yPosition += 10

        pdf.setFontSize(10)
        pdf.setFont('helvetica', 'normal')

        revenueData.revenueByDocumentType.slice(0, 5).forEach((item: any) => {
          pdf.text(`${item.documentType}: $${item.revenue.toLocaleString()} (${item.orders} orders)`, 25, yPosition)
          yPosition += 6
        })
        yPosition += 15
      }

      // Add new page if needed
      if (yPosition > pageHeight - 40) {
        pdf.addPage()
        yPosition = 20
      }

      // Top Contractors
      if (contractorData?.length > 0) {
        pdf.setFontSize(14)
        pdf.setFont('helvetica', 'bold')
        pdf.text('Top Performing Contractors', 20, yPosition)
        yPosition += 10

        pdf.setFontSize(10)
        pdf.setFont('helvetica', 'normal')

        contractorData.slice(0, 5).forEach((contractor: any, index: number) => {
          pdf.text(`${index + 1}. ${contractor.contractorName}`, 25, yPosition)
          yPosition += 5
          pdf.text(`   Total Earnings: $${contractor.totalEarnings.toLocaleString()}`, 25, yPosition)
          yPosition += 5
          pdf.text(`   Jobs Completed: ${contractor.totalJobs}`, 25, yPosition)
          yPosition += 5
          pdf.text(`   Quality Rating: ${contractor.qualityRating}/5`, 25, yPosition)
          yPosition += 5
          pdf.text(`   On-time Delivery: ${contractor.deadlineCompliance}%`, 25, yPosition)
          yPosition += 8
        })
        yPosition += 10
      }

      // Add new page if needed
      if (yPosition > pageHeight - 60) {
        pdf.addPage()
        yPosition = 20
      }

      // Top Clients
      if (clientData?.length > 0) {
        pdf.setFontSize(14)
        pdf.setFont('helvetica', 'bold')
        pdf.text('Top Clients by Revenue', 20, yPosition)
        yPosition += 10

        pdf.setFontSize(10)
        pdf.setFont('helvetica', 'normal')

        clientData.slice(0, 5).forEach((client: any, index: number) => {
          pdf.text(`${index + 1}. ${client.clientName}`, 25, yPosition)
          yPosition += 5
          pdf.text(`   Total Spent: $${client.totalSpent.toLocaleString()}`, 25, yPosition)
          yPosition += 5
          pdf.text(`   Total Orders: ${client.totalOrders}`, 25, yPosition)
          yPosition += 5
          pdf.text(`   Average Order Value: $${client.averageOrderValue.toFixed(2)}`, 25, yPosition)
          yPosition += 5
          pdf.text(`   Loyalty Status: ${client.loyaltyStatus}`, 25, yPosition)
          yPosition += 8
        })
      }

      // Add footer
      pdf.setFontSize(8)
      pdf.setFont('helvetica', 'italic')
      pdf.text('HANU Translation Company - Confidential Report', pageWidth / 2, pageHeight - 10, { align: 'center' })

      // Save the PDF
      const fileName = `HANU-Reports-${dateRange?.from?.toISOString().split('T')[0]}-to-${dateRange?.to?.toISOString().split('T')[0]}.pdf`
      pdf.save(fileName)

      toast({
        title: "Success",
        description: "Report exported successfully as PDF",
      })
    } catch (error: any) {
      console.error('Reports Page: Error exporting report:', error)
      toast({
        title: "Error",
        description: "Failed to export report",
        variant: "destructive",
      })
    } finally {
      setExporting(false)
    }
  }

  // Check if data is empty
  const isDataEmpty = !revenueData?.totalRevenue && !contractorData?.length && !clientData?.length

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Reports & Analytics
        </h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowDatePicker(!showDatePicker)}
          >
            <Calendar className="mr-2 h-4 w-4" />
            Date Range
          </Button>
          <Button
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
            onClick={handleExportReport}
            disabled={exporting}
          >
            <Download className="mr-2 h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export PDF'}
          </Button>
        </div>
      </div>

      {/* Show seed data button if data is empty */}
      {isDataEmpty && (
        <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-yellow-600" />
              No Data Available
            </CardTitle>
            <CardDescription>
              It looks like there's no data in the database yet. Would you like to create some sample data to see how the reports work?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleSeedData}
              disabled={seeding}
              className="bg-yellow-600 hover:bg-yellow-700 text-white"
            >
              <Database className="mr-2 h-4 w-4" />
              {seeding ? 'Creating Sample Data...' : 'Create Sample Data'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Date Range Picker */}
      {showDatePicker && (
        <Card className="p-4">
          <CardHeader>
            <CardTitle>Select Date Range</CardTitle>
            <CardDescription>
              Choose the date range for your reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DatePickerWithRange
              date={dateRange}
              onDateChange={handleDateRangeChange}
            />
          </CardContent>
        </Card>
      )}

      {/* Current Date Range Display */}
      <Card className="bg-blue-50 dark:bg-blue-900/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Current Report Period:</p>
              <p className="text-lg font-semibold">
                {dateRange?.from?.toLocaleDateString()} - {dateRange?.to?.toLocaleDateString()}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowDatePicker(true)}>
              Change Period
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${revenueData?.totalRevenue?.toLocaleString() || '0'}</div>
            <p className="text-xs text-muted-foreground">
              +12% from previous period
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <FileText className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{revenueData?.totalOrders || '0'}</div>
            <p className="text-xs text-muted-foreground">
              +8% from previous period
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${revenueData?.averageOrderValue?.toFixed(2) || '0.00'}</div>
            <p className="text-xs text-muted-foreground">
              +3% from previous period
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <Users className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clientData?.length || '0'}</div>
            <p className="text-xs text-muted-foreground">
              +5% from previous period
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="revenue">Revenue Analysis</TabsTrigger>
          <TabsTrigger value="contractors">Contractor Performance</TabsTrigger>
          <TabsTrigger value="clients">Client Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Revenue by Language Pair</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueData?.revenueByLanguage || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="languagePair" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Revenue by Document Type</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={revenueData?.revenueByDocumentType || []}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="revenue"
                    >
                      {revenueData?.revenueByDocumentType?.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="contractors" className="space-y-4">
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Top Performing Contractors</CardTitle>
              <CardDescription>
                Based on quality rating and deadline compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contractorData?.length > 0 ? contractorData.map((contractor: any, index: number) => (
                  <div key={contractor.contractorId} className="flex items-center space-x-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
                        <span className="text-sm font-medium text-white">
                          {contractor.contractorName.charAt(0)}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {contractor.contractorName}
                      </p>
                      <div className="grid grid-cols-2 gap-4 mt-2">
                        <div>
                          <p className="text-xs text-gray-500">Quality Rating</p>
                          <div className="flex items-center gap-2">
                            <Progress value={contractor.qualityRating * 20} className="h-2 flex-1" />
                            <span className="text-xs">{contractor.qualityRating}/5</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">On-time Delivery</p>
                          <div className="flex items-center gap-2">
                            <Progress value={contractor.deadlineCompliance} className="h-2 flex-1" />
                            <span className="text-xs">{contractor.deadlineCompliance}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">${contractor.totalEarnings.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{contractor.totalJobs} jobs</p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-500">
                    No contractor data available for this period
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clients" className="space-y-4">
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Top Clients by Revenue</CardTitle>
              <CardDescription>
                Your most valuable clients this period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {clientData?.length > 0 ? clientData.map((client: any, index: number) => (
                  <div key={client.clientId} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center">
                          <span className="text-sm font-medium text-white">
                            {client.clientName.charAt(0)}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {client.clientName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {client.totalOrders} orders • {client.loyaltyStatus} member
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">${client.totalSpent.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">
                        Avg: ${client.averageOrderValue.toFixed(2)}
                      </p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-500">
                    No client data available for this period
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}