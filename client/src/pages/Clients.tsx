import { useEffect, useState, useMemo, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Search, Plus, Edit, Trash2, Building, Mail, Phone, Star } from 'lucide-react'
import { getClients, createClient, updateClient, deleteClient, type Client } from '@/api/clients'
import { useToast } from '@/hooks/useToast'

// --- Interfaces for Type Safety ---
interface ClientsResponse {
  clients: Client[];
}

// --- Initial State for Forms ---
const initialNewClientState = {
  name: '',
  email: '',
  phone: '',
  company: '',
  address: '',
  clientType: '',
  notes: ''
};

export function Clients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [formClient, setFormClient] = useState<Partial<Client> | null>(initialNewClientState)
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null)
  
  const [formLoading, setFormLoading] = useState(false)
  const { toast } = useToast()

  // --- Data Fetching ---
  const fetchClients = useCallback(async () => {
    try {
      setLoading(true)
      const response = await getClients() as ClientsResponse
      setClients(response.clients)
    } catch (error: any) {
      toast({ title: "Lỗi", description: error.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }, [toast]);

  useEffect(() => {
    fetchClients()
  }, [fetchClients])

  // --- Memoized Filtering ---
  const filteredClients = useMemo(() => {
    return clients.filter(client => {
      const lowerSearchTerm = searchTerm.toLowerCase()
      const matchesSearch = 
        client.name.toLowerCase().includes(lowerSearchTerm) ||
        client.email.toLowerCase().includes(lowerSearchTerm) ||
        (client.company && client.company.toLowerCase().includes(lowerSearchTerm));
      const matchesType = typeFilter === 'all' || client.clientType === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [clients, searchTerm, typeFilter]);

  // --- Form Handlers ---
  const handleFormChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormClient(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSelectChange = useCallback((fieldName: keyof Client) => (value: string) => {
    setFormClient(prev => ({ ...prev, [fieldName]: value }));
  }, []);

  const openCreateForm = () => {
    setFormClient(initialNewClientState);
    setIsFormOpen(true);
  };

  const openEditForm = (client: Client) => {
    setFormClient(client);
    setIsFormOpen(true);
  };

  // --- Action Handlers (with Optimistic Updates) ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClient) return;

    setFormLoading(true);
    const isEditing = !!formClient._id;

    try {
      if (isEditing) {
        const { client: updatedClient } = await updateClient(formClient._id!, formClient) as { client: Client };
        // Cập nhật lạc quan
        setClients(prev => prev.map(c => c._id === updatedClient._id ? updatedClient : c));
        toast({ title: "Thành công", description: "Cập nhật khách hàng thành công." });
      } else {
        const { client: newClient } = await createClient(formClient) as { client: Client };
        // Cập nhật lạc quan
        setClients(prev => [newClient, ...prev]);
        toast({ title: "Thành công", description: "Tạo khách hàng mới thành công." });
      }
      setIsFormOpen(false);
    } catch (error: any) {
      toast({ title: "Lỗi", description: error.message, variant: "destructive" });
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteClient = async () => {
    if (!clientToDelete) return;

    setIsDeleting(true);
    try {
      await deleteClient(clientToDelete._id);
      // Cập nhật lạc quan
      setClients(prev => prev.filter(c => c._id !== clientToDelete._id));
      toast({ title: "Thành công", description: "Xóa khách hàng thành công." });
      setClientToDelete(null);
    } catch (error: any) {
      toast({ title: "Lỗi", description: error.message, variant: "destructive" });
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return <div>Đang tải...</div>;
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Quản lý Khách hàng</h1>
        <Button onClick={openCreateForm}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm Khách hàng
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Tìm kiếm khách hàng..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả loại</SelectItem>
                <SelectItem value="individual">Cá nhân</SelectItem>
                <SelectItem value="corporate">Doanh nghiệp</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Clients Table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách Khách hàng ({filteredClients.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Liên hệ</TableHead>
                <TableHead>Tổng chi</TableHead>
                <TableHead>Hạng</TableHead>
                <TableHead>Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow key={client._id}>
                  <TableCell>
                    <div className="font-medium">{client.name}</div>
                    {client.company && <div className="text-sm text-gray-500 flex items-center gap-1"><Building className="h-3 w-3" />{client.company}</div>}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm"><Mail className="h-3 w-3" />{client.email}</div>
                      <div className="flex items-center gap-1 text-sm"><Phone className="h-3 w-3" />{client.phone}</div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{client.totalSpent.toLocaleString('vi-VN')} ₫</TableCell>
                  <TableCell><Badge><Star className="h-3 w-3 mr-1" />{client.loyaltyStatus}</Badge></TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => openEditForm(client)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setClientToDelete(client)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add/Edit Client Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{formClient?._id ? 'Chỉnh sửa Khách hàng' : 'Thêm Khách hàng mới'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label htmlFor="name">Tên *</Label><Input id="name" name="name" value={formClient?.name || ''} onChange={handleFormChange} required /></div>
              <div><Label htmlFor="email">Email *</Label><Input id="email" name="email" type="email" value={formClient?.email || ''} onChange={handleFormChange} required /></div>
              <div><Label htmlFor="phone">Điện thoại *</Label><Input id="phone" name="phone" value={formClient?.phone || ''} onChange={handleFormChange} required /></div>
              <div><Label htmlFor="company">Công ty</Label><Input id="company" name="company" value={formClient?.company || ''} onChange={handleFormChange} /></div>
            </div>
            <div><Label htmlFor="address">Địa chỉ *</Label><Textarea id="address" name="address" value={formClient?.address || ''} onChange={handleFormChange} required /></div>
            <div><Label>Loại khách hàng *</Label><Select name="clientType" value={formClient?.clientType || ''} onValueChange={handleSelectChange('clientType')}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="individual">Cá nhân</SelectItem><SelectItem value="corporate">Doanh nghiệp</SelectItem></SelectContent></Select></div>
            <div><Label htmlFor="notes">Ghi chú</Label><Textarea id="notes" name="notes" value={formClient?.notes || ''} onChange={handleFormChange} /></div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Hủy</Button>
              <Button type="submit" disabled={formLoading}>{formLoading ? 'Đang lưu...' : 'Lưu'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!clientToDelete} onOpenChange={() => setClientToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>Bạn có chắc chắn muốn xóa khách hàng "{clientToDelete?.name}" không? Hành động này không thể hoàn tác.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteClient} disabled={isDeleting}>{isDeleting ? 'Đang xóa...' : 'Xóa'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
