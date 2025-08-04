import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Search,
  Plus,
  Eye,
  Edit,
  Mail,
  Phone,
  Building,
  Star,
  DollarSign,
  Trash2
} from 'lucide-react'
import { getClients, createClient, updateClient, deleteClient, type Client } from '@/api/clients'
import { useToast } from '@/hooks/useToast'

const loyaltyColors = {
  bronze: 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300',
  silver: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300',
  gold: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
  platinum: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300'
}

const clientTypeColors = {
  individual: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
  corporate: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
  law_office: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
  notary_partner: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300',
  other: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
}

export function Clients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [newClient, setNewClient] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    clientType: '',
    customClientType: '',
    preferredLanguages: [] as string[],
    discountRate: '',
    notes: ''
  })
  const [editClient, setEditClient] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    clientType: '',
    customClientType: '',
    preferredLanguages: [] as string[],
    discountRate: '',
    notes: ''
  })
  const { toast } = useToast()

  const fetchClients = async () => {
    try {
      const response = await getClients() as any
      setClients(response.clients)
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

  useEffect(() => {
    fetchClients()
  }, [toast])

  const handleDiscountRateChange = (value: string, isEdit: boolean = false) => {
    // Allow empty string and valid numbers
    if (value === '' || (!isNaN(parseFloat(value)) && parseFloat(value) >= 0 && parseFloat(value) <= 100)) {
      if (isEdit) {
        setEditClient({...editClient, discountRate: value})
      } else {
        setNewClient({...newClient, discountRate: value})
      }
    }
  }

  const handleCreateClient = async () => {
    try {
      setIsCreating(true)

      // Determine final client type
      const finalClientType = newClient.clientType === 'other' ? newClient.customClientType : newClient.clientType

      // Validate required fields
      if (!newClient.name || !newClient.email || !newClient.phone || !newClient.address || !finalClientType) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields",
          variant: "destructive",
        })
        return
      }

      const clientData = {
        ...newClient,
        clientType: finalClientType,
        discountRate: newClient.discountRate === '' ? 0 : parseFloat(newClient.discountRate)
      }
      delete clientData.customClientType

      await createClient(clientData)

      toast({
        title: "Success",
        description: "Client created successfully",
      })

      // Reset form
      setNewClient({
        name: '',
        email: '',
        phone: '',
        company: '',
        address: '',
        clientType: '',
        customClientType: '',
        preferredLanguages: [],
        discountRate: '',
        notes: ''
      })

      // Close dialog and refresh list
      setIsAddDialogOpen(false)
      await fetchClients()

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditClient = (client: Client) => {
    setEditingClient(client)

    // Check if client type is one of the predefined ones
    const predefinedTypes = ['individual', 'corporate', 'law_office', 'notary_partner']
    const isCustomType = !predefinedTypes.includes(client.clientType)

    setEditClient({
      name: client.name,
      email: client.email,
      phone: client.phone,
      company: client.company || '',
      address: client.address,
      clientType: isCustomType ? 'other' : client.clientType,
      customClientType: isCustomType ? client.clientType : '',
      preferredLanguages: client.preferredLanguages || [],
      discountRate: client.discountRate.toString(),
      notes: client.notes || ''
    })
    setIsEditDialogOpen(true)
  }

  const handleUpdateClient = async () => {
    if (!editingClient) return

    try {
      setIsUpdating(true)

      // Determine final client type
      const finalClientType = editClient.clientType === 'other' ? editClient.customClientType : editClient.clientType

      // Validate required fields
      if (!editClient.name || !editClient.email || !editClient.phone || !editClient.address || !finalClientType) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields",
          variant: "destructive",
        })
        return
      }

      const clientData = {
        ...editClient,
        clientType: finalClientType,
        discountRate: editClient.discountRate === '' ? 0 : parseFloat(editClient.discountRate)
      }
      delete clientData.customClientType

      await updateClient(editingClient._id, clientData)

      toast({
        title: "Success",
        description: "Client updated successfully",
      })

      // Close dialog and refresh list
      setIsEditDialogOpen(false)
      setEditingClient(null)
      await fetchClients()

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteClient = async (client: Client) => {
    try {
      setIsDeleting(true)

      await deleteClient(client._id)

      toast({
        title: "Success",
        description: "Client deleted successfully",
      })

      // Refresh the clients list
      await fetchClients()

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (client.company && client.company.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesType = typeFilter === 'all' || client.clientType === typeFilter
    return matchesSearch && matchesType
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
          Clients Management
        </h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
              <Plus className="mr-2 h-4 w-4" />
              Add Client
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl bg-white dark:bg-gray-900">
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
              <DialogDescription>
                Create a new client record with their basic information
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={newClient.name}
                    onChange={(e) => setNewClient({...newClient, name: e.target.value})}
                    placeholder="Enter client name"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newClient.email}
                    onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                    placeholder="Enter email address"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({...newClient, phone: e.target.value})}
                    placeholder="Enter phone number"
                  />
                </div>
                <div>
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={newClient.company}
                    onChange={(e) => setNewClient({...newClient, company: e.target.value})}
                    placeholder="Enter company name (optional)"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address *</Label>
                <Textarea
                  id="address"
                  value={newClient.address}
                  onChange={(e) => setNewClient({...newClient, address: e.target.value})}
                  placeholder="Enter full address"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientType">Client Type *</Label>
                  <Select value={newClient.clientType} onValueChange={(value) => setNewClient({...newClient, clientType: value, customClientType: value === 'other' ? newClient.customClientType : ''})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select client type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="individual">Individual</SelectItem>
                      <SelectItem value="corporate">Corporate</SelectItem>
                      <SelectItem value="law_office">Law Office</SelectItem>
                      <SelectItem value="notary_partner">Notary Partner</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {newClient.clientType === 'other' && (
                    <Input
                      className="mt-2"
                      value={newClient.customClientType}
                      onChange={(e) => setNewClient({...newClient, customClientType: e.target.value})}
                      placeholder="Enter custom client type"
                    />
                  )}
                </div>
                <div>
                  <Label htmlFor="discountRate">Discount Rate (%)</Label>
                  <Input
                    id="discountRate"
                    type="number"
                    min="0"
                    max="100"
                    value={newClient.discountRate}
                    onChange={(e) => handleDiscountRateChange(e.target.value, false)}
                    placeholder="Enter discount rate"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={newClient.notes}
                  onChange={(e) => setNewClient({...newClient, notes: e.target.value})}
                  placeholder="Additional notes about the client (optional)"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
                disabled={isCreating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateClient}
                disabled={isCreating}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
              >
                {isCreating ? 'Creating...' : 'Create Client'}
              </Button>
            </div>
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
                  placeholder="Search clients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="individual">Individual</SelectItem>
                <SelectItem value="corporate">Corporate</SelectItem>
                <SelectItem value="law_office">Law Office</SelectItem>
                <SelectItem value="notary_partner">Notary Partner</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Edit Client Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl bg-white dark:bg-gray-900">
          <DialogHeader>
            <DialogTitle>Edit Client</DialogTitle>
            <DialogDescription>
              Update client information
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-name">Name *</Label>
                <Input
                  id="edit-name"
                  value={editClient.name}
                  onChange={(e) => setEditClient({...editClient, name: e.target.value})}
                  placeholder="Enter client name"
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editClient.email}
                  onChange={(e) => setEditClient({...editClient, email: e.target.value})}
                  placeholder="Enter email address"
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">Phone *</Label>
                <Input
                  id="edit-phone"
                  value={editClient.phone}
                  onChange={(e) => setEditClient({...editClient, phone: e.target.value})}
                  placeholder="Enter phone number"
                />
              </div>
              <div>
                <Label htmlFor="edit-company">Company</Label>
                <Input
                  id="edit-company"
                  value={editClient.company}
                  onChange={(e) => setEditClient({...editClient, company: e.target.value})}
                  placeholder="Enter company name (optional)"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-address">Address *</Label>
              <Textarea
                id="edit-address"
                value={editClient.address}
                onChange={(e) => setEditClient({...editClient, address: e.target.value})}
                placeholder="Enter full address"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-clientType">Client Type *</Label>
                <Select value={editClient.clientType} onValueChange={(value) => setEditClient({...editClient, clientType: value, customClientType: value === 'other' ? editClient.customClientType : ''})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select client type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="corporate">Corporate</SelectItem>
                    <SelectItem value="law_office">Law Office</SelectItem>
                    <SelectItem value="notary_partner">Notary Partner</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {editClient.clientType === 'other' && (
                  <Input
                    className="mt-2"
                    value={editClient.customClientType}
                    onChange={(e) => setEditClient({...editClient, customClientType: e.target.value})}
                    placeholder="Enter custom client type"
                  />
                )}
              </div>
              <div>
                <Label htmlFor="edit-discountRate">Discount Rate (%)</Label>
                <Input
                  id="edit-discountRate"
                  type="number"
                  min="0"
                  max="100"
                  value={editClient.discountRate}
                  onChange={(e) => handleDiscountRateChange(e.target.value, true)}
                  placeholder="Enter discount rate"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={editClient.notes}
                onChange={(e) => setEditClient({...editClient, notes: e.target.value})}
                placeholder="Additional notes about the client (optional)"
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateClient}
              disabled={isUpdating}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
            >
              {isUpdating ? 'Updating...' : 'Update Client'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Clients Table */}
      <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Clients ({filteredClients.length})</CardTitle>
          <CardDescription>
            Manage your client relationships and history
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Total Spent</TableHead>
                <TableHead>Loyalty</TableHead>
                <TableHead>Last Order</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow key={client._id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{client.name}</div>
                      {client.company && (
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <Building className="h-3 w-3" />
                          {client.company}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={clientTypeColors[client.clientType] || clientTypeColors.other}>
                      {client.clientType.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Mail className="h-3 w-3" />
                        {client.email}
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <Phone className="h-3 w-3" />
                        {client.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{client.totalOrders}</TableCell>
                  <TableCell className="font-medium">${client.totalSpent.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge className={loyaltyColors[client.loyaltyStatus]}>
                      <Star className="h-3 w-3 mr-1" />
                      {client.loyaltyStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {client.lastOrderDate ? (
                      <div className="text-sm">
                        {new Date(client.lastOrderDate).toLocaleDateString()}
                      </div>
                    ) : (
                      <span className="text-gray-400">Never</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedClient(client)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl bg-white dark:bg-gray-900">
                          <DialogHeader>
                            <DialogTitle>Client Details</DialogTitle>
                            <DialogDescription>
                              {selectedClient?.name}
                            </DialogDescription>
                          </DialogHeader>
                          {selectedClient && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Name</label>
                                  <p>{selectedClient.name}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Email</label>
                                  <p>{selectedClient.email}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Phone</label>
                                  <p>{selectedClient.phone}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Client Type</label>
                                  <Badge className={clientTypeColors[selectedClient.clientType] || clientTypeColors.other}>
                                    {selectedClient.clientType.replace('_', ' ')}
                                  </Badge>
                                </div>
                                {selectedClient.company && (
                                  <div>
                                    <label className="text-sm font-medium">Company</label>
                                    <p>{selectedClient.company}</p>
                                  </div>
                                )}
                                <div>
                                  <label className="text-sm font-medium">Loyalty Status</label>
                                  <Badge className={loyaltyColors[selectedClient.loyaltyStatus]}>
                                    <Star className="h-3 w-3 mr-1" />
                                    {selectedClient.loyaltyStatus}
                                  </Badge>
                                </div>
                              </div>

                              <div>
                                <label className="text-sm font-medium">Address</label>
                                <p className="text-sm">{selectedClient.address}</p>
                              </div>

                              <div>
                                <label className="text-sm font-medium">Preferred Languages</label>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {selectedClient.preferredLanguages.map((lang, index) => (
                                    <Badge key={index} variant="outline">{lang}</Badge>
                                  ))}
                                </div>
                              </div>

                              <div className="grid grid-cols-3 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Total Orders</label>
                                  <p className="text-lg font-semibold">{selectedClient.totalOrders}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Total Spent</label>
                                  <p className="text-lg font-semibold">${selectedClient.totalSpent.toLocaleString()}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Discount Rate</label>
                                  <p className="text-lg font-semibold">{selectedClient.discountRate}%</p>
                                </div>
                              </div>

                              {selectedClient.notes && (
                                <div>
                                  <label className="text-sm font-medium">Notes</label>
                                  <p className="text-sm bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                    {selectedClient.notes}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditClient(client)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-white dark:bg-gray-900">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Client</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{client.name}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteClient(client)}
                              disabled={isDeleting}
                              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                            >
                              {isDeleting ? 'Deleting...' : 'Delete'}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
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