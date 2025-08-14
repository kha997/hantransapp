import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Clock,
  DollarSign,
  Star,
  FileText,
  CheckCircle,
  AlertCircle,
  User,
  Settings,
  Plus,
  UserPlus
} from 'lucide-react'
import { getContractorTasks, createContractor, getContractorById, updateContractor } from '@/api/contractors'
import { useToast } from '@/hooks/useToast'
import { useAuth } from '@/contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

export function ContractorPortal() {
  const [tasks, setTasks] = useState<any[]>([])
  const [contractorProfile, setContractorProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [profileSetupOpen, setProfileSetupOpen] = useState(false)
  const [contractorNotFound, setContractorNotFound] = useState(false)
  const { toast } = useToast()
  const { user } = useAuth()
  const navigate = useNavigate()

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    languagePairs: [{ source: '', target: '' }],
    specializations: [],
    certifications: [],
    ratePerWord: 0,
    ratePerPage: 0,
    notes: ''
  })

  useEffect(() => {
    if (!user?._id) {
      setLoading(false)
      return
    }

    const fetchContractorData = async () => {
      try {
        console.log('[CONTRACTOR_PORTAL] Attempting to fetch contractor tasks for user ID:', user._id)
        const tasksResponse = await getContractorTasks(user._id) as any
        setTasks(tasksResponse.tasks || [])
        setContractorNotFound(false)
        console.log('[CONTRACTOR_PORTAL] Contractor tasks fetched successfully:', tasksResponse.tasks?.length || 0)

        // Try to get contractor profile
        try {
          const profileResponse = await getContractorById(user._id) as any
          setContractorProfile(profileResponse.contractor)
          console.log('[CONTRACTOR_PORTAL] Contractor profile found')
        } catch (profileError) {
          console.log('[CONTRACTOR_PORTAL] Contractor profile not found, will show setup form')
          setContractorNotFound(true)
        }
      } catch (error: any) {
        console.error('[CONTRACTOR_PORTAL] Error fetching contractor tasks:', error)
        if (error.message.includes('Contractor not found') || error.message.includes('404')) {
          console.log('[CONTRACTOR_PORTAL] Contractor profile not found for user:', user.email)
          setContractorNotFound(true)
        } else {
          toast({
            title: "Error",
            description: error.message || "Failed to load contractor data",
            variant: "destructive",
          })
        }
      } finally {
        setLoading(false)
      }
    }
    fetchContractorData()
  }, [user?._id, toast])

  const handleCreateProfile = async () => {
    try {
      console.log('[CONTRACTOR_PORTAL] Creating contractor profile:', profileForm)
      
      // Validate required fields
      if (!profileForm.name || !profileForm.email || !profileForm.phone || 
          !profileForm.ratePerWord || !profileForm.ratePerPage ||
          profileForm.languagePairs.length === 0 ||
          !profileForm.languagePairs[0].source || !profileForm.languagePairs[0].target) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields including at least one language pair",
          variant: "destructive",
        })
        return
      }

      const response = await createContractor(profileForm) as any
      setContractorProfile(response.contractor)
      setContractorNotFound(false)
      setProfileSetupOpen(false)
      
      toast({
        title: "Success",
        description: "Contractor profile created successfully!",
      })

      // Refresh tasks after profile creation
      const tasksResponse = await getContractorTasks(user._id) as any
      setTasks(tasksResponse.tasks || [])
    } catch (error: any) {
      console.error('[CONTRACTOR_PORTAL] Error creating contractor profile:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to create contractor profile",
        variant: "destructive",
      })
    }
  }

  const addLanguagePair = () => {
    setProfileForm(prev => ({
      ...prev,
      languagePairs: [...prev.languagePairs, { source: '', target: '' }]
    }))
  }

  const updateLanguagePair = (index: number, field: 'source' | 'target', value: string) => {
    setProfileForm(prev => ({
      ...prev,
      languagePairs: prev.languagePairs.map((pair, i) => 
        i === index ? { ...pair, [field]: value } : pair
      )
    }))
  }

  const activeTasks = tasks.filter(task => task.status === 'in_progress')
  const completedTasks = tasks.filter(task => task.status === 'completed')
  const totalEarnings = tasks.reduce((sum, task) => sum + (task.earnings || 0), 0)

  if (loading) {
    return <div className="space-y-6">Loading...</div>
  }

  // Show profile setup if contractor not found
  if (contractorNotFound && !contractorProfile) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">
          Welcome, {user?.email?.split('@')[0]}!
        </h1>
        <Card className="max-w-4xl mx-auto">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <UserPlus className="h-6 w-6 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Complete Your Contractor Profile</CardTitle>
            <CardDescription className="text-base">
              Set up your contractor profile to start receiving translation assignments
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter your email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter your phone number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ratePerWord">Rate per Word (USD) *</Label>
                <Input
                  id="ratePerWord"
                  type="number"
                  step="0.01"
                  value={profileForm.ratePerWord}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, ratePerWord: parseFloat(e.target.value) || 0 }))}
                  placeholder="0.10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ratePerPage">Rate per Page (USD) *</Label>
                <Input
                  id="ratePerPage"
                  type="number"
                  step="0.01"
                  value={profileForm.ratePerPage}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, ratePerPage: parseFloat(e.target.value) || 0 }))}
                  placeholder="25.00"
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label>Language Pairs *</Label>
              {profileForm.languagePairs.map((pair, index) => (
                <div key={index} className="grid grid-cols-2 gap-2">
                  <Select
                    value={pair.source}
                    onValueChange={(value) => updateLanguagePair(index, 'source', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Source Language" />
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
                  <Select
                    value={pair.target}
                    onValueChange={(value) => updateLanguagePair(index, 'target', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Target Language" />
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
              ))}
              <Button type="button" variant="outline" onClick={addLanguagePair}>
                <Plus className="h-4 w-4 mr-2" />
                Add Language Pair
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                value={profileForm.notes}
                onChange={(e) => setProfileForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any additional information about your expertise, certifications, etc."
                rows={3}
              />
            </div>

            <div className="flex justify-center">
              <Button onClick={handleCreateProfile} size="lg">
                <UserPlus className="h-4 w-4 mr-2" />
                Create Contractor Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show contractor dashboard
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">
          Welcome back, {contractorProfile?.name || user?.email?.split('@')[0]}!
        </h1>
        <Button variant="outline" onClick={() => setProfileSetupOpen(true)}>
          <Settings className="h-4 w-4 mr-2" />
          Edit Profile
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              Currently in progress
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalEarnings}</div>
            <p className="text-xs text-muted-foreground">
              From {completedTasks.length} completed jobs
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contractorProfile?.qualityRating?.toFixed(1) || '0.0'}</div>
            <p className="text-xs text-muted-foreground">
              Out of 5.0 stars
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On-time Delivery</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contractorProfile?.deadlineCompliance || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Delivery rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tasks Section */}
      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Active Tasks ({activeTasks.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedTasks.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="active" className="space-y-4">
          {activeTasks.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Active Tasks</h3>
                <p className="text-muted-foreground text-center">
                  You don't have any active translation tasks at the moment.
                  New assignments will appear here when available.
                </p>
              </CardContent>
            </Card>
          ) : (
            activeTasks.map((task) => (
              <Card key={task._id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{task.title}</CardTitle>
                      <CardDescription>
                        Due: {new Date(task.deadline).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">{task.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{task.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">
                      Estimated: ${task.earnings}
                    </span>
                    <Button size="sm">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
        <TabsContent value="completed" className="space-y-4">
          {completedTasks.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Completed Tasks</h3>
                <p className="text-muted-foreground text-center">
                  Your completed translation tasks will appear here.
                </p>
              </CardContent>
            </Card>
          ) : (
            completedTasks.map((task) => (
              <Card key={task._id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{task.title}</CardTitle>
                      <CardDescription>
                        Completed: {new Date(task.completedAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge variant="default">{task.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">
                      Earned: ${task.earnings}
                    </span>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}