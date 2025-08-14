import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import {
  ArrowLeft,
  Plus,
  Calendar,
  DollarSign,
  Languages,
  FileText,
  User,
  Edit,
  Trash2
} from 'lucide-react'
import { getContractorById } from '@/api/contractors'
import { getContractorRates, createContractorRate, updateContractorRate, deleteContractorRate } from '@/api/rates'
import { useToast } from '@/hooks/useToast'

export function ContractorRates() {
  const { contractorId } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()

  console.log('[CONTRACTOR_RATES] Component initialized with contractorId:', contractorId)

  const [contractor, setContractor] = useState(null)
  const [rates, setRates] = useState([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingRate, setEditingRate] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    sourceLanguage: '',
    targetLanguage: '',
    documentType: '',
    specialization: 'general',
    pricePerPage: 0,
    pricePerWord: 0,
    effectiveFrom: new Date().toISOString().split('T')[0],
    notes: ''
  })

  useEffect(() => {
    console.log('[CONTRACTOR_RATES] useEffect triggered with contractorId:', contractorId)
    if (contractorId) {
      fetchContractorData()
      fetchRates()
    } else {
      console.log('[CONTRACTOR_RATES] No contractorId provided')
    }
  }, [contractorId])

  const fetchContractorData = async () => {
    try {
      console.log('[CONTRACTOR_RATES] Fetching contractor data for ID:', contractorId)
      const response = await getContractorById(contractorId) as any
      console.log('[CONTRACTOR_RATES] Contractor data response:', response)
      setContractor(response.contractor)
      console.log('[CONTRACTOR_RATES] Contractor data fetched:', response.contractor.name)
    } catch (error: any) {
      console.error('[CONTRACTOR_RATES] Error fetching contractor:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to load contractor data",
        variant: "destructive",
      })
    }
  }

  const fetchRates = async () => {
    try {
      console.log('[CONTRACTOR_RATES] Fetching rates for contractor ID:', contractorId)
      console.log('[CONTRACTOR_RATES] Current rates state before fetch:', rates.length, 'rates')
      const response = await getContractorRates(contractorId) as any
      console.log('[CONTRACTOR_RATES] Rates fetch response:', response)
      console.log('[CONTRACTOR_RATES] Response.rates:', response.rates)
      console.log('[CONTRACTOR_RATES] Response.rates length:', response.rates?.length || 0)
      console.log('[CONTRACTOR_RATES] Response.rates details:', response.rates?.map(r => ({ id: r._id, version: r.version, isActive: r.isActive, sourceLanguage: r.sourceLanguage, targetLanguage: r.targetLanguage })))
      
      setRates(response.rates || [])
      console.log('[CONTRACTOR_RATES] Rates state updated with:', response.rates?.length || 0, 'rates')
      console.log('[CONTRACTOR_RATES] New rates state after setRates:', response.rates || [])
    } catch (error: any) {
      console.error('[CONTRACTOR_RATES] Error fetching rates:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to load rates",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('[CONTRACTOR_RATES] Form submission started with data:', formData)
    setSubmitting(true)

    try {
      if (editingRate) {
        console.log('[CONTRACTOR_RATES] Updating rate:', editingRate._id, formData)
        await updateContractorRate(contractorId, editingRate._id, formData)
        toast({
          title: "Success",
          description: "Rate updated successfully",
        })
        setIsEditDialogOpen(false)
      } else {
        console.log('[CONTRACTOR_RATES] Creating new rate:', formData)
        const response = await createContractorRate(contractorId, formData)
        console.log('[CONTRACTOR_RATES] Create rate response:', response)
        toast({
          title: "Success",
          description: "Rate created successfully",
        })
        setIsCreateDialogOpen(false)
      }

      setFormData({
        sourceLanguage: '',
        targetLanguage: '',
        documentType: '',
        specialization: 'general',
        pricePerPage: 0,
        pricePerWord: 0,
        effectiveFrom: new Date().toISOString().split('T')[0],
        notes: ''
      })
      setEditingRate(null)

      console.log('[CONTRACTOR_RATES] About to fetch rates after create/update...')
      fetchRates()
    } catch (error: any) {
      console.error('[CONTRACTOR_RATES] Error submitting rate:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to save rate",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (rate: any) => {
    console.log('[CONTRACTOR_RATES] Editing rate:', rate._id)
    setEditingRate(rate)
    setFormData({
      sourceLanguage: rate.sourceLanguage,
      targetLanguage: rate.targetLanguage,
      documentType: rate.documentType,
      specialization: rate.specialization || 'general',
      pricePerPage: rate.pricePerPage,
      pricePerWord: rate.pricePerWord,
      effectiveFrom: rate.effectiveFrom ? new Date(rate.effectiveFrom).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      notes: rate.notes || ''
    })
    setIsEditDialogOpen(true)
  }

  const handleDelete = async (rateId: string) => {
    try {
      console.log('[CONTRACTOR_RATES] Deleting rate:', rateId)
      await deleteContractorRate(contractorId, rateId)
      toast({
        title: "Success",
        description: "Rate deleted successfully",
      })
      fetchRates()
    } catch (error: any) {
      console.error('[CONTRACTOR_RATES] Error deleting rate:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to delete rate",
        variant: "destructive",
      })
    }
  }

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="sourceLanguage">Source Language *</Label>
          <Select value={formData.sourceLanguage} onValueChange={(value) => setFormData({ ...formData, sourceLanguage: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select source language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="vi">Vietnamese</SelectItem>
              <SelectItem value="zh">Chinese</SelectItem>
              <SelectItem value="ja">Japanese</SelectItem>
              <SelectItem value="ko">Korean</SelectItem>
              <SelectItem value="fr">French</SelectItem>
              <SelectItem value="de">German</SelectItem>
              <SelectItem value="es">Spanish</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="targetLanguage">Target Language *</Label>
          <Select value={formData.targetLanguage} onValueChange={(value) => setFormData({ ...formData, targetLanguage: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select target language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="vi">Vietnamese</SelectItem>
              <SelectItem value="zh">Chinese</SelectItem>
              <SelectItem value="ja">Japanese</SelectItem>
              <SelectItem value="ko">Korean</SelectItem>
              <SelectItem value="fr">French</SelectItem>
              <SelectItem value="de">German</SelectItem>
              <SelectItem value="es">Spanish</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="documentType">Document Type *</Label>
          <Select value={formData.documentType} onValueChange={(value) => setFormData({ ...formData, documentType: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select document type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="legal">Legal</SelectItem>
              <SelectItem value="medical">Medical</SelectItem>
              <SelectItem value="technical">Technical</SelectItem>
              <SelectItem value="academic">Academic</SelectItem>
              <SelectItem value="business">Business</SelectItem>
              <SelectItem value="general">General</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="specialization">Specialization</Label>
          <Input
            id="specialization"
            value={formData.specialization}
            onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
            placeholder="e.g., general, medical, legal"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="pricePerPage">Price per Page (USD) *</Label>
          <Input
            id="pricePerPage"
            type="number"
            step="0.01"
            min="0"
            value={formData.pricePerPage}
            onChange={(e) => setFormData({ ...formData, pricePerPage: parseFloat(e.target.value) || 0 })}
          />
        </div>
        <div>
          <Label htmlFor="pricePerWord">Price per Word (USD) *</Label>
          <Input
            id="pricePerWord"
            type="number"
            step="0.01"
            min="0"
            value={formData.pricePerWord}
            onChange={(e) => setFormData({ ...formData, pricePerWord: parseFloat(e.target.value) || 0 })}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="effectiveFrom">Effective From *</Label>
        <Input
          id="effectiveFrom"
          type="date"
          value={formData.effectiveFrom}
          onChange={(e) => setFormData({ ...formData, effectiveFrom: e.target.value })}
        />
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes about this rate..."
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            console.log('[CONTRACTOR_RATES] Form cancelled')
            setIsCreateDialogOpen(false)
            setIsEditDialogOpen(false)
            setEditingRate(null)
            setFormData({
              sourceLanguage: '',
              targetLanguage: '',
              documentType: '',
              specialization: 'general',
              pricePerPage: 0,
              pricePerWord: 0,
              effectiveFrom: new Date().toISOString().split('T')[0],
              notes: ''
            })
          }}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : editingRate ? 'Update Rate' : 'Create Rate'}
        </Button>
      </div>
    </form>
  )

  if (loading) {
    console.log('[CONTRACTOR_RATES] Rendering loading state')
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (!contractor) {
    console.log('[CONTRACTOR_RATES] No contractor found, rendering not found state')
    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Contractor Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">The contractor you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/contractors')} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Contractors
          </Button>
        </div>
      </div>
    )
  }

  console.log('[CONTRACTOR_RATES] Rendering contractor rates page with contractor:', contractor.name, 'and', rates.length, 'rates')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => {
            console.log('[CONTRACTOR_RATES] Navigating back to contractors')
            navigate('/contractors')
          }}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Contractors
          </Button>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              {contractor.name} - Rate Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400">{contractor.email}</p>
          </div>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={(open) => {
          console.log('[CONTRACTOR_RATES] Create dialog state changed:', open)
          setIsCreateDialogOpen(open)
        }}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700" onClick={() => {
              console.log('[CONTRACTOR_RATES] Add New Rate button clicked')
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Add New Rate
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Rate</DialogTitle>
              <DialogDescription>
                Create a new rate for {contractor.name}. This will create a new version and expire any existing rates for the same language pair and document type.
              </DialogDescription>
            </DialogHeader>
            {renderForm()}
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
        console.log('[CONTRACTOR_RATES] Edit dialog state changed:', open)
        setIsEditDialogOpen(open)
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Rate</DialogTitle>
            <DialogDescription>
              Update the rate information. This will create a new version and expire the current rate.
            </DialogDescription>
          </DialogHeader>
          {renderForm()}
        </DialogContent>
      </Dialog>

      {/* Contractor Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Contractor Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-500">Name</Label>
              <p className="font-medium">{contractor.name}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-500">Email</Label>
              <p>{contractor.email}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-500">Phone</Label>
              <p>{contractor.phone}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-500">Availability</Label>
              <Badge className={
                contractor.availability === 'available' ? 'bg-green-100 text-green-800' :
                contractor.availability === 'busy' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }>
                {contractor.availability}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Rates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Current Rates ({rates.length})
          </CardTitle>
          <CardDescription>
            Active rates for this contractor. Each rate combination has a version number that increments when updated.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rates.length === 0 ? (
            <div className="text-center py-8">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Rates Configured</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                This contractor doesn't have any rates configured yet.
              </p>
              <Button onClick={() => {
                console.log('[CONTRACTOR_RATES] Add First Rate button clicked')
                setIsCreateDialogOpen(true)
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Rate
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Language Pair</TableHead>
                  <TableHead>Document Type</TableHead>
                  <TableHead>Specialization</TableHead>
                  <TableHead>Price/Page</TableHead>
                  <TableHead>Price/Word</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Effective From</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rates.map((rate) => (
                  <TableRow key={rate._id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Languages className="h-4 w-4 text-gray-400" />
                        <span>{rate.sourceLanguage} → {rate.targetLanguage}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span className="capitalize">{rate.documentType}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{rate.specialization}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">${rate.pricePerPage}</TableCell>
                    <TableCell className="font-medium">${rate.pricePerWord}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">v{rate.version}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span>{new Date(rate.effectiveFrom).toLocaleDateString()}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            console.log('[CONTRACTOR_RATES] Edit rate button clicked for rate:', rate._id)
                            handleEdit(rate)
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => {
                            console.log('[CONTRACTOR_RATES] Delete rate button clicked for rate:', rate._id)
                            handleDelete(rate._id)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}