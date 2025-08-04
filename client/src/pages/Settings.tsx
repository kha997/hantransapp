import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import {
  Settings as SettingsIcon,
  DollarSign,
  Globe,
  Mail,
  Save,
  Plus,
  Edit,
  Trash2,
  Database,
  User,
  FileText
} from 'lucide-react';
import { getPricingRules, createPricingRule, updatePricingRule, deletePricingRule, getPricingRuleById, getSystemSettings, updateSystemSettings } from '@/api/settings';
import { seedAdminUser, seedPricingRules, seedAllData } from '@/api/seed';
import { useToast } from '@/hooks/useToast';

export function Settings() {
  const [pricingRules, setPricingRules] = useState<any[]>([]);
  const [systemSettings, setSystemSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [seedingLoading, setSeedingLoading] = useState({
    admin: false,
    pricing: false,
    all: false
  });
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<any>(null);
  const [formData, setFormData] = useState({
    sourceLanguage: '',
    targetLanguage: '',
    documentType: '',
    pricePerWord: '',
    pricePerPage: '',
    minimumCharge: '',
    urgencyMultiplier: {
      standard: '1.0',
      urgent: '1.3',
      express: '1.5'
    }
  });
  const { toast } = useToast();

  const supportedLanguages = [
    'English', 'Vietnamese', 'Spanish', 'French', 'German',
    'Japanese', 'Korean', 'Chinese', 'Thai', 'Indonesian'
  ];

  const documentTypes = [
    'General', 'Legal', 'Medical', 'Technical', 'Business',
    'Academic', 'Marketing', 'Financial'
  ];

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        console.log('Settings: Starting to fetch settings...');

        const [pricingResponse, settingsResponse] = await Promise.all([
          getPricingRules(),
          getSystemSettings()
        ]);

        console.log('Settings: Raw pricing response:', pricingResponse);
        console.log('Settings: Raw settings response:', settingsResponse);

        // Extract pricing rules correctly with fallback
        const extractedPricingRules = pricingResponse?.data?.pricingRules || [];
        console.log('Settings: Extracted pricing rules:', extractedPricingRules);
        console.log('Settings: Extracted pricing rules length:', extractedPricingRules.length);
        console.log('Settings: Is extractedPricingRules an array?', Array.isArray(extractedPricingRules));

        // Ensure we always set an array
        setPricingRules(Array.isArray(extractedPricingRules) ? extractedPricingRules : []);
        setSystemSettings(settingsResponse?.data?.settings || {});

        console.log('Settings: State updated successfully');
      } catch (error: any) {
        console.error('Settings: Error fetching settings:', error);
        // Ensure we set empty array on error
        setPricingRules([]);
        setSystemSettings({});
        toast({
          title: "Error",
          description: error.message || "Failed to fetch settings.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [toast]);

  const resetFormData = () => {
    setFormData({
      sourceLanguage: '',
      targetLanguage: '',
      documentType: '',
      pricePerWord: '',
      pricePerPage: '',
      minimumCharge: '',
      urgencyMultiplier: {
        standard: '1.0',
        urgent: '1.3',
        express: '1.5'
      }
    });
  };

  const handleCreatePricingRule = async () => {
    try {
      // Basic validation
      if (!formData.sourceLanguage || !formData.targetLanguage || !formData.documentType ||
          !formData.pricePerWord || !formData.pricePerPage || !formData.minimumCharge) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields for the pricing rule.",
          variant: "destructive",
        });
        return;
      }

      const ruleData = {
        sourceLanguage: formData.sourceLanguage,
        targetLanguage: formData.targetLanguage,
        documentType: formData.documentType,
        pricePerWord: parseFloat(formData.pricePerWord),
        pricePerPage: parseFloat(formData.pricePerPage),
        minimumCharge: parseFloat(formData.minimumCharge),
        urgencyMultiplier: {
          standard: parseFloat(formData.urgencyMultiplier.standard),
          urgent: parseFloat(formData.urgencyMultiplier.urgent),
          express: parseFloat(formData.urgencyMultiplier.express)
        }
      };

      const result = await createPricingRule(ruleData);

      // Refresh pricing rules list
      const pricingResponse = await getPricingRules();
      setPricingRules(pricingResponse.data.pricingRules || []); // Ensure it's an array

      setIsCreateDialogOpen(false);
      resetFormData();

      toast({
        title: "Success",
        description: result.message || "Pricing rule created successfully",
      });
    } catch (error: any) {
      console.error("Error creating pricing rule:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create pricing rule.",
        variant: "destructive",
      });
    }
  };

  const handleEditPricingRule = async (ruleId: string) => {
    try {
      const ruleResponse = await getPricingRuleById(ruleId);
      const rule = ruleResponse.data.pricingRule;

      setEditingRule(rule);
      setFormData({
        sourceLanguage: rule.sourceLanguage,
        targetLanguage: rule.targetLanguage,
        documentType: rule.documentType,
        pricePerWord: rule.pricePerWord.toString(),
        pricePerPage: rule.pricePerPage.toString(),
        minimumCharge: rule.minimumCharge.toString(),
        urgencyMultiplier: {
          standard: rule.urgencyMultiplier.standard.toString(),
          urgent: rule.urgencyMultiplier.urgent.toString(),
          express: rule.urgencyMultiplier.express.toString()
        }
      });
      setIsEditDialogOpen(true);
    } catch (error: any) {
      console.error("Error fetching pricing rule:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch pricing rule for editing.",
        variant: "destructive",
      });
    }
  };

  const handleUpdatePricingRule = async () => {
    try {
      // Basic validation
      if (!formData.sourceLanguage || !formData.targetLanguage || !formData.documentType ||
          !formData.pricePerWord || !formData.pricePerPage || !formData.minimumCharge) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields for the pricing rule.",
          variant: "destructive",
        });
        return;
      }

      const ruleData = {
        sourceLanguage: formData.sourceLanguage,
        targetLanguage: formData.targetLanguage,
        documentType: formData.documentType,
        pricePerWord: parseFloat(formData.pricePerWord),
        pricePerPage: parseFloat(formData.pricePerPage),
        minimumCharge: parseFloat(formData.minimumCharge),
        urgencyMultiplier: {
          standard: parseFloat(formData.urgencyMultiplier.standard),
          urgent: parseFloat(formData.urgencyMultiplier.urgent),
          express: parseFloat(formData.urgencyMultiplier.express)
        }
      };

      const result = await updatePricingRule(editingRule._id, ruleData);

      // Refresh pricing rules list
      const pricingResponse = await getPricingRules();
      setPricingRules(pricingResponse.data.pricingRules || []); // Ensure it's an array

      setIsEditDialogOpen(false);
      setEditingRule(null);
      resetFormData();

      toast({
        title: "Success",
        description: result.message || "Pricing rule updated successfully",
      });
    } catch (error: any) {
      console.error("Error updating pricing rule:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update pricing rule.",
        variant: "destructive",
      });
    }
  };

  const handleDeletePricingRule = async (ruleId: string) => {
    try {
      const result = await deletePricingRule(ruleId);

      // Refresh pricing rules list
      const pricingResponse = await getPricingRules();
      setPricingRules(pricingResponse.data.pricingRules || []); // Ensure it's an array

      toast({
        title: "Success",
        description: result.message || "Pricing rule deleted successfully",
      });
    } catch (error: any) {
      console.error("Error deleting pricing rule:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete pricing rule.",
        variant: "destructive",
      });
    }
  };

  const handleSaveSystemSettings = async () => {
    try {
      // Add validation for systemSettings if necessary
      if (!systemSettings?.companyName || !systemSettings?.companyEmail) {
        toast({
          title: "Validation Error",
          description: "Company Name and Email are required.",
          variant: "destructive",
        });
        return;
      }
      await updateSystemSettings(systemSettings);
      toast({
        title: "Success",
        description: "System settings updated successfully",
      });
    } catch (error: any) {
      console.error("Error updating system settings:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update system settings.",
        variant: "destructive",
      });
    }
  };

  // Handlers for adding/removing languages and document types
  const handleAddLanguage = () => {
    // Implement logic to add a new language to systemSettings.supportedLanguages
    // You'll need an input field state for the new language
    // And then update systemSettings state and call handleSaveSystemSettings
    toast({
      title: "Feature Not Implemented",
      description: "Adding languages directly from UI is not yet supported. Please update via API if needed.",
      variant: "info",
    });
  };

  const handleRemoveLanguage = (langToRemove: string) => {
    // Implement logic to remove a language from systemSettings.supportedLanguages
    // And then update systemSettings state and call handleSaveSystemSettings
    toast({
      title: "Feature Not Implemented",
      description: "Removing languages directly from UI is not yet supported. Please update via API if needed.",
      variant: "info",
    });
  };

  const handleAddDocumentType = () => {
    // Implement logic to add a new document type
    toast({
      title: "Feature Not Implemented",
      description: "Adding document types directly from UI is not yet supported. Please update via API if needed.",
      variant: "info",
    });
  };

  const handleRemoveDocumentType = (typeToRemove: string) => {
    // Implement logic to remove a document type
    toast({
      title: "Feature Not Implemented",
      description: "Removing document types directly from UI is not yet supported. Please update via API if needed.",
      variant: "info",
    });
  };

  const handleSeedAdmin = async () => {
    setSeedingLoading(prev => ({ ...prev, admin: true }));
    try {
      const result = await seedAdminUser();
      toast({
        title: "Success",
        description: result.message,
      });
    } catch (error: any) {
      console.error("Error seeding admin user:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to seed admin user.",
        variant: "destructive",
      });
    } finally {
      setSeedingLoading(prev => ({ ...prev, admin: false }));
    }
  };

  const handleSeedPricing = async () => {
    setSeedingLoading(prev => ({ ...prev, pricing: true }));
    try {
      const result = await seedPricingRules();
      toast({
        title: "Success",
        description: result.message,
      });
      // Refresh pricing rules
      const pricingResponse = await getPricingRules();
      setPricingRules(pricingResponse.data.pricingRules || []); // Ensure it's an array
    } catch (error: any) {
      console.error("Error seeding pricing rules:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to seed pricing rules.",
        variant: "destructive",
      });
    } finally {
      setSeedingLoading(prev => ({ ...prev, pricing: false }));
    }
  };

  const handleSeedAll = async () => {
    setSeedingLoading(prev => ({ ...prev, all: true }));
    try {
      const result = await seedAllData();
      toast({
        title: "Success",
        description: result.message,
      });
      // Refresh pricing rules and system settings
      const [pricingResponse, settingsResponse] = await Promise.all([
        getPricingRules(),
        getSystemSettings()
      ]);
      setPricingRules(pricingResponse.data.pricingRules || []); // Ensure it's an array
      setSystemSettings(settingsResponse.data.settings);
    } catch (error: any) {
      console.error("Error seeding all data:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to seed all data.",
        variant: "destructive",
      });
    } finally {
      setSeedingLoading(prev => ({ ...prev, all: false }));
    }
  };

  const PricingRuleForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="sourceLanguage">Source Language</Label>
          <Select value={formData.sourceLanguage} onValueChange={(value) => setFormData({ ...formData, sourceLanguage: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select source language" />
            </SelectTrigger>
            <SelectContent>
              {supportedLanguages.map((lang) => (
                <SelectItem key={lang} value={lang}>{lang}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="targetLanguage">Target Language</Label>
          <Select value={formData.targetLanguage} onValueChange={(value) => setFormData({ ...formData, targetLanguage: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select target language" />
            </SelectTrigger>
            <SelectContent>
              {supportedLanguages.map((lang) => (
                <SelectItem key={lang} value={lang}>{lang}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="documentType">Document Type</Label>
        <Select value={formData.documentType} onValueChange={(value) => setFormData({ ...formData, documentType: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select document type" />
          </SelectTrigger>
          <SelectContent>
            {documentTypes.map((type) => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="pricePerWord">Price per Word ($)</Label>
          <Input
            id="pricePerWord"
            type="number"
            step="0.01"
            value={formData.pricePerWord}
            onChange={(e) => setFormData({ ...formData, pricePerWord: e.target.value })}
            placeholder="0.00"
          />
        </div>
        <div>
          <Label htmlFor="pricePerPage">Price per Page ($)</Label>
          <Input
            id="pricePerPage"
            type="number"
            step="0.01"
            value={formData.pricePerPage}
            onChange={(e) => setFormData({ ...formData, pricePerPage: e.target.value })}
            placeholder="0.00"
          />
        </div>
        <div>
          <Label htmlFor="minimumCharge">Minimum Charge ($)</Label>
          <Input
            id="minimumCharge"
            type="number"
            step="0.01"
            value={formData.minimumCharge}
            onChange={(e) => setFormData({ ...formData, minimumCharge: e.target.value })}
            placeholder="0.00"
          />
        </div>
      </div>

      <div>
        <Label>Urgency Multipliers</Label>
        <div className="grid grid-cols-3 gap-4 mt-2">
          <div>
            <Label htmlFor="standard">Standard</Label>
            <Input
              id="standard"
              type="number"
              step="0.1"
              value={formData.urgencyMultiplier.standard}
              onChange={(e) => setFormData({
                ...formData,
                urgencyMultiplier: {
                  ...formData.urgencyMultiplier,
                  standard: e.target.value
                }
              })}
            />
          </div>
          <div>
            <Label htmlFor="urgent">Urgent</Label>
            <Input
              id="urgent"
              type="number"
              step="0.1"
              value={formData.urgencyMultiplier.urgent}
              onChange={(e) => setFormData({
                ...formData,
                urgencyMultiplier: {
                  ...formData.urgencyMultiplier,
                  urgent: e.target.value
                }
              })}
            />
          </div>
          <div>
            <Label htmlFor="express">Express</Label>
            <Input
              id="express"
              type="number"
              step="0.1"
              value={formData.urgencyMultiplier.express}
              onChange={(e) => setFormData({
                ...formData,
                urgencyMultiplier: {
                  ...formData.urgencyMultiplier,
                  express: e.target.value
                }
              })}
            />
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          System Settings
        </h1>
        <Button
          onClick={handleSaveSystemSettings}
          className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
        >
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="languages">Languages</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="seeding">Database Seeding</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="h-5 w-5" />
                Company Information
              </CardTitle>
              <CardDescription>
                Basic company details and contact information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={systemSettings?.companyName || ''}
                    onChange={(e) => setSystemSettings({
                      ...systemSettings,
                      companyName: e.target.value
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="companyEmail">Company Email</Label>
                  <Input
                    id="companyEmail"
                    type="email"
                    value={systemSettings?.companyEmail || ''}
                    onChange={(e) => setSystemSettings({
                      ...systemSettings,
                      companyEmail: e.target.value
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="companyPhone">Company Phone</Label>
                  <Input
                    id="companyPhone"
                    value={systemSettings?.companyPhone || ''}
                    onChange={(e) => setSystemSettings({
                      ...systemSettings,
                      companyPhone: e.target.value
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="defaultPageWordCount">Default Words per Page</Label>
                  <Input
                    id="defaultPageWordCount"
                    type="number"
                    value={systemSettings?.defaultPageWordCount || ''}
                    onChange={(e) => setSystemSettings({
                      ...systemSettings,
                      defaultPageWordCount: parseInt(e.target.value) || 0 // Ensure it's a number, default to 0
                    })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="companyAddress">Company Address</Label>
                <Textarea
                  id="companyAddress"
                  value={systemSettings?.companyAddress || ''}
                  onChange={(e) => setSystemSettings({
                    ...systemSettings,
                    companyAddress: e.target.value
                  })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="space-y-4">
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Pricing Rules
              </CardTitle>
              <CardDescription>
                Manage pricing for different language pairs and document types
              </CardDescription>
              <div className="flex justify-end pt-4">
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={() => resetFormData()}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Pricing Rule
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create New Pricing Rule</DialogTitle>
                      <DialogDescription>
                        Add a new pricing rule for a specific language pair and document type.
                      </DialogDescription>
                    </DialogHeader>
                    <PricingRuleForm />
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreatePricingRule}>
                        Create Rule
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Language Pair</TableHead>
                    <TableHead>Document Type</TableHead>
                    <TableHead>Price/Word</TableHead>
                    <TableHead>Price/Page</TableHead>
                    <TableHead>Minimum</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.isArray(pricingRules) && pricingRules.length > 0 ? (
                    pricingRules.map((rule) => (
                      <TableRow key={rule._id}>
                        <TableCell>
                          {rule.sourceLanguage} → {rule.targetLanguage}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{rule.documentType}</Badge>
                        </TableCell>
                        <TableCell>${rule.pricePerWord}</TableCell>
                        <TableCell>${rule.pricePerPage}</TableCell>
                        <TableCell>${rule.minimumCharge || 0}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditPricingRule(rule._id)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-red-600">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action will delete the pricing rule for {rule.sourceLanguage} → {rule.targetLanguage} ({rule.documentType}). This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeletePricingRule(rule._id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center">
                        No pricing rules available
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit Pricing Rule</DialogTitle>
                <DialogDescription>
                  Update the pricing rule for {editingRule?.sourceLanguage} → {editingRule?.targetLanguage} ({editingRule?.documentType}).
                </DialogDescription>
              </DialogHeader>
              <PricingRuleForm />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdatePricingRule}>
                  Update Rule
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="languages" className="space-y-4">
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Supported Languages
              </CardTitle>
              <CardDescription>
                Manage the languages available for translation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {systemSettings?.supportedLanguages?.map((language: string, index: number) => (
                  <Badge key={index} variant="secondary" className="px-3 py-1">
                    {language}
                    <Button variant="ghost" size="sm" className="ml-2 h-4 w-4 p-0" onClick={() => handleRemoveLanguage(language)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <Input placeholder="Add new language..." className="flex-1" />
                <Button onClick={handleAddLanguage}>Add Language</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Document Types</CardTitle>
              <CardDescription>
                Manage available document types for translation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {systemSettings?.documentTypes?.map((type: string, index: number) => (
                  <Badge key={index} variant="outline" className="px-3 py-1">
                    {type}
                    <Button variant="ghost" size="sm" className="ml-2 h-4 w-4 p-0" onClick={() => handleRemoveDocumentType(type)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <Input placeholder="Add new document type..." className="flex-1" />
                <Button onClick={handleAddDocumentType}>Add Type</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Templates
              </CardTitle>
              <CardDescription>
                Customize automated email notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="orderConfirmation">Order Confirmation Template</Label>
                <Textarea
                  id="orderConfirmation"
                  value={systemSettings?.emailTemplates?.orderConfirmation || ''}
                  onChange={(e) => setSystemSettings({
                    ...systemSettings,
                    emailTemplates: {
                      ...systemSettings.emailTemplates,
                      orderConfirmation: e.target.value
                    }
                  })}
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="statusUpdate">Status Update Template</Label>
                <Textarea
                  id="statusUpdate"
                  value={systemSettings?.emailTemplates?.statusUpdate || ''}
                  onChange={(e) => setSystemSettings({
                    ...systemSettings,
                    emailTemplates: {
                      ...systemSettings.emailTemplates,
                      statusUpdate: e.target.value
                    }
                  })}
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="paymentReminder">Payment Reminder Template</Label>
                <Textarea
                  id="paymentReminder"
                  value={systemSettings?.emailTemplates?.paymentReminder || ''}
                  onChange={(e) => setSystemSettings({
                    ...systemSettings,
                    emailTemplates: {
                      ...systemSettings.emailTemplates,
                      paymentReminder: e.target.value
                    }
                  })}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seeding" className="space-y-4">
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Database Seeding
              </CardTitle>
              <CardDescription>
                Initialize the database with default data for development and testing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Seed Admin User
                    </CardTitle>
                    <CardDescription>
                      Create a default admin user if one doesn't exist.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={handleSeedAdmin}
                      disabled={seedingLoading.admin}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {seedingLoading.admin ? 'Seeding...' : 'Seed Admin'}
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Seed Pricing Rules
                    </CardTitle>
                    <CardDescription>
                      Add a set of default pricing rules.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={handleSeedPricing}
                      disabled={seedingLoading.pricing}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {seedingLoading.pricing ? 'Seeding...' : 'Seed Pricing Rules'}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Seed All Data
                  </CardTitle>
                  <CardDescription>
                    Seed admin user, pricing rules, and other essential data.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={handleSeedAll}
                    disabled={seedingLoading.all}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                  >
                    {seedingLoading.all ? 'Seeding All...' : 'Seed All Data'}
                  </Button>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}