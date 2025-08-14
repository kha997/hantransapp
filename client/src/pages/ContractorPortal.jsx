import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/useToast";
import { FileText, Clock, CheckCircle, AlertCircle, DollarSign, Calendar } from 'lucide-react';

export const ContractorPortal = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalAssignments: 0,
    pendingAssignments: 0,
    completedAssignments: 0,
    totalEarnings: 0
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchContractorData();
  }, []);

  const fetchContractorData = async () => {
    try {
      setLoading(true);
      console.log('Fetching contractor assignments and statistics...');
      
      // Mock data for contractor assignments
      const mockAssignments = [
        {
          id: 1,
          projectTitle: "Legal Document Translation",
          clientName: "ABC Law Firm",
          sourceLanguage: "English",
          targetLanguage: "Vietnamese",
          wordCount: 2500,
          deadline: "2024-01-15",
          status: "in_progress",
          rate: 0.12,
          estimatedEarnings: 300
        },
        {
          id: 2,
          projectTitle: "Medical Report Translation",
          clientName: "City Hospital",
          sourceLanguage: "Vietnamese",
          targetLanguage: "English",
          wordCount: 1800,
          deadline: "2024-01-20",
          status: "pending",
          rate: 0.15,
          estimatedEarnings: 270
        },
        {
          id: 3,
          projectTitle: "Technical Manual Translation",
          clientName: "Tech Solutions Inc",
          sourceLanguage: "English",
          targetLanguage: "Vietnamese",
          wordCount: 3200,
          deadline: "2024-01-10",
          status: "completed",
          rate: 0.10,
          estimatedEarnings: 320
        }
      ];

      setAssignments(mockAssignments);
      
      // Calculate statistics
      const totalAssignments = mockAssignments.length;
      const pendingAssignments = mockAssignments.filter(a => a.status === 'pending').length;
      const completedAssignments = mockAssignments.filter(a => a.status === 'completed').length;
      const totalEarnings = mockAssignments
        .filter(a => a.status === 'completed')
        .reduce((sum, a) => sum + a.estimatedEarnings, 0);

      setStats({
        totalAssignments,
        pendingAssignments,
        completedAssignments,
        totalEarnings
      });

      console.log('Contractor data loaded successfully');
    } catch (error) {
      console.error('Error fetching contractor data:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load contractor data"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptAssignment = async (assignmentId) => {
    try {
      console.log(`Accepting assignment ${assignmentId}...`);
      
      // Update assignment status
      setAssignments(prev => prev.map(assignment => 
        assignment.id === assignmentId 
          ? { ...assignment, status: 'in_progress' }
          : assignment
      ));

      toast({
        title: "Success",
        description: "Assignment accepted successfully"
      });
    } catch (error) {
      console.error('Error accepting assignment:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to accept assignment"
      });
    }
  };

  const handleSubmitWork = async (assignmentId) => {
    try {
      console.log(`Submitting work for assignment ${assignmentId}...`);
      
      // Update assignment status
      setAssignments(prev => prev.map(assignment => 
        assignment.id === assignmentId 
          ? { ...assignment, status: 'completed' }
          : assignment
      ));

      toast({
        title: "Success",
        description: "Work submitted successfully"
      });
    } catch (error) {
      console.error('Error submitting work:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit work"
      });
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { variant: "secondary", icon: Clock, label: "Pending" },
      in_progress: { variant: "default", icon: AlertCircle, label: "In Progress" },
      completed: { variant: "success", icon: CheckCircle, label: "Completed" }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading contractor portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Contractor Portal</h1>
        <p className="text-gray-600">Manage your translation assignments and track your earnings</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAssignments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingAssignments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedAssignments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalEarnings)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="assignments" className="space-y-6">
        <TabsList>
          <TabsTrigger value="assignments">My Assignments</TabsTrigger>
          <TabsTrigger value="earnings">Earnings</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments">
          <Card>
            <CardHeader>
              <CardTitle>Translation Assignments</CardTitle>
              <CardDescription>
                View and manage your current and past translation assignments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Languages</TableHead>
                    <TableHead>Word Count</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Earnings</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((assignment) => (
                    <TableRow key={assignment.id}>
                      <TableCell className="font-medium">
                        {assignment.projectTitle}
                      </TableCell>
                      <TableCell>{assignment.clientName}</TableCell>
                      <TableCell>
                        {assignment.sourceLanguage} → {assignment.targetLanguage}
                      </TableCell>
                      <TableCell>{assignment.wordCount.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          {new Date(assignment.deadline).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(assignment.status)}
                      </TableCell>
                      <TableCell>
                        {formatCurrency(assignment.estimatedEarnings)}
                      </TableCell>
                      <TableCell>
                        {assignment.status === 'pending' && (
                          <Button
                            size="sm"
                            onClick={() => handleAcceptAssignment(assignment.id)}
                          >
                            Accept
                          </Button>
                        )}
                        {assignment.status === 'in_progress' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSubmitWork(assignment.id)}
                          >
                            Submit Work
                          </Button>
                        )}
                        {assignment.status === 'completed' && (
                          <Badge variant="success">Completed</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="earnings">
          <Card>
            <CardHeader>
              <CardTitle>Earnings Summary</CardTitle>
              <CardDescription>
                Track your earnings from completed translation projects
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(stats.totalEarnings)}
                    </div>
                    <div className="text-sm text-green-600">Total Earned</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {stats.completedAssignments}
                    </div>
                    <div className="text-sm text-blue-600">Projects Completed</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {stats.completedAssignments > 0 
                        ? formatCurrency(stats.totalEarnings / stats.completedAssignments)
                        : formatCurrency(0)
                      }
                    </div>
                    <div className="text-sm text-purple-600">Average per Project</div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Recent Completed Projects</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Project</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Word Count</TableHead>
                        <TableHead>Rate</TableHead>
                        <TableHead>Earnings</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assignments
                        .filter(assignment => assignment.status === 'completed')
                        .map((assignment) => (
                          <TableRow key={assignment.id}>
                            <TableCell className="font-medium">
                              {assignment.projectTitle}
                            </TableCell>
                            <TableCell>{assignment.clientName}</TableCell>
                            <TableCell>{assignment.wordCount.toLocaleString()}</TableCell>
                            <TableCell>{formatCurrency(assignment.rate)}/word</TableCell>
                            <TableCell className="font-semibold text-green-600">
                              {formatCurrency(assignment.estimatedEarnings)}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};