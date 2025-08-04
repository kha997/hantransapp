import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import {
  Upload,
  FileText,
  Calculator,
  CreditCard,
  Clock,
  CheckCircle,
  ArrowLeft,
  X
} from 'lucide-react'
import { calculateQuote, submitQuote, getSupportedLanguages, getDocumentTypes, formatCurrency } from '@/api/quotes'
import { useToast } from '@/hooks/useToast'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

export function PublicQuoteForm() {
  const [step, setStep] = useState(1)
  const [languages, setLanguages] = useState<string[]>([])
  const [documentTypes, setDocumentTypes] = useState<string[]>([])
  const [quote, setQuote] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [formData, setFormData] = useState<any>({})
  const { register, handleSubmit, watch, setValue, getValues, reset, formState: { errors } } = useForm()
  const { toast } = useToast()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  const watchedValues = watch()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [languagesResponse, typesResponse] = await Promise.all([
          getSupportedLanguages() as any,
          getDocumentTypes() as any
        ])
        setLanguages(languagesResponse.languages)
        setDocumentTypes(typesResponse.documentTypes)
      } catch (error: any) {
        console.error("Error fetching data:", error.message)
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        })
      }
    }

    fetchData()
  }, [toast])

  // Pre-fill user data if authenticated (but allow editing)
  useEffect(() => {
    if (isAuthenticated && user && !formData.clientEmail) {
      console.log('PublicQuoteForm: User is authenticated, pre-filling email:', user.email)
      setValue('clientEmail', user.email)
      setFormData(prev => ({ ...prev, clientEmail: user.email }))
    }
  }, [isAuthenticated, user, setValue, formData.clientEmail])

  // Restore form data when going back to step 1
  useEffect(() => {
    if (step === 1 && Object.keys(formData).length > 0) {
      console.log('PublicQuoteForm: Restoring form data:', formData)
      Object.keys(formData).forEach(key => {
        setValue(key, formData[key])
      })
    }
  }, [step, formData, setValue])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    setUploadedFiles(files)
    setValue('files', event.target.files)
  }

  const removeFile = (index: number) => {
    const newFiles = uploadedFiles.filter((_, i) => i !== index)
    setUploadedFiles(newFiles)
    
    // Create a new FileList-like object
    const dt = new DataTransfer()
    newFiles.forEach(file => dt.items.add(file))
    setValue('files', dt.files)
  }

  const onSubmit = async (data: any) => {
    if (step === 1) {
      setLoading(true)
      try {
        console.log('PublicQuoteForm: Starting quote calculation with data:', data);

        // Save current form data
        const currentValues = getValues();
        setFormData(currentValues)
        console.log('PublicQuoteForm: Saving form data:', currentValues);

        const formDataToSend = new FormData()

        // Add all form fields to FormData
        const fieldsToAdd = [
          'clientName', 'clientEmail', 'clientPhone', 'sourceLanguage',
          'targetLanguage', 'documentType', 'urgencyLevel', 'needsNotarization',
          'specialInstructions'
        ];

        fieldsToAdd.forEach(field => {
          const value = currentValues[field];
          if (value !== undefined && value !== null) {
            console.log(`PublicQuoteForm: Adding ${field}:`, value);
            formDataToSend.append(field, value);
          } else {
            console.log(`PublicQuoteForm: Warning - ${field} is undefined or null`);
          }
        });

        // Handle files separately
        if (uploadedFiles.length > 0) {
          console.log('PublicQuoteForm: Processing files:', uploadedFiles);
          uploadedFiles.forEach((file: File) => {
            console.log('PublicQuoteForm: Adding file to FormData:', file.name, file.size);
            formDataToSend.append('files', file)
          })
        }

        console.log('PublicQuoteForm: FormData prepared, calling calculateQuote');
        const response = await calculateQuote(formDataToSend) as any
        console.log('PublicQuoteForm: Quote calculation completed:', response);

        setQuote(response.quote)
        setStep(2)
      } catch (error: any) {
        console.error("PublicQuoteForm: Quote calculation error:", error.message)
        console.error("PublicQuoteForm: Full error:", error);
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    } else if (step === 2) {
      setLoading(true)
      try {
        console.log('PublicQuoteForm: Submitting quote with payment method:', data.paymentMethod);
        console.log('PublicQuoteForm: Quote being submitted:', quote);

        const response = await submitQuote(quote, data.paymentMethod) as any
        console.log('PublicQuoteForm: Quote submission completed:', response);

        setStep(3)
        toast({
          title: "Success",
          description: "Order created successfully!",
        })
      } catch (error: any) {
        console.error("PublicQuoteForm: Quote submission error:", error.message)
        console.error("PublicQuoteForm: Full error:", error);
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
  }

  const handleBackToEdit = () => {
    console.log('PublicQuoteForm: Going back to edit, preserving form data')
    setStep(1)
  }

  const handleTrackOrder = () => {
    if (isAuthenticated) {
      console.log('PublicQuoteForm: User is authenticated, navigating to client portal')
      navigate('/client-portal')
    } else {
      console.log('PublicQuoteForm: User not authenticated, navigating to login')
      navigate('/login')
    }
  }

  const resetForm = () => {
    setStep(1)
    setQuote(null)
    setFormData({})
    setUploadedFiles([])
    reset()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
          <div className="h-6 w-px bg-gray-300"></div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Get Translation Quote
          </h1>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
              step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              1
            </div>
            <div className={`h-1 w-16 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
              step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              2
            </div>
            <div className={`h-1 w-16 ${step >= 3 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
              step >= 3 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              3
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Hidden inputs for Select components to register with react-hook-form */}
          <input type="hidden" {...register('sourceLanguage', { required: 'Source language is required' })} />
          <input type="hidden" {...register('targetLanguage', { required: 'Target language is required' })} />
          <input type="hidden" {...register('documentType', { required: 'Document type is required' })} />
          <input type="hidden" {...register('urgencyLevel', { required: 'Urgency level is required' })} />
          <input type="hidden" {...register('needsNotarization')} />
          <input type="hidden" {...register('paymentMethod')} />

          {step === 1 && (
            <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Translation Request Details
                </CardTitle>
                <CardDescription>
                  Please provide details about your translation project
                  {isAuthenticated && (
                    <span className="block text-green-600 mt-1">
                      ✓ Logged in as {user?.email} (you can use a different email if needed)
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Client Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="clientName">Full Name *</Label>
                    <Input
                      id="clientName"
                      {...register('clientName', { required: 'Name is required' })}
                      className="mt-1"
                    />
                    {errors.clientName && (
                      <p className="text-sm text-red-600 mt-1">{errors.clientName.message as string}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="clientEmail">Email Address *</Label>
                    <Input
                      id="clientEmail"
                      type="email"
                      {...register('clientEmail', { required: 'Email is required' })}
                      className="mt-1"
                    />
                    {errors.clientEmail && (
                      <p className="text-sm text-red-600 mt-1">{errors.clientEmail.message as string}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="clientPhone">Phone Number</Label>
                    <Input
                      id="clientPhone"
                      {...register('clientPhone')}
                      className="mt-1"
                    />
                  </div>
                </div>

                {/* Translation Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="sourceLanguage">Source Language *</Label>
                    <Select 
                      value={formData.sourceLanguage || ''}
                      onValueChange={(value) => {
                        console.log('PublicQuoteForm: Source language selected:', value);
                        setValue('sourceLanguage', value);
                        setFormData(prev => ({ ...prev, sourceLanguage: value }));
                      }}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select source language" />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((language) => (
                          <SelectItem key={language} value={language}>
                            {language}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.sourceLanguage && (
                      <p className="text-sm text-red-600 mt-1">{errors.sourceLanguage.message as string}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="targetLanguage">Target Language *</Label>
                    <Select 
                      value={formData.targetLanguage || ''}
                      onValueChange={(value) => {
                        console.log('PublicQuoteForm: Target language selected:', value);
                        setValue('targetLanguage', value);
                        setFormData(prev => ({ ...prev, targetLanguage: value }));
                      }}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select target language" />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((language) => (
                          <SelectItem key={language} value={language}>
                            {language}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.targetLanguage && (
                      <p className="text-sm text-red-600 mt-1">{errors.targetLanguage.message as string}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="documentType">Document Type *</Label>
                    <Select 
                      value={formData.documentType || ''}
                      onValueChange={(value) => {
                        console.log('PublicQuoteForm: Document type selected:', value);
                        setValue('documentType', value);
                        setFormData(prev => ({ ...prev, documentType: value }));
                      }}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select document type" />
                      </SelectTrigger>
                      <SelectContent>
                        {documentTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.documentType && (
                      <p className="text-sm text-red-600 mt-1">{errors.documentType.message as string}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="urgencyLevel">Urgency Level *</Label>
                    <Select 
                      value={formData.urgencyLevel || ''}
                      onValueChange={(value) => {
                        console.log('PublicQuoteForm: Urgency level selected:', value);
                        setValue('urgencyLevel', value);
                        setFormData(prev => ({ ...prev, urgencyLevel: value }));
                      }}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select urgency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard (5-7 days)</SelectItem>
                        <SelectItem value="urgent">Urgent (2-3 days) +30%</SelectItem>
                        <SelectItem value="express">Express (24 hours) +50%</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.urgencyLevel && (
                      <p className="text-sm text-red-600 mt-1">{errors.urgencyLevel.message as string}</p>
                    )}
                  </div>
                </div>

                {/* File Upload */}
                <div>
                  <Label htmlFor="files">Upload Documents *</Label>
                  
                  {/* Show uploaded files */}
                  {uploadedFiles.length > 0 && (
                    <div className="mt-2 mb-4">
                      <p className="text-sm text-gray-600 mb-2">Uploaded files:</p>
                      <div className="space-y-2">
                        {uploadedFiles.map((file, index) => (
                          <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                            <div className="flex items-center space-x-2">
                              <FileText className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{file.name}</span>
                              <span className="text-xs text-gray-500">({Math.round(file.size / 1024)} KB)</span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFile(index)}
                              className="h-6 w-6 p-0"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-gray-400 transition-colors">
                    <div className="space-y-1 text-center">
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="files"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                        >
                          <span>{uploadedFiles.length > 0 ? 'Change files' : 'Upload files'}</span>
                          <input
                            id="files"
                            type="file"
                            multiple
                            accept=".pdf,.doc,.docx,.txt"
                            onChange={handleFileUpload}
                            className="sr-only"
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        PDF, DOC, DOCX, TXT up to 10MB each
                      </p>
                    </div>
                  </div>
                  {uploadedFiles.length === 0 && (
                    <p className="text-sm text-red-600 mt-1">Please upload at least one file</p>
                  )}
                </div>

                {/* Additional Options */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="needsNotarization"
                      checked={formData.needsNotarization || false}
                      onCheckedChange={(checked) => {
                        console.log('PublicQuoteForm: Notarization checkbox changed:', checked);
                        setValue('needsNotarization', checked);
                        setFormData(prev => ({ ...prev, needsNotarization: checked }));
                      }}
                    />
                    <Label htmlFor="needsNotarization">
                      Notarization required (+600.000₫ per page)
                    </Label>
                  </div>

                  <div>
                    <Label htmlFor="specialInstructions">Special Instructions</Label>
                    <Textarea
                      id="specialInstructions"
                      {...register('specialInstructions')}
                      placeholder="Any specific requirements or notes..."
                      className="mt-1"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading || uploadedFiles.length === 0}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                >
                  {loading ? (
                    <>
                      <Calculator className="mr-2 h-4 w-4 animate-spin" />
                      Calculating Quote...
                    </>
                  ) : (
                    <>
                      <Calculator className="mr-2 h-4 w-4" />
                      Calculate Quote
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {step === 2 && quote && (
            <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Your Translation Quote
                </CardTitle>
                <CardDescription>
                  Review your quote and proceed with payment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Quote Details */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Word Count</p>
                      <p className="text-lg font-semibold">{quote.wordCount} words</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Page Count</p>
                      <p className="text-lg font-semibold">{quote.pageCount} pages</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Estimated Delivery</p>
                      <p className="text-lg font-semibold">
                        {new Date(quote.estimatedDelivery).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Quote Valid Until</p>
                      <p className="text-lg font-semibold">
                        {new Date(quote.validUntil).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Base Price:</span>
                        <span>{formatCurrency(quote.basePrice, quote.currency)}</span>
                      </div>
                      {quote.urgencyFee > 0 && (
                        <div className="flex justify-between">
                          <span>Urgency Fee:</span>
                          <span>{formatCurrency(quote.urgencyFee, quote.currency)}</span>
                        </div>
                      )}
                      {quote.notarizationFee > 0 && (
                        <div className="flex justify-between">
                          <span>Notarization Fee:</span>
                          <span>{formatCurrency(quote.notarizationFee, quote.currency)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-xl font-bold border-t pt-2">
                        <span>Total:</span>
                        <span>{formatCurrency(quote.totalPrice, quote.currency)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <Label htmlFor="paymentMethod">Payment Method *</Label>
                  <Select onValueChange={(value) => setValue('paymentMethod', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit_card">Credit Card</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBackToEdit}
                    className="flex-1"
                  >
                    Back to Edit
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  >
                    {loading ? (
                      <>
                        <CreditCard className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Proceed to Payment
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  Order Confirmed!
                </CardTitle>
                <CardDescription>
                  Your translation order has been successfully submitted
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 text-center">
                <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg">
                  <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Thank you for your order!</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    We have received your translation request and will begin processing it shortly.
                    You will receive email updates on the progress of your order.
                  </p>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded border">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Order Total</p>
                    <p className="text-2xl font-bold text-green-600">
                      {quote ? formatCurrency(quote.totalPrice, quote.currency) : ''}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 justify-center">
                  <Button
                    onClick={handleTrackOrder}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                  >
                    {isAuthenticated ? 'View My Orders' : 'Track Your Order'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={resetForm}
                  >
                    Submit Another Request
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </form>
      </div>
    </div>
  )
}