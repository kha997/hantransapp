import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast";
import { Calendar, DollarSign, FileText, TrendingUp, Download, Filter } from 'lucide-react';

const AccountantPortal = () => {
  const [financialData, setFinancialData] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    pendingPayments: 0
  });
  const [transactions, setTransactions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPeriod, setFilterPeriod] = useState('month');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchFinancialData();
    fetchTransactions();
    fetchInvoices();
    fetchReports();
  }, [filterPeriod, filterStatus]);

  const fetchFinancialData = async () => {
    try {
      console.log('Fetching financial data for accountant portal');
      setLoading(true);
      
      // Mock data - replace with actual API call
      const mockData = {
        totalRevenue: 125000,
        totalExpenses: 85000,
        netProfit: 40000,
        pendingPayments: 15000
      };
      
      setFinancialData(mockData);
      console.log('Financial data loaded successfully');
    } catch (error) {
      console.error('Error fetching financial data:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load financial data"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      console.log('Fetching transactions data');
      
      // Mock transactions data
      const mockTransactions = [
        {
          id: 1,
          date: '2024-01-15',
          description: 'Translation Project #001',
          client: 'ABC Corp',
          amount: 2500,
          type: 'income',
          status: 'completed'
        },
        {
          id: 2,
          date: '2024-01-14',
          description: 'Contractor Payment',
          contractor: 'John Translator',
          amount: -800,
          type: 'expense',
          status: 'paid'
        },
        {
          id: 3,
          date: '2024-01-13',
          description: 'Translation Project #002',
          client: 'XYZ Ltd',
          amount: 3200,
          type: 'income',
          status: 'pending'
        }
      ];
      
      setTransactions(mockTransactions);
      console.log('Transactions loaded successfully');
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load transactions"
      });
    }
  };

  const fetchInvoices = async () => {
    try {
      console.log('Fetching invoices data');
      
      // Mock invoices data
      const mockInvoices = [
        {
          id: 'INV-001',
          client: 'ABC Corp',
          amount: 2500,
          dueDate: '2024-02-15',
          status: 'paid',
          issueDate: '2024-01-15'
        },
        {
          id: 'INV-002',
          client: 'XYZ Ltd',
          amount: 3200,
          dueDate: '2024-02-20',
          status: 'pending',
          issueDate: '2024-01-20'
        },
        {
          id: 'INV-003',
          client: 'DEF Inc',
          amount: 1800,
          dueDate: '2024-02-10',
          status: 'overdue',
          issueDate: '2024-01-10'
        }
      ];
      
      setInvoices(mockInvoices);
      console.log('Invoices loaded successfully');
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load invoices"
      });
    }
  };

  const fetchReports = async () => {
    try {
      console.log('Fetching reports data');
      
      // Mock reports data
      const mockReports = [
        {
          id: 1,
          name: 'Monthly Revenue Report',
          type: 'revenue',
          period: 'January 2024',
          generatedDate: '2024-02-01',
          status: 'ready'
        },
        {
          id: 2,
          name: 'Contractor Payments Report',
          type: 'expenses',
          period: 'January 2024',
          generatedDate: '2024-02-01',
          status: 'ready'
        },
        {
          id: 3,
          name: 'Tax Summary Report',
          type: 'tax',
          period: 'Q4 2023',
          generatedDate: '2024-01-31',
          status: 'ready'
        }
      ];
      
      setReports(mockReports);
      console.log('Reports loaded successfully');
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load reports"
      });
    }
  };

  const handleGenerateReport = async (reportType) => {
    try {
      console.log(`Generating ${reportType} report`);
      
      toast({
        title: "Report Generation Started",
        description: `${reportType} report is being generated...`
      });
      
      // Mock report generation
      setTimeout(() => {
        toast({
          title: "Report Ready",
          description: `${reportType} report has been generated successfully`
        });
      }, 2000);
      
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate report"
      });
    }
  };

  const handleDownloadReport = async (reportId) => {
    try {
      console.log(`Downloading report ${reportId}`);
      
      toast({
        title: "Download Started",
        description: "Report download has started"
      });
      
    } catch (error) {
      console.error('Error downloading report:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to download report"
      });
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      paid: { variant: "default", className: "bg-green-100 text-green-800" },
      pending: { variant: "secondary", className: "bg-yellow-100 text-yellow-800" },
      overdue: { variant: "destructive", className: "bg-red-100 text-red-800" },
      completed: { variant: "default", className: "bg-green-100 text-green-800" },
      ready: { variant: "default", className: "bg-blue-100 text-blue-800" }
    };
    
    const config = statusConfig[status] || { variant: "secondary" };
    return (
      <Badge variant={config.variant} className={config.className}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading accountant portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Accountant Portal</h1>
        <p className="text-gray-600 mt-2">Financial management and reporting dashboard</p>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${financialData.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${financialData.totalExpenses.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+5% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${financialData.netProfit.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+18% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${financialData.pendingPayments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">3 invoices pending</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex items-center gap-2">
          <Label htmlFor="period">Period:</Label>
          <Select value={filterPeriod} onValueChange={setFilterPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Label htmlFor="status">Status:</Label>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="transactions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                View and manage all financial transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Client/Contractor</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>{transaction.date}</TableCell>
                      <TableCell>{transaction.description}</TableCell>
                      <TableCell>{transaction.client || transaction.contractor}</TableCell>
                      <TableCell className={transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}>
                        ${Math.abs(transaction.amount).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={transaction.type === 'income' ? 'default' : 'secondary'}>
                          {transaction.type}
                        </Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <Card>
            <CardHeader>
              <CardTitle>Invoice Management</CardTitle>
              <CardDescription>
                Track and manage client invoices and payments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice ID</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Issue Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.id}</TableCell>
                      <TableCell>{invoice.client}</TableCell>
                      <TableCell>${invoice.amount.toLocaleString()}</TableCell>
                      <TableCell>{invoice.issueDate}</TableCell>
                      <TableCell>{invoice.dueDate}</TableCell>
                      <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Generate New Report</CardTitle>
                <CardDescription>
                  Create financial reports for different periods and categories
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button 
                    onClick={() => handleGenerateReport('Revenue')}
                    className="flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    Revenue Report
                  </Button>
                  <Button 
                    onClick={() => handleGenerateReport('Expense')}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    Expense Report
                  </Button>
                  <Button 
                    onClick={() => handleGenerateReport('Tax')}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    Tax Report
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Available Reports</CardTitle>
                <CardDescription>
                  Download and view previously generated reports
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Report Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead>Generated Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">{report.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{report.type}</Badge>
                        </TableCell>
                        <TableCell>{report.period}</TableCell>
                        <TableCell>{report.generatedDate}</TableCell>
                        <TableCell>{getStatusBadge(report.status)}</TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDownloadReport(report.id)}
                            className="flex items-center gap-2"
                          >
                            <Download className="h-4 w-4" />
                            Download
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AccountantPortal;