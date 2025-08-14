import { useEffect, useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import {
  Search,
  Plus,
  Eye,
  Edit,
  Mail,
  Phone,
  Star,
  DollarSign,
  Clock,
  Award,
  Trash2,
  X
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { getContractors, createContractor, updateContractor, deleteContractor, type Contractor } from '@/api/contractors'
import { useToast } from '@/hooks/useToast'

const availabilityColors: { [key: string]: string } = {
  available: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
  busy: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
  unavailable: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
}

const initialFormData = {
  name: '',
  email: '',
  phone: '',
  languagePairs: [{ source: '', target: '' }],
  specializations: [] as string[],
  certifications: [] as string[],
  ratePerWord: 0,
  ratePerPage: 0,
  availability: 'available',
  notes: ''
}

export function Contractors() {
  const [contractors, setContractors] = useState<Contractor[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [selectedContractor, setSelectedContractor] = useState<Contractor | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingContractor, setEditingContractor] = useState<Contractor | null>(null)
  const [formData, setFormData] = useState(initialFormData)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    fetchContractors()
  }, [])

  const fetchContractors = async () => {
    try {
      setLoading(true)
      console.log('Fetching contractors...')
      const response = await getContractors() as any
      console.log('Contractors fetched successfully:', response.contractors.length)
      setContractors(response.contractors)
    } catch (error: any) {
      console.error('Error fetching contractors:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}

    if (!formData.name.trim()) {
      errors.name = 'Name is required'
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required'
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email'
    }

    if (!formData.phone.trim()) {
      errors.phone = 'Phone is required'
    }

    if (formData.languagePairs.length === 0 || !formData.languagePairs[0].source || !formData.languagePairs[0].target) {
      errors.languagePairs = 'At least one language pair is required'
    }

    if (formData.ratePerWord <= 0) {
      errors.ratePerWord = 'Rate per word must be greater than 0'
    }

    if (formData.ratePerPage <= 0) {
      errors.ratePerPage = 'Rate per page must be greater than 0'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      console.log('Form validation failed:', formErrors)
      return
    }

    setSubmitting(true)

    try {
      if (editingContractor) {
        console.log('Updating contractor:', editingContractor._id, formData)
        await updateContractor(editingContractor._id, formData)
        console.log('Contractor updated successfully')
        toast({
          title: "Success",
          description: "Contractor updated successfully",
        })
        setIsEditDialogOpen(false)
      } else {
        console.log('Creating new contractor:', formData)
        await createContractor(formData)
        console.log('Contractor created successfully')
        toast({
          title: "Success",
          description: "Contractor created successfully",
        })
        setIsCreateDialogOpen(false)
      }

      setFormData(initialFormData)
      setEditingContractor(null)
      fetchContractors()
    } catch (error: any) {
      console.error('Error submitting contractor form:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (contractor: Contractor) => {
    console.log('Editing contractor:', contractor._id)
    setEditingContractor(contractor)
    setFormData({
      name: contractor.name,
      email: contractor.email,
      phone: contractor.phone,
      languagePairs: contractor.languagePairs.length > 0 ? contractor.languagePairs : [{ source: '', target: '' }],
      specializations: contractor.specializations,
      certifications: contractor.certifications,
      ratePerWord: contractor.ratePerWord,
      ratePerPage: contractor.ratePerPage,
      availability: contractor.availability,
      notes: contractor.notes || ''
    })
    setFormErrors({})
    setIsEditDialogOpen(true)
  }

  const handleDelete = async (contractorId: string) => {
    try {
      console.log('Deleting contractor:', contractorId)
      await deleteContractor(contractorId)
      console.log('Contractor deleted successfully')
      toast({
        title: "Success",
        description: "Contractor deleted successfully",
      })
      fetchContractors()
    } catch (error: any) {
      console.error('Error deleting contractor:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const handleContractorNameClick = (contractorId: string) => {
    console.log('Contractor name clicked, navigating to rates page for contractor:', contractorId)
    navigate(`/contractors/${contractorId}/rates`)
  }

  const addLanguagePair = () => {
    setFormData({
      ...formData,
      languagePairs: [...formData.languagePairs, { source: '', target: '' }]
    })
  }

  const removeLanguagePair = (index: number) => {
    setFormData({
      ...formData,
      languagePairs: formData.languagePairs.filter((_, i) => i !== index)
    })
  }

  const updateLanguagePair = (index: number, field: 'source' | 'target', value: string) => {
    const updatedPairs = [...formData.languagePairs]
    updatedPairs[index][field] = value
    setFormData({
      ...formData,
      languagePairs: updatedPairs
    })
  }

  const addSpecialization = (spec: string) => {
    if (spec && !formData.specializations.includes(spec)) {
      setFormData({
        ...formData,
        specializations: [...formData.specializations, spec]
      })
    }
  }

  const removeSpecialization = (spec: string) => {
    setFormData({
      ...formData,
      specializations: formData.specializations.filter(s => s !== spec)
    })
  }

  const addCertification = (cert: string) => {
    if (cert && !formData.certifications.includes(cert)) {
      setFormData({
        ...formData,
        certifications: [...formData.certifications, cert]
      })
    }
  }

  const removeCertification = (cert: string) => {
    setFormData({
      ...formData,
      certifications: formData.certifications.filter(c => c !== cert)
    })
  }

  // Memoize the contractor language pairs and document types to avoid recalculation
  const contractorsWithProcessedData = useMemo(() => {
    console.log('[CONTRACTORS_PAGE] Processing contractor data...')
    return contractors.map(contractor => {
      const languagePairs = contractor.rates && contractor.rates.length > 0
        ? [...new Set(contractor.rates.map(rate => `${rate.sourceLanguage}-${rate.targetLanguage}`))]
        : contractor.languages || [];
      
      const documentTypes = contractor.rates && contractor.rates.length > 0
        ? [...new Set(contractor.rates.map(rate => rate.documentType))]
        : contractor.specializations || [];

      console.log('[CONTRACTORS_PAGE] Processed contractor:', contractor._id, 'Languages:', languagePairs, 'Document types:', documentTypes)

      return {
        ...contractor,
        processedLanguagePairs: languagePairs,
        processedDocumentTypes: documentTypes
      };
    });
  }, [contractors]);

  const getContractorLanguagePairs = (contractor) => {
    return contractor.processedLanguagePairs || [];
  };

  const getContractorDocumentTypes = (contractor) => {
    return contractor.processedDocumentTypes || [];
  };

  const filteredContractors = useMemo(() => {
    return contractorsWithProcessedData.filter(contractor => {
      const matchesSearch = contractor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contractor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contractor.specializations.some(spec =>
          spec.toLowerCase().includes(searchTerm.toLowerCase())
        )
      const matchesAvailability = availabilityFilter === 'all' || contractor.availability === availabilityFilter
      return matchesSearch && matchesAvailability
    });
  }, [contractorsWithProcessedData, searchTerm, availabilityFilter]);

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={formErrors.name ? 'border-red-500' : ''}
          />
          {formErrors.name && <p className="text-sm text-red-500 mt-1">{formErrors.name}</p>}
        </div>
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={formErrors.email ? 'border-red-500' : ''}
          />
          {formErrors.email && <p className="text-sm text-red-500 mt-1">{formErrors.email}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="phone">Phone *</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className={formErrors.phone ? 'border-red-500' : ''}
          />
          {formErrors.phone && <p className="text-sm text-red-500 mt-1">{formErrors.phone}</p>}
        </div>
        <div>
          <Label htmlFor="availability">Availability</Label>
          <Select value={formData.availability} onValueChange={(value) => setFormData({ ...formData, availability: value as any })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="busy">Busy</SelectItem>
              <SelectItem value="unavailable">Unavailable</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label>Language Pairs *</Label>
        {formData.languagePairs.map((pair, index) => (
          <div key={index} className="flex gap-2 items-center mt-2">
            <Input
              placeholder="Source language"
              value={pair.source}
              onChange={(e) => updateLanguagePair(index, 'source', e.target.value)}
            />
            <span>→</span>
            <Input
              placeholder="Target language"
              value={pair.target}
              onChange={(e) => updateLanguagePair(index, 'target', e.target.value)}
            />
            {formData.languagePairs.length > 1 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => removeLanguagePair(index)}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={addLanguagePair} className="mt-2">
          <Plus className="h-4 w-4 mr-2" />
          Add Language Pair
        </Button>
        {formErrors.languagePairs && <p className="text-sm text-red-500 mt-1">{formErrors.languagePairs}</p>}
      </div>

      <div>
        <Label>Specializations</Label>
        <div className="flex flex-wrap gap-2 mt-2">
          {formData.specializations.map((spec, index) => (
            <Badge key={index} variant="outline" className="flex items-center gap-1">
              {spec}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0"
                onClick={() => removeSpecialization(spec)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2 mt-2">
          <Input
            placeholder="Add specialization"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addSpecialization(e.currentTarget.value)
                e.currentTarget.value = ''
              }
            }}
          />
        </div>
      </div>

      <div>
        <Label>Certifications</Label>
        <div className="flex flex-wrap gap-2 mt-2">
          {formData.certifications.map((cert, index) => (
            <Badge key={index} variant="outline" className="flex items-center gap-1">
              {cert}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0"
                onClick={() => removeCertification(cert)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2 mt-2">
          <Input
            placeholder="Add certification"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addCertification(e.currentTarget.value)
                e.currentTarget.value = ''
              }
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="ratePerWord">Rate per Word *</Label>
          <Input
            id="ratePerWord"
            type="number"
            step="0.01"
            min="0"
            value={formData.ratePerWord}
            onChange={(e) => setFormData({ ...formData, ratePerWord: parseFloat(e.target.value) || 0 })}
            className={formErrors.ratePerWord ? 'border-red-500' : ''}
          />
          {formErrors.ratePerWord && <p className="text-sm text-red-500 mt-1">{formErrors.ratePerWord}</p>}
        </div>
        <div>
          <Label htmlFor="ratePerPage">Rate per Page *</Label>
          <Input
            id="ratePerPage"
            type="number"
            step="0.01"
            min="0"
            value={formData.ratePerPage}
            onChange={(e) => setFormData({ ...formData, ratePerPage: parseFloat(e.target.value) || 0 })}
            className={formErrors.ratePerPage ? 'border-red-500' : ''}
          />
          {formErrors.ratePerPage && <p className="text-sm text-red-500 mt-1">{formErrors.ratePerPage}</p>}
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes about the contractor..."
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setIsCreateDialogOpen(false)
            setIsEditDialogOpen(false)
            setFormData(initialFormData)
            setEditingContractor(null)
            setFormErrors({})
          }}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : editingContractor ? 'Update Contractor' : 'Create Contractor'}
        </Button>
      </div>
    </form>
  )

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
          Contractors Management
        </h1>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
              onClick={() => {
                console.log('Opening create contractor dialog')
                setFormData(initialFormData)
                setFormErrors({})
                setEditingContractor(null)
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Contractor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Contractor</DialogTitle>
              <DialogDescription>
                Create a new contractor profile with their details and capabilities.
              </DialogDescription>
            </DialogHeader>
            {renderForm()}
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Contractor</DialogTitle>
            <DialogDescription>
              Update contractor profile information.
            </DialogDescription>
          </DialogHeader>
          {renderForm()}
        </DialogContent>
      </Dialog>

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
                  placeholder="Search contractors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Availability</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="busy">Busy</SelectItem>
                <SelectItem value="unavailable">Unavailable</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Contractors Table */}
      <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Contractors ({filteredContractors.length})</CardTitle>
          <CardDescription>
            Manage your translation contractors and their assignments. Click on contractor names to manage their rates.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contractor</TableHead>
                <TableHead>Languages</TableHead>
                <TableHead>Document Types</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Availability</TableHead>
                <TableHead>Jobs</TableHead>
                <TableHead>Earnings</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContractors.map((contractor) => (
                <TableRow key={contractor._id}>
                  <TableCell>
                    <div>
                      <div
                        className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
                        onClick={() => handleContractorNameClick(contractor._id)}
                      >
                        {contractor.name}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {contractor.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {getContractorLanguagePairs(contractor).slice(0, 2).map((lang, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {lang}
                        </Badge>
                      ))}
                      {getContractorLanguagePairs(contractor).length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{getContractorLanguagePairs(contractor).length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {contractor.specializations.slice(0, 2).map((spec, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                      {contractor.specializations.length > 2 && (
                        <span className="text-xs text-gray-500">
                          +{contractor.specializations.length - 2}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="font-medium">{contractor.qualityRating}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {contractor.deadlineCompliance}% on-time
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={availabilityColors[contractor.availability]}>
                      {contractor.availability}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{contractor.totalJobsCompleted || 0}</TableCell>
                  <TableCell className="font-medium">{`$${(contractor.totalEarnings || 0).toLocaleString()}`}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedContractor(contractor)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl bg-white dark:bg-gray-900">
                          <DialogHeader>
                            <DialogTitle>Contractor Details</DialogTitle>
                            <DialogDescription>
                              {selectedContractor?.name}
                            </DialogDescription>
                          </DialogHeader>
                          {selectedContractor && (
                            <div className="space-y-6">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Name</label>
                                  <p>{selectedContractor.name}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Email</label>
                                  <p>{selectedContractor.email}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Phone</label>
                                  <p>{selectedContractor.phone}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Availability</label>
                                  <Badge className={availabilityColors[selectedContractor.availability]}>
                                    {selectedContractor.availability}
                                  </Badge>
                                </div>
                              </div>

                              <div>
                                <label className="text-sm font-medium">Language Pairs</label>
                                <div className="flex flex-wrap gap-2 mt-1">
                                  {selectedContractor.languagePairs.map((pair, index) => (
                                    <Badge key={index} variant="outline">
                                      {pair.source} → {pair.target}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <label className="text-sm font-medium">Specializations</label>
                                <div className="flex flex-wrap gap-2 mt-1">
                                  {selectedContractor.specializations.map((spec, index) => (
                                    <Badge key={index} variant="outline">{spec}</Badge>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <label className="text-sm font-medium">Certifications</label>
                                <div className="flex flex-wrap gap-2 mt-1">
                                  {selectedContractor.certifications.map((cert, index) => (
                                    <Badge key={index} className="bg-green-100 text-green-800">
                                      <Award className="h-3 w-3 mr-1" />
                                      {cert}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Rate per Word</label>
                                  <p className="text-lg font-semibold">{`$${selectedContractor.ratePerWord}`}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Rate per Page</label>
                                  <p className="text-lg font-semibold">{`$${selectedContractor.ratePerPage}`}</p>
                                </div>
                              </div>

                              <div className="space-y-4">
                                <div>
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium">Quality Rating</span>
                                    <span className="text-sm">{selectedContractor.qualityRating}/5.0</span>
                                  </div>
                                  <Progress value={selectedContractor.qualityRating * 20} className="h-2" />
                                </div>

                                <div>
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium">Deadline Compliance</span>
                                    <span className="text-sm">{selectedContractor.deadlineCompliance}%</span>
                                  </div>
                                  <Progress value={selectedContractor.deadlineCompliance} className="h-2" />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Total Jobs</label>
                                  <p className="text-lg font-semibold">{selectedContractor.totalJobsCompleted}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Total Earnings</label>
                                  <p className="text-lg font-semibold">{`$${selectedContractor.totalEarnings.toLocaleString()}`}</p>
                                </div>
                              </div>

                              {selectedContractor.notes && (
                                <div>
                                  <label className="text-sm font-medium">Notes</label>
                                  <p className="text-sm bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                    {selectedContractor.notes}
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
                        onClick={() => handleEdit(contractor)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedContractor(contractor)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure you want to delete this contractor?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction>
                              Delete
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