import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Upload,
  FileText,
  Languages,
  Download,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { translateDocument, getSupportedLanguages } from '@/api/translation';
import { useToast } from '@/hooks/useToast';
import { useEffect } from 'react';

export function DocumentTranslation() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sourceLanguage, setSourceLanguage] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('');
  const [supportedLanguages, setSupportedLanguages] = useState<{ [key: string]: string }>({});
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationResult, setTranslationResult] = useState<any>(null);
  const [translatedFileBlob, setTranslatedFileBlob] = useState<Blob | null>(null);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();
  
  // Add ref for file input
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await getSupportedLanguages();
        setSupportedLanguages(response.languages);
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      }
    };

    fetchLanguages();
  }, [toast]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['.pdf', '.jpg', '.jpeg', '.png', '.tiff', '.tif', '.bmp'];
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();

      if (!allowedTypes.includes(fileExtension)) {
        toast({
          title: "Invalid File Type",
          description: `Please select a supported file type: ${allowedTypes.join(', ')}`,
          variant: "destructive",
        });
        return;
      }

      // Increase file size limit to 200MB
      if (file.size > 200 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 200MB",
          variant: "destructive",
        });
        return;
      }

      console.log(`DocumentTranslation: Selected file: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
      setSelectedFile(file);
      setTranslationResult(null);
      setTranslatedFileBlob(null);
    }
  };

  const handleTranslate = async () => {
    if (!selectedFile || !sourceLanguage || !targetLanguage) {
      toast({
        title: "Missing Information",
        description: "Please select a file and both source and target languages",
        variant: "destructive",
      });
      return;
    }

    if (sourceLanguage === targetLanguage) {
      toast({
        title: "Invalid Language Selection",
        description: "Source and target languages must be different",
        variant: "destructive",
      });
      return;
    }

    const fileSizeMB = (selectedFile.size / 1024 / 1024).toFixed(2);
    console.log(`DocumentTranslation: Starting translation of ${selectedFile.name} (${fileSizeMB} MB)`);

    setIsTranslating(true);
    setProgress(0);
    setTranslationResult(null);
    setTranslatedFileBlob(null);

    // Simulate progress updates with longer intervals for large files
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 5; // Slower progress for large files
      });
    }, 1000); // Update every second

    try {
      console.log(`DocumentTranslation: Calling translateDocument API for ${fileSizeMB} MB file`);
      
      const result = await translateDocument({
        file: selectedFile,
        sourceLanguage,
        targetLanguage
      });

      console.log(`DocumentTranslation: Translation completed successfully for ${fileSizeMB} MB file`);
      setProgress(100);
      setTranslationResult(result);

      // Store the translated file blob for download
      if (result.translatedFileBlob) {
        setTranslatedFileBlob(result.translatedFileBlob);
        console.log(`DocumentTranslation: Translated file blob stored (${(result.translatedFileBlob.size / 1024 / 1024).toFixed(2)} MB)`);
      }

      toast({
        title: "Translation Complete",
        description: `Successfully translated ${result.translatedTextCount} text segments`,
      });
    } catch (error: any) {
      console.error(`DocumentTranslation: Translation failed for ${fileSizeMB} MB file:`, error);
      toast({
        title: "Translation Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsTranslating(false);
      clearInterval(progressInterval);
    }
  };

  const handleDownload = () => {
    if (!translationResult || !translatedFileBlob) {
      toast({
        title: "Download Error",
        description: "No translated file available for download",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log(`DocumentTranslation: Starting download of ${translationResult.fileName}`);
      
      // Create download link
      const url = window.URL.createObjectURL(translatedFileBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = translationResult.fileName || 'translated_document.txt';

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      console.log(`DocumentTranslation: Download completed for ${translationResult.fileName}`);
      toast({
        title: "Download Started",
        description: `Downloading ${translationResult.fileName}`,
      });
    } catch (error) {
      console.error('DocumentTranslation: Download failed:', error);
      toast({
        title: "Download Failed",
        description: "Failed to download the translated file",
        variant: "destructive",
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleReset = () => {
    console.log('DocumentTranslation: Reset button clicked');
    
    // Clear React state
    setSelectedFile(null);
    setSourceLanguage('');
    setTargetLanguage('');
    setTranslationResult(null);
    setTranslatedFileBlob(null);
    setProgress(0);
    setIsTranslating(false);
    
    // Clear the file input element
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      console.log('DocumentTranslation: File input cleared');
    }
    
    console.log('DocumentTranslation: Reset completed');
  };

  const resetForm = () => {
    console.log('DocumentTranslation: Starting form reset');
    console.log('DocumentTranslation: Current state before reset:', {
      selectedFile,
      sourceLanguage,
      targetLanguage,
      translationResult
    });
    
    setSelectedFile(null);
    console.log('DocumentTranslation: selectedFile reset to null');
    
    setSourceLanguage('');
    console.log('DocumentTranslation: sourceLanguage reset to empty');
    
    setTargetLanguage('');
    console.log('DocumentTranslation: targetLanguage reset to empty');
    
    setTranslationResult(null);
    console.log('DocumentTranslation: translationResult reset to null');
    
    setIsTranslating(false);
    console.log('DocumentTranslation: isTranslating reset to false');
    
    console.log('DocumentTranslation: Form reset completed');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          AI Document Translation
        </h1>
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
          <Languages className="mr-2 h-4 w-4" />
          Powered by Azure AI
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Upload Section */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Document
            </CardTitle>
            <CardDescription>
              Select a document to translate. Supported formats: PDF, JPG, PNG, TIFF, BMP (up to 200MB)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="file-upload">Choose File</Label>
              <Input
                ref={fileInputRef}
                id="file-upload"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.tiff,.tif,.bmp"
                onChange={handleFileSelect}
                disabled={isTranslating}
              />
            </div>

            {selectedFile && (
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="font-medium">{selectedFile.name}</p>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="source-language">Source Language</Label>
                <Select value={sourceLanguage} onValueChange={setSourceLanguage} disabled={isTranslating}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select source language" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(supportedLanguages).map(([code, name]) => (
                      <SelectItem key={code} value={code}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="target-language">Target Language</Label>
                <Select value={targetLanguage} onValueChange={setTargetLanguage} disabled={isTranslating}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target language" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(supportedLanguages).map(([code, name]) => (
                      <SelectItem key={code} value={code}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleTranslate}
                disabled={!selectedFile || !sourceLanguage || !targetLanguage || isTranslating}
                className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Translating...
                  </>
                ) : (
                  <>
                    <Languages className="mr-2 h-4 w-4" />
                    Translate Document
                  </>
                )}
              </Button>

              <Button
                onClick={handleReset}
                variant="outline"
              >
                Reset
              </Button>
            </div>

            {isTranslating && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Translation Progress</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-gray-500 text-center">
                  Large files may take several minutes to process...
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Translation Results
            </CardTitle>
            <CardDescription>
              View and download your translated document
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!translationResult && !isTranslating && (
              <div className="text-center py-12 text-gray-500">
                <Languages className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Upload a document and select languages to begin translation</p>
              </div>
            )}

            {isTranslating && (
              <div className="text-center py-12">
                <Loader2 className="h-12 w-12 mx-auto mb-4 animate-spin text-blue-500" />
                <p className="text-gray-600">Processing your document...</p>
                <p className="text-sm text-gray-500 mt-2">
                  Large files may take up to 15 minutes to process
                </p>
              </div>
            )}

            {translationResult && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-800 dark:text-green-200">
                    Translation Completed Successfully
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Source Language</Label>
                    <p className="font-medium">
                      {supportedLanguages[translationResult.sourceLanguage] || translationResult.sourceLanguage}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Target Language</Label>
                    <p className="font-medium">
                      {supportedLanguages[translationResult.targetLanguage] || translationResult.targetLanguage}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Translated Segments</Label>
                    <p className="font-medium">{translationResult.translatedTextCount}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">File Size</Label>
                    <p className="font-medium">{formatFileSize(translationResult.fileSize)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {translationResult.originalLayoutPreserved ? (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Layout Preserved
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Layout Modified
                    </Badge>
                  )}
                </div>

                <Button
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={handleDownload}
                  disabled={!translatedFileBlob}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Translated Document
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  File: {translationResult.fileName}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Information Section */}
      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800 dark:text-blue-200">
            <AlertCircle className="h-5 w-5" />
            Important Information
          </CardTitle>
        </CardHeader>
        <CardContent className="text-blue-700 dark:text-blue-300">
          <ul className="space-y-2 text-sm">
            <li>• Maximum file size: 200MB</li>
            <li>• Supported formats: PDF, JPG, PNG, TIFF, BMP</li>
            <li>• Translation powered by Azure AI services</li>
            <li>• Layout preservation depends on document complexity</li>
            <li>• Processing time varies based on document size and content</li>
            <li>• Large files may take up to 15 minutes to process</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}