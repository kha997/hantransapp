import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Search,
  Upload,
  Download,
  Eye,
  Trash2,
  FileText,
  Lock,
  Shield,
  Plus
} from 'lucide-react'
import { getDocuments, uploadDocument, downloadDocument, deleteDocument, type Document } from '@/api/documents'
import { getClients } from '@/api/clients'
import { getOrders } from '@/api/orders'
import { useToast } from '@/hooks/useToast'

const documentTypeColors = {
  source: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
  translated: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
  final: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
  reference: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300'
}

const Documents = () => {
  console.log('[DOCUMENTS_PAGE] Component rendering...');
  
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [clients, setClients] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const { toast } = useToast()

  // Upload form state
  const [uploadForm, setUploadForm] = useState({
    file: null as File | null,
    orderId: '',
    clientId: '',
    documentType: 'source',
    tags: '',
    isPasswordProtected: false,
    watermarked: false
  })

  const fetchDocuments = async () => {
    try {
      console.log('[DOCUMENTS_PAGE] fetchDocuments called');
      setLoading(true);
      
      const params = {
        page: currentPage,
        limit: 10,
        search: searchTerm,
        type: typeFilter === 'all' ? undefined : typeFilter
      };
      
      console.log('[DOCUMENTS_PAGE] Calling getDocuments with params:', params);
      const documentsResponse = await getDocuments(params);
      console.log('[DOCUMENTS_PAGE] getDocuments response:', documentsResponse);
      console.log('[DOCUMENTS_PAGE] documentsResponse type:', typeof documentsResponse);
      console.log('[DOCUMENTS_PAGE] documentsResponse is undefined?', documentsResponse === undefined);
      
      if (documentsResponse === undefined) {
        console.error('[DOCUMENTS_PAGE] documentsResponse is undefined!');
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch documents - response is undefined"
        });
        return;
      }
      
      if (documentsResponse && documentsResponse.success) {
        console.log('[DOCUMENTS_PAGE] Success response, documents:', documentsResponse.documents);
        setDocuments(documentsResponse.documents || []);
        setTotalPages(documentsResponse.totalPages || 1);
      } else {
        console.error('[DOCUMENTS_PAGE] Failed response:', documentsResponse);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch documents"
        });
      }
    } catch (error) {
      console.error('[DOCUMENTS_PAGE] Error in fetchDocuments:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch documents"
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [documentsResponse, clientsResponse, ordersResponse] = await Promise.all([
          getDocuments(),
          getClients(),
          getOrders()
        ])

        setDocuments(documentsResponse.documents)
        setClients(clientsResponse.clients)
        setOrders(ordersResponse.orders)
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

    fetchData()
  }, [toast])

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!uploadForm.file || !uploadForm.orderId || !uploadForm.clientId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', uploadForm.file)
      formData.append('orderId', uploadForm.orderId)
      formData.append('clientId', uploadForm.clientId)
      formData.append('documentType', uploadForm.documentType)
      formData.append('tags', uploadForm.tags)
      formData.append('isPasswordProtected', uploadForm.isPasswordProtected.toString())
      formData.append('watermarked', uploadForm.watermarked.toString())

      const response = await uploadDocument(formData)

      // Add the new document to the list
      setDocuments([response.data, ...documents])

      // Reset form
      setUploadForm({
        file: null,
        orderId: '',
        clientId: '',
        documentType: 'source',
        tags: '',
        isPasswordProtected: false,
        watermarked: false
      })

      setUploadDialogOpen(false)

      toast({
        title: "Success",
        description: response.message,
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDownload = async (documentId: string, fileName: string) => {
    try {
      const response = await downloadDocument(documentId)

      // Create blob URL and trigger download
      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast({
        title: "Success",
        description: `Downloaded ${fileName}`,
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) {
      return
    }

    try {
      await deleteDocument(documentId)
      setDocuments(documents.filter(doc => doc._id !== documentId))
      toast({
        title: "Success",
        description: "Document deleted successfully",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getOrderDisplayId = (orderId: any) => {
    // Handle both string IDs and populated order objects
    if (typeof orderId === 'string') {
      return orderId.slice(-6)
    } else if (orderId && orderId._id) {
      return orderId._id.slice(-6)
    }
    return 'N/A'
  }

  const getUploadedByDisplay = (uploadedBy: any) => {
    // Handle both string IDs and populated user objects
    if (typeof uploadedBy === 'string') {
      return uploadedBy
    } else if (uploadedBy && uploadedBy.email) {
      return uploadedBy.email
    } else if (uploadedBy && uploadedBy.name) {
      return uploadedBy.name
    }
    return 'Unknown'
  }

  const filteredDocuments = documents.filter(document => {
    // Add null/undefined checks for fileName and originalName
    const fileName = document.fileName || '';
    const originalName = document.originalName || '';
    
    const matchesSearch = fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         originalName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || document.documentType === typeFilter;
    return matchesSearch && matchesType;
  });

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
          Document Management
        </h1>
        <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
              <Upload className="mr-2 h-4 w-4" />
              Upload Document
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Upload New Document</DialogTitle>
              <DialogDescription>
                Upload a document for a specific order and client.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleFileUpload} className="space-y-4">
              <div>
                <Label htmlFor="file">File *</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                  onChange={(e) => setUploadForm({
                    ...uploadForm,
                    file: e.target.files?.[0] || null
                  })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="orderId">Order *</Label>
                <Select
                  value={uploadForm.orderId}
                  onValueChange={(value) => setUploadForm({
                    ...uploadForm,
                    orderId: value
                  })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an order" />
                  </SelectTrigger>
                  <SelectContent>
                    {orders.map((order) => (
                      <SelectItem key={order._id} value={order._id}>
                        #{order._id.slice(-6)} - {order.sourceLanguage} to {order.targetLanguage}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="clientId">Client *</Label>
                <Select
                  value={uploadForm.clientId}
                  onValueChange={(value) => setUploadForm({
                    ...uploadForm,
                    clientId: value
                  })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client._id} value={client._id}>
                        {client.name} ({client.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="documentType">Document Type</Label>
                <Select
                  value={uploadForm.documentType}
                  onValueChange={(value) => setUploadForm({
                    ...uploadForm,
                    documentType: value
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="source">Source</SelectItem>
                    <SelectItem value="translated">Translated</SelectItem>
                    <SelectItem value="final">Final</SelectItem>
                    <SelectItem value="reference">Reference</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={uploadForm.tags}
                  onChange={(e) => setUploadForm({
                    ...uploadForm,
                    tags: e.target.value
                  })}
                  placeholder="legal, contract, urgent"
                />
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isPasswordProtected"
                    checked={uploadForm.isPasswordProtected}
                    onCheckedChange={(checked) => setUploadForm({
                      ...uploadForm,
                      isPasswordProtected: checked as boolean
                    })}
                  />
                  <Label htmlFor="isPasswordProtected">Password Protected</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="watermarked"
                    checked={uploadForm.watermarked}
                    onCheckedChange={(checked) => setUploadForm({
                      ...uploadForm,
                      watermarked: checked as boolean
                    })}
                  />
                  <Label htmlFor="watermarked">Watermarked</Label>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setUploadDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Upload Document'}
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
                  placeholder="Search documents..."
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
                <SelectItem value="source">Source</SelectItem>
                <SelectItem value="translated">Translated</SelectItem>
                <SelectItem value="final">Final</SelectItem>
                <SelectItem value="reference">Reference</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Documents Table */}
      <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Documents ({filteredDocuments.length})</CardTitle>
          <CardDescription>
            Manage all project documents and files
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Uploaded By</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead>Security</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDocuments.map((document) => (
                <TableRow key={document._id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="font-medium">{document.originalName}</div>
                        <div className="text-sm text-gray-500">{document.fileName}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={documentTypeColors[document.documentType]}>
                      {document.documentType}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatFileSize(document.fileSize)}</TableCell>
                  <TableCell>#{getOrderDisplayId(document.orderId)}</TableCell>
                  <TableCell>{getUploadedByDisplay(document.uploadedBy)}</TableCell>
                  <TableCell>
                    {new Date(document.uploadedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {document.isPasswordProtected && (
                        <Lock className="h-4 w-4 text-yellow-500" title="Password Protected" />
                      )}
                      {document.watermarked && (
                        <Shield className="h-4 w-4 text-blue-500" title="Watermarked" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownload(document._id, document.originalName)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(document._id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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

export default Documents