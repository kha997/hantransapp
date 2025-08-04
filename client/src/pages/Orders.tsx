import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  FileText,
  Clock,
  DollarSign,
  User
} from 'lucide-react'
import { getOrders, updateOrderStatus, createOrder, type Order } from '@/api/orders'
import { useToast } from '@/hooks/useToast'

const statusColors = {
  new: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
  quoted: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
  awaiting_payment: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
  paid: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
  in_progress: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300',
  delivered: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300',
  archived: 'bg-slate-100 text-slate-800 dark:bg-slate-900/20 dark:text-slate-300'
}

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const { toast } = useToast()

  // Form state for creating new order
  const [newOrder, setNewOrder] = useState({
    clientName: '',
    clientEmail: '',
    sourceLanguage: '',
    targetLanguage: '',
    documentType: '',
    wordCount: '',
    pageCount: '',
    urgencyLevel: 'standard',
    needsNotarization: false,
    specialInstructions: '',
    basePrice: '',
    urgencyFee: '',
    notarizationFee: '',
    totalPrice: '',
    estimatedDelivery: ''
  })

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await getOrders() as any
        setOrders(response.orders)
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [toast])

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus(orderId, newStatus)
      setOrders(orders.map(order => 
        order._id === orderId ? { ...order, status: newStatus as any } : order
      ))
      toast({
        title: "Success",
        description: "Order status updated successfully",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreateLoading(true)

    try {
      // Validate required fields
      if (!newOrder.clientName || !newOrder.clientEmail || !newOrder.sourceLanguage || 
          !newOrder.targetLanguage || !newOrder.documentType || !newOrder.wordCount || 
          !newOrder.pageCount || !newOrder.basePrice || !newOrder.totalPrice || 
          !newOrder.estimatedDelivery) {
        throw new Error('Please fill in all required fields')
      }

      // Prepare order data
      const orderData = {
        clientName: newOrder.clientName,
        clientEmail: newOrder.clientEmail,
        sourceLanguage: newOrder.sourceLanguage,
        targetLanguage: newOrder.targetLanguage,
        documentType: newOrder.documentType,
        wordCount: parseInt(newOrder.wordCount),
        pageCount: parseInt(newOrder.pageCount),
        urgencyLevel: newOrder.urgencyLevel,
        needsNotarization: newOrder.needsNotarization,
        specialInstructions: newOrder.specialInstructions,
        basePrice: parseFloat(newOrder.basePrice),
        urgencyFee: parseFloat(newOrder.urgencyFee) || 0,
        notarizationFee: parseFloat(newOrder.notarizationFee) || 0,
        totalPrice: parseFloat(newOrder.totalPrice),
        estimatedDelivery: newOrder.estimatedDelivery,
        files: []
      }

      const response = await createOrder(orderData)
      
      // Add the new order to the list
      const updatedOrders = await getOrders() as any
      setOrders(updatedOrders.orders)
      
      // Reset form and close dialog
      setNewOrder({
        clientName: '',
        clientEmail: '',
        sourceLanguage: '',
        targetLanguage: '',
        documentType: '',
        wordCount: '',
        pageCount: '',
        urgencyLevel: 'standard',
        needsNotarization: false,
        specialInstructions: '',
        basePrice: '',
        urgencyFee: '',
        notarizationFee: '',
        totalPrice: '',
        estimatedDelivery: ''
      })
      setShowCreateDialog(false)

      toast({
        title: "Success",
        description: "Order created successfully",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setCreateLoading(false)
    }
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order._id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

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
          Orders Management
        </h1>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
              <Plus className="mr-2 h-4 w-4" />
              New Order
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
            <DialogHeader>
              <DialogTitle>Create New Order</DialogTitle>
              <DialogDescription>
                Fill in the details to create a new translation order
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientName">Client Name *</Label>
                  <Input
                    id="clientName"
                    value={newOrder.clientName}
                    onChange={(e) => setNewOrder({...newOrder, clientName: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="clientEmail">Client Email *</Label>
                  <Input
                    id="clientEmail"
                    type="email"
                    value={newOrder.clientEmail}
                    onChange={(e) => setNewOrder({...newOrder, clientEmail: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="sourceLanguage">Source Language *</Label>
                  <Select value={newOrder.sourceLanguage} onValueChange={(value) => setNewOrder({...newOrder, sourceLanguage: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Spanish">Spanish</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                      <SelectItem value="German">German</SelectItem>
                      <SelectItem value="Chinese">Chinese</SelectItem>
                      <SelectItem value="Japanese">Japanese</SelectItem>
                      <SelectItem value="Korean">Korean</SelectItem>
                      <SelectItem value="Vietnamese">Vietnamese</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="targetLanguage">Target Language *</Label>
                  <Select value={newOrder.targetLanguage} onValueChange={(value) => setNewOrder({...newOrder, targetLanguage: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select target language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Spanish">Spanish</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                      <SelectItem value="German">German</SelectItem>
                      <SelectItem value="Chinese">Chinese</SelectItem>
                      <SelectItem value="Japanese">Japanese</SelectItem>
                      <SelectItem value="Korean">Korean</SelectItem>
                      <SelectItem value="Vietnamese">Vietnamese</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="documentType">Document Type *</Label>
                  <Select value={newOrder.documentType} onValueChange={(value) => setNewOrder({...newOrder, documentType: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select document type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Legal">Legal</SelectItem>
                      <SelectItem value="Medical">Medical</SelectItem>
                      <SelectItem value="Technical">Technical</SelectItem>
                      <SelectItem value="Business">Business</SelectItem>
                      <SelectItem value="Academic">Academic</SelectItem>
                      <SelectItem value="Personal">Personal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="urgencyLevel">Urgency Level</Label>
                  <Select value={newOrder.urgencyLevel} onValueChange={(value) => setNewOrder({...newOrder, urgencyLevel: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="express">Express</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="wordCount">Word Count *</Label>
                  <Input
                    id="wordCount"
                    type="number"
                    value={newOrder.wordCount}
                    onChange={(e) => setNewOrder({...newOrder, wordCount: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="pageCount">Page Count *</Label>
                  <Input
                    id="pageCount"
                    type="number"
                    value={newOrder.pageCount}
                    onChange={(e) => setNewOrder({...newOrder, pageCount: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="basePrice">Base Price *</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    step="0.01"
                    value={newOrder.basePrice}
                    onChange={(e) => setNewOrder({...newOrder, basePrice: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="urgencyFee">Urgency Fee</Label>
                  <Input
                    id="urgencyFee"
                    type="number"
                    step="0.01"
                    value={newOrder.urgencyFee}
                    onChange={(e) => setNewOrder({...newOrder, urgencyFee: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="notarizationFee">Notarization Fee</Label>
                  <Input
                    id="notarizationFee"
                    type="number"
                    step="0.01"
                    value={newOrder.notarizationFee}
                    onChange={(e) => setNewOrder({...newOrder, notarizationFee: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="totalPrice">Total Price *</Label>
                  <Input
                    id="totalPrice"
                    type="number"
                    step="0.01"
                    value={newOrder.totalPrice}
                    onChange={(e) => setNewOrder({...newOrder, totalPrice: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="estimatedDelivery">Estimated Delivery *</Label>
                  <Input
                    id="estimatedDelivery"
                    type="date"
                    value={newOrder.estimatedDelivery}
                    onChange={(e) => setNewOrder({...newOrder, estimatedDelivery: e.target.value})}
                    required
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="needsNotarization"
                  checked={newOrder.needsNotarization}
                  onCheckedChange={(checked) => setNewOrder({...newOrder, needsNotarization: checked as boolean})}
                />
                <Label htmlFor="needsNotarization">Needs Notarization</Label>
              </div>

              <div>
                <Label htmlFor="specialInstructions">Special Instructions</Label>
                <Textarea
                  id="specialInstructions"
                  value={newOrder.specialInstructions}
                  onChange={(e) => setNewOrder({...newOrder, specialInstructions: e.target.value})}
                  placeholder="Any special instructions for this order..."
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                  disabled={createLoading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createLoading}>
                  {createLoading ? 'Creating...' : 'Create Order'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search orders, clients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="quoted">Quoted</SelectItem>
                <SelectItem value="awaiting_payment">Awaiting Payment</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Orders ({filteredOrders.length})</CardTitle>
          <CardDescription>
            Manage and track all translation orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Languages</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="font-medium">#{order._id.slice(-6)}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{order.clientName}</div>
                      <div className="text-sm text-gray-500">{order.clientEmail}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {order.sourceLanguage} → {order.targetLanguage}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{order.documentType}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[order.status]}>
                      {order.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">${order.totalPrice}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {new Date(order.estimatedDelivery).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl bg-white dark:bg-gray-900">
                          <DialogHeader>
                            <DialogTitle>Order Details</DialogTitle>
                            <DialogDescription>
                              Order #{selectedOrder?._id.slice(-6)}
                            </DialogDescription>
                          </DialogHeader>
                          {selectedOrder && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Client</label>
                                  <p>{selectedOrder.clientName}</p>
                                  <p className="text-sm text-gray-500">{selectedOrder.clientEmail}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Languages</label>
                                  <p>{selectedOrder.sourceLanguage} → {selectedOrder.targetLanguage}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Document Type</label>
                                  <p>{selectedOrder.documentType}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Word Count</label>
                                  <p>{selectedOrder.wordCount} words ({selectedOrder.pageCount} pages)</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Urgency</label>
                                  <p className="capitalize">{selectedOrder.urgencyLevel}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Notarization</label>
                                  <p>{selectedOrder.needsNotarization ? 'Required' : 'Not required'}</p>
                                </div>
                              </div>
                              
                              <div>
                                <label className="text-sm font-medium">Special Instructions</label>
                                <p className="text-sm">{selectedOrder.specialInstructions || 'None'}</p>
                              </div>

                              <div>
                                <label className="text-sm font-medium">Pricing Breakdown</label>
                                <div className="space-y-1 text-sm">
                                  <div className="flex justify-between">
                                    <span>Base Price:</span>
                                    <span>${selectedOrder.basePrice}</span>
                                  </div>
                                  {selectedOrder.urgencyFee > 0 && (
                                    <div className="flex justify-between">
                                      <span>Urgency Fee:</span>
                                      <span>${selectedOrder.urgencyFee}</span>
                                    </div>
                                  )}
                                  {selectedOrder.notarizationFee > 0 && (
                                    <div className="flex justify-between">
                                      <span>Notarization Fee:</span>
                                      <span>${selectedOrder.notarizationFee}</span>
                                    </div>
                                  )}
                                  <div className="flex justify-between font-medium border-t pt-1">
                                    <span>Total:</span>
                                    <span>${selectedOrder.totalPrice}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <Select
                                  value={selectedOrder.status}
                                  onValueChange={(value) => handleStatusUpdate(selectedOrder._id, value)}
                                >
                                  <SelectTrigger className="w-48">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="new">New</SelectItem>
                                    <SelectItem value="quoted">Quoted</SelectItem>
                                    <SelectItem value="awaiting_payment">Awaiting Payment</SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="in_progress">In Progress</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="delivered">Delivered</SelectItem>
                                    <SelectItem value="archived">Archived</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}