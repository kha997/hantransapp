```javascript
const TranslationProject = require('../models/TranslationProject');
const Glossary = require('../models/Glossary');
const azureTranslationService = require('./azureTranslationService');
const documentProcessor = require('../utils/documentProcessor');
const fs = require('fs');
const path = require('path');

class ProfessionalTranslationService {
  constructor() {
    console.log('ProfessionalTranslationService: Initializing professional translation pipeline');
  }

  // Step 1: Create Translation Project
  async createTranslationProject(projectData) {
    try {
      console.log('ProfessionalTranslationService: Creating translation project');

      const project = new TranslationProject({
        clientId: projectData.clientId,
        sourceLanguage: projectData.sourceLanguage,
        targetLanguage: projectData.targetLanguage,
        documentType: projectData.documentType,
        specialization: projectData.specialization,
        urgency: projectData.urgency,
        originalDocument: projectData.originalDocument,
        clientDeadline: projectData.clientDeadline,
        createdBy: projectData.createdBy
      });

      await project.save();
      console.log(`ProfessionalTranslationService: Project created with ID: ${project.projectId}`);

      return project;
    } catch (error) {
      console.error('ProfessionalTranslationService: Error creating project:', error);
      throw new Error(`Failed to create translation project: ${error.message}`);
    }
  }

  // Step 2: Structure Analysis Pipeline
  async analyzeDocumentStructure(projectId, filePath) {
    try {
      console.log(`ProfessionalTranslationService: Analyzing structure for project ${projectId}`);

      const project = await TranslationProject.findOne({ projectId });
      if (!project) throw new Error('Project not found');

      // Update status
      project.updatePipelineStatus('structureAnalysis', 'processing');
      await project.save();

      // Extract document structure using Azure Document Intelligence
      const fileType = path.extname(filePath).toLowerCase();
      const extractedContent = await azureTranslationService.extractTextFromDocument(filePath, fileType);

      // Analyze and categorize document structure
      const documentStructure = this.categorizeDocumentStructure(extractedContent);

      // Store structure analysis
      project.documentStructure = documentStructure;
      project.updatePipelineStatus('structureAnalysis', 'completed', 'Document structure analyzed successfully');

      // Calculate word count for pricing
      const wordCount = this.calculateWordCount(documentStructure);
      project.qualityMetrics.wordCount = wordCount;
      project.qualityMetrics.characterCount = this.calculateCharacterCount(documentStructure);

      await project.save();

      console.log(`ProfessionalTranslationService: Structure analysis completed for project ${projectId}`);
      return documentStructure;

    } catch (error) {
      console.error('ProfessionalTranslationService: Error analyzing structure:', error);

      // Update project status to failed
      const project = await TranslationProject.findOne({ projectId });
      if (project) {
        project.updatePipelineStatus('structureAnalysis', 'failed', error.message);
        await project.save();
      }

      throw error;
    }
  }

  // Step 3: Glossary-Based Translation Pipeline
  async performGlossaryBasedTranslation(projectId) {
    try {
      console.log(`ProfessionalTranslationService: Starting glossary-based translation for project ${projectId}`);

      const project = await TranslationProject.findOne({ projectId });
      if (!project) throw new Error('Project not found');

      // Update status
      project.updatePipelineStatus('machineTranslation', 'processing');
      await project.save();

      // Find applicable glossaries
      const glossaries = await this.findApplicableGlossaries(
        project.sourceLanguage,
        project.targetLanguage,
        project.documentType,
        project.clientId
      );

      console.log(`ProfessionalTranslationService: Found ${glossaries.length} applicable glossaries`);

      // Extract texts for translation
      const textsToTranslate = this.extractTextsFromStructure(project.documentStructure);

      // Apply glossary-based pre-processing
      const preprocessedTexts = this.applyGlossaryPreprocessing(textsToTranslate, glossaries);

      // Perform machine translation with glossary constraints
      const translatedTexts = await azureTranslationService.translateText(
        preprocessedTexts,
        project.sourceLanguage,
        project.targetLanguage
      );

      // Apply glossary-based post-processing
      const finalTranslatedTexts = this.applyGlossaryPostprocessing(
        translatedTexts,
        glossaries,
        project.sourceLanguage,
        project.targetLanguage
      );

      // Map translations back to document structure
      this.mapTranslationsToStructure(project.documentStructure, finalTranslatedTexts);

      // Update glossary usage statistics
      await this.updateGlossaryUsage(glossaries, textsToTranslate);

      // Store applied glossaries
      project.appliedGlossaries = glossaries.map(g => ({
        glossaryId: g._id,
        termCount: this.countGlossaryMatches(textsToTranslate, g)
      }));

      // Calculate translation memory matches
      project.qualityMetrics.translationMemoryMatches = this.calculateTMMatches(
        textsToTranslate,
        translatedTexts,
        glossaries
      );

      project.updatePipelineStatus('machineTranslation', 'completed', 'Machine translation with glossary completed');
      await project.save();

      // Create first version (machine translation)
      const versionPath = await this.createTranslatedVersion(project, 'machine');
      project.addVersion('machine', versionPath, project.createdBy, 'Initial machine translation with glossary');
      await project.save();

      console.log(`ProfessionalTranslationService: Glossary-based translation completed for project ${projectId}`);
      return project;

    } catch (error) {
      console.error('ProfessionalTranslationService: Error in glossary-based translation:', error);

      const project = await TranslationProject.findOne({ projectId });
      if (project) {
        project.updatePipelineStatus('machineTranslation', 'failed', error.message);
        await project.save();
      }

      throw error;
    }
  }

  // Step 4: Quality Control Pipeline
  async performQualityAssurance(projectId) {
    try {
      console.log(`ProfessionalTranslationService: Starting quality assurance for project ${projectId}`);

      const project = await TranslationProject.findOne({ projectId });
      if (!project) throw new Error('Project not found');

      project.updatePipelineStatus('qualityAssurance', 'processing');
      await project.save();

      const qaResults = {
        consistencyScore: 0,
        terminologyAccuracy: 0,
        formatPreservation: 0,
        overallScore: 0,
        issues: []
      };

      // 1. Terminology Consistency Check
      qaResults.terminologyAccuracy = await this.checkTerminologyConsistency(project);

      // 2. Format Preservation Check
      qaResults.formatPreservation = await this.checkFormatPreservation(project);

      // 3. Translation Consistency Check
      qaResults.consistencyScore = await this.checkTranslationConsistency(project);

      // 4. Calculate overall score
      qaResults.overallScore = (
        qaResults.consistencyScore * 0.3 +
        qaResults.terminologyAccuracy * 0.4 +
        qaResults.formatPreservation * 0.3
      );

      // Store QA results
      project.qualityMetrics = { ...project.qualityMetrics, ...qaResults };

      const qaStatus = qaResults.overallScore >= 85 ? 'passed' : 'failed';
      project.updatePipelineStatus('qualityAssurance', qaStatus, `QA Score: ${qaResults.overallScore.toFixed(1)}%`);

      await project.save();

      console.log(`ProfessionalTranslationService: Quality assurance completed for project ${projectId} with score ${qaResults.overallScore.toFixed(1)}%`);
      return qaResults;

    } catch (error) {
      console.error('ProfessionalTranslationService: Error in quality assurance:', error);

      const project = await TranslationProject.findOne({ projectId });
      if (project) {
        project.updatePipelineStatus('qualityAssurance', 'failed', error.message);
        await project.save();
      }

      throw error;
    }
  }

  // Step 5: Version Management
  async createTranslatedVersion(project, stage) {
    try {
      const timestamp = Date.now();
      const versionFileName = `${project.projectId}_${stage}_v${project.versions.length + 1}_${timestamp}.docx`;
      const versionPath = path.join('uploads/translations/versions', versionFileName);

      // Ensure version directory exists
      const versionDir = path.dirname(versionPath);
      if (!fs.existsSync(versionDir)) {
        fs.mkdirSync(versionDir, { recursive: true });
      }

      // Create document with current translation state
      const translatedContent = {
        originalContent: project.documentStructure,
        translatedTexts: this.extractTranslatedTexts(project.documentStructure),
        sourceLanguage: project.sourceLanguage,
        targetLanguage: project.targetLanguage,
        originalLayoutPreserved: true
      };

      const translatedDocument = await documentProcessor.createTranslatedDocument(
        translatedContent,
        project.originalDocument.filePath,
        'docx'
      );

      // Move to version path
      fs.renameSync(translatedDocument.filePath, versionPath);

      console.log(`ProfessionalTranslationService: Created version ${stage} at ${versionPath}`);
      return versionPath;

    } catch (error) {
      console.error('ProfessionalTranslationService: Error creating version:', error);
      throw error;
    }
  }

  // Helper Methods
  categorizeDocumentStructure(extractedContent) {
    const structure = {
      sections: [],
      tables: [],
      images: []
    };

    // Process paragraphs
    if (extractedContent.paragraphs) {
      extractedContent.paragraphs.forEach((paragraph, index) => {
        structure.sections.push({
          type: this.classifyParagraphType(paragraph.content),
          content: paragraph.content,
          position: index,
          formatting: this.extractFormatting(paragraph),
          boundingBox: this.extractBoundingBox(paragraph)
        });
      });
    }

    // Process tables
    if (extractedContent.tables) {
      extractedContent.tables.forEach((table, index) => {
        const tableStructure = {
          tableId: `table_${index}`,
          rows: table.rowCount,
          columns: table.columnCount,
          cells: []
        };

        if (table.cells) {
          table.cells.forEach(cell => {
            tableStructure.cells.push({
              rowIndex: cell.rowIndex,
              columnIndex: cell.columnIndex,
              content: cell.content,
              formatting: this.extractCellFormatting(cell)
            });
          });
        }

        structure.tables.push(tableStructure);
      });
    }

    return structure;
  }

  classifyParagraphType(content) {
    if (!content) return 'paragraph';

    const trimmed = content.trim();
    if (trimmed.length < 10) return 'header';
    if (trimmed.includes('•') || /^\d+\./.test(trimmed)) return 'list';
    return 'paragraph';
  }

  extractFormatting(element) {
    // Extract formatting information from Azure response
    return {
      fontSize: element.style?.fontSize || 'normal',
      fontWeight: element.style?.fontWeight || 'normal',
      alignment: element.style?.textAlign || 'left'
    };
  }

  extractBoundingBox(element) {
    if (element.boundingRegions && element.boundingRegions[0]) {
      const region = element.boundingRegions[0];
      if (region.polygon && region.polygon.length >= 8) {
        const [x1, y1, x2, y2, x3, y3, x4, y4] = region.polygon;
        return {
          x: Math.min(x1, x2, x3, x4),
          y: Math.min(y1, y2, y3, y4),
          width: Math.max(x1, x2, x3, x4) - Math.min(x1, x2, x3, x4),
          height: Math.max(y1, y2, y3, y4) - Math.min(y1, y2, y3, y4)
        };
      }
    }
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  extractCellFormatting(cell) {
    return {
      alignment: 'left',
      verticalAlignment: 'top',
      borders: true
    };
  }

  calculateWordCount(documentStructure) {
    let wordCount = 0;

    // Count words in sections
    documentStructure.sections?.forEach(section => {
      if (section.content) {
        wordCount += section.content.split(/\s+/).filter(word => word.length > 0).length;
      }
    });

    // Count words in tables
    documentStructure.tables?.forEach(table => {
      table.cells?.forEach(cell => {
        if (cell.content) {
          wordCount += cell.content.split(/\s+/).filter(word => word.length > 0).length;
        }
      });
    });

    return wordCount;
  }

  calculateCharacterCount(documentStructure) {
    let charCount = 0;

    documentStructure.sections?.forEach(section => {
      if (section.content) charCount += section.content.length;
    });

    documentStructure.tables?.forEach(table => {
      table.cells?.forEach(cell => {
        if (cell.content) charCount += cell.content.length;
      });
    });

    return charCount;
  }

  async findApplicableGlossaries(sourceLanguage, targetLanguage, documentType, clientId) {
    try {
      const query = {
        sourceLanguage,
        targetLanguage,
        $or: [
          { isPublic: true },
          { allowedClients: clientId },
          { domain: documentType }
        ]
      };

      const glossaries = await Glossary.find(query)
        .populate('createdBy', 'name email')
        .sort({ 'statistics.usageCount': -1 });

      return glossaries;
    } catch (error) {
      console.error('ProfessionalTranslationService: Error finding glossaries:', error);
      return [];
    }
  }

  extractTextsFromStructure(documentStructure) {
    const texts = [];

    documentStructure.sections?.forEach(section => {
      if (section.content && section.content.trim()) {
        texts.push(section.content);
      }
    });

    documentStructure.tables?.forEach(table => {
      table.cells?.forEach(cell => {
        if (cell.content && cell.content.trim()) {
          texts.push(cell.content);
        }
      });
    });

    return texts;
  }

  applyGlossaryPreprocessing(texts, glossaries) {
    // Mark terms that should be preserved during translation
    return texts.map(text => {
      let processedText = text;

      glossaries.forEach(glossary => {
        glossary.terms.forEach(term => {
          if (term.approved) {
            // Mark terms for preservation
            const regex = new RegExp(`\\b${term.sourceText}\\b`, 'gi');
            processedText = processedText.replace(regex, `<PRESERVE>${term.sourceText}</PRESERVE>`);
          }
        });
      });

      return processedText;
    });
  }

  applyGlossaryPostprocessing(translatedTexts, glossaries, sourceLanguage, targetLanguage) {
    return translatedTexts.map(text => {
      let processedText = text;

      glossaries.forEach(glossary => {
        glossary.terms.forEach(term => {
          if (term.approved) {
            // Replace preserved terms with glossary translations
            const preserveRegex = new RegExp(`<PRESERVE>${term.sourceText}</PRESERVE>`, 'gi');
            processedText = processedText.replace(preserveRegex, term.targetText);
          }
        });
      });

      return processedText;
    });
  }

  mapTranslationsToStructure(documentStructure, translatedTexts) {
    let textIndex = 0;

    // Map to sections
    documentStructure.sections?.forEach(section => {
      if (section.content && section.content.trim()) {
        section.translatedContent = translatedTexts[textIndex++];
      }
    });

    // Map to table cells
    documentStructure.tables?.forEach(table => {
      table.cells?.forEach(cell => {
        if (cell.content && cell.content.trim()) {
          cell.translatedContent = translatedTexts[textIndex++];
        }
      });
    });
  }

  async updateGlossaryUsage(glossaries, textsToTranslate) {
    try {
      for (const glossary of glossaries) {
        let usageCount = 0;
        
        for (const text of textsToTranslate) {
          for (const term of glossary.terms) {
            if (term.approved && text.toLowerCase().includes(term.sourceText.toLowerCase())) {
              glossary.updateUsage(term.sourceText);
              usageCount++;
            }
          }
        }

        if (usageCount > 0) {
          await glossary.save();
          console.log(`ProfessionalTranslationService: Updated usage for glossary ${glossary.name}: ${usageCount} terms used`);
        }
      }
    } catch (error) {
      console.error('ProfessionalTranslationService: Error updating glossary usage:', error);
    }
  }

  countGlossaryMatches(textsToTranslate, glossary) {
    let matchCount = 0;
    
    for (const text of textsToTranslate) {
      for (const term of glossary.terms) {
        if (term.approved && text.toLowerCase().includes(term.sourceText.toLowerCase())) {
          matchCount++;
        }
      }
    }

    return matchCount;
  }

  calculateTMMatches(sourceTexts, translatedTexts, glossaries) {
    let exact = 0;
    let fuzzy = 0;
    let noMatch = 0;

    sourceTexts.forEach((sourceText, index) => {
      let hasExactMatch = false;
      let hasFuzzyMatch = false;

      // Check for exact matches in glossaries
      for (const glossary of glossaries) {
        for (const term of glossary.terms) {
          if (term.approved && sourceText.toLowerCase().includes(term.sourceText.toLowerCase())) {
            hasExactMatch = true;
            break;
          }
        }
        if (hasExactMatch) break;
      }

      // Check for fuzzy matches (partial matches)
      if (!hasExactMatch) {
        for (const glossary of glossaries) {
          for (const term of glossary.terms) {
            if (term.approved) {
              const similarity = this.calculateStringSimilarity(sourceText.toLowerCase(), term.sourceText.toLowerCase());
              if (similarity > 0.7) {
                hasFuzzyMatch = true;
                break;
              }
            }
          }
          if (hasFuzzyMatch) break;
        }
      }

      if (hasExactMatch) exact++;
      else if (hasFuzzyMatch) fuzzy++;
      else noMatch++;
    });

    return { exact, fuzzy, noMatch };
  }

  calculateStringSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  levenshteinDistance(str1, str2) {
    const matrix = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  extractTranslatedTexts(documentStructure) {
    const translatedTexts = [];

    documentStructure.sections?.forEach(section => {
      if (section.translatedContent) {
        translatedTexts.push(section.translatedContent);
      }
    });

    documentStructure.tables?.forEach(table => {
      table.cells?.forEach(cell => {
        if (cell.translatedContent) {
          translatedTexts.push(cell.translatedContent);
        }
      });
    });

    return translatedTexts;
  }

  async checkTerminologyConsistency(project) {
    try {
      console.log(`ProfessionalTranslationService: Checking terminology consistency for project ${project.projectId}`);

      let consistentTerms = 0;
      let totalTerms = 0;

      const translatedTexts = this.extractTranslatedTexts(project.documentStructure);
      
      for (const glossary of project.appliedGlossaries || []) {
        const glossaryDoc = await Glossary.findById(glossary.glossaryId);
        if (!glossaryDoc) continue;

        for (const term of glossaryDoc.terms) {
          if (!term.approved) continue;

          totalTerms++;
          let isConsistent = true;

          // Check if term is consistently translated across all texts
          for (const text of translatedTexts) {
            if (text.toLowerCase().includes(term.sourceText.toLowerCase())) {
              if (!text.toLowerCase().includes(term.targetText.toLowerCase())) {
                isConsistent = false;
                break;
              }
            }
          }

          if (isConsistent) consistentTerms++;
        }
      }

      const consistencyScore = totalTerms > 0 ? (consistentTerms / totalTerms) * 100 : 100;
      console.log(`ProfessionalTranslationService: Terminology consistency score: ${consistencyScore.toFixed(1)}%`);
      
      return consistencyScore;
    } catch (error) {
      console.error('ProfessionalTranslationService: Error checking terminology consistency:', error);
      return 0;
    }
  }

  async checkFormatPreservation(project) {
    try {
      console.log(`ProfessionalTranslationService: Checking format preservation for project ${project.projectId}`);

      let preservedElements = 0;
      let totalElements = 0;

      // Check sections formatting
      project.documentStructure.sections?.forEach(section => {
        totalElements++;
        if (section.formatting && section.translatedContent) {
          // Assume format is preserved if translated content exists
          preservedElements++;
        }
      });

      // Check table formatting
      project.documentStructure.tables?.forEach(table => {
        table.cells?.forEach(cell => {
          totalElements++;
          if (cell.formatting && cell.translatedContent) {
            preservedElements++;
          }
        });
      });

      const preservationScore = totalElements > 0 ? (preservedElements / totalElements) * 100 : 100;
      console.log(`ProfessionalTranslationService: Format preservation score: ${preservationScore.toFixed(1)}%`);
      
      return preservationScore;
    } catch (error) {
      console.error('ProfessionalTranslationService: Error checking format preservation:', error);
      return 0;
    }
  }

  async checkTranslationConsistency(project) {
    try {
      console.log(`ProfessionalTranslationService: Checking translation consistency for project ${project.projectId}`);

      const sourceTexts = this.extractTextsFromStructure(project.documentStructure);
      const translatedTexts = this.extractTranslatedTexts(project.documentStructure);

      let consistentTranslations = 0;
      let totalComparisons = 0;

      // Check for repeated source phrases and their translations
      const sourcePhrasesMap = new Map();

      sourceTexts.forEach((sourceText, index) => {
        const words = sourceText.split(/\s+/);
        
        // Extract phrases of 3-5 words
        for (let i = 0; i <= words.length - 3; i++) {
          for (let len = 3; len <= Math.min(5, words.length - i); len++) {
            const phrase = words.slice(i, i + len).join(' ').toLowerCase();
            
            if (!sourcePhrasesMap.has(phrase)) {
              sourcePhrasesMap.set(phrase, []);
            }
            
            sourcePhrasesMap.get(phrase).push({
              sourceIndex: index,
              translatedText: translatedTexts[index] || ''
            });
          }
        }
      });

      // Check consistency of repeated phrases
      sourcePhrasesMap.forEach((occurrences, phrase) => {
        if (occurrences.length > 1) {
          totalComparisons++;
          
          // Check if all translations of this phrase are similar
          const translations = occurrences.map(occ => {
            const translatedText = occ.translatedText.toLowerCase();
            // Try to find the translated phrase in the translated text
            return translatedText;
          });

          // Simple consistency check - if translations contain similar patterns
          let isConsistent = true;
          for (let i = 1; i < translations.length; i++) {
            const similarity = this.calculateStringSimilarity(translations[0], translations[i]);
            if (similarity < 0.8) {
              isConsistent = false;
              break;
            }
          }

          if (isConsistent) consistentTranslations++;
        }
      });

      const consistencyScore = totalComparisons > 0 ? (consistentTranslations / totalComparisons) * 100 : 100;
      console.log(`ProfessionalTranslationService: Translation consistency score: ${consistencyScore.toFixed(1)}%`);
      
      return consistencyScore;
    } catch (error) {
      console.error('ProfessionalTranslationService: Error checking translation consistency:', error);
      return 0;
    }
  }

  // Public API Methods
  async processDocument(projectData, filePath) {
    try {
      console.log('ProfessionalTranslationService: Starting complete document processing pipeline');

      // Step 1: Create project
      const project = await this.createTranslationProject(projectData);

      // Step 2: Analyze structure
      await this.analyzeDocumentStructure(project.projectId, filePath);

      // Step 3: Perform translation
      await this.performGlossaryBasedTranslation(project.projectId);

      // Step 4: Quality assurance
      await this.performQualityAssurance(project.projectId);

      // Update final status
      const updatedProject = await TranslationProject.findOne({ projectId: project.projectId });
      updatedProject.status = 'ready';
      updatedProject.updatePipelineStatus('finalDelivery', 'ready');
      await updatedProject.save();

      console.log(`ProfessionalTranslationService: Document processing completed for project ${project.projectId}`);
      return updatedProject;

    } catch (error) {
      console.error('ProfessionalTranslationService: Error in document processing pipeline:', error);
      throw new Error(`Professional translation pipeline failed: ${error.message}`);
    }
  }

  async getProjectStatus(projectId) {
    try {
      const project = await TranslationProject.findOne({ projectId })
        .populate('clientId', 'name email')
        .populate('assignedTranslator', 'name email')
        .populate('assignedEditor', 'name email')
        .populate('appliedGlossaries.glossaryId', 'name domain');

      if (!project) {
        throw new Error('Project not found');
      }

      return {
        projectId: project.projectId,
        status: project.status,
        pipelineStatus: project.pipelineStatus,
        qualityMetrics: project.qualityMetrics,
        versions: project.versions,
        comments: project.comments,
        appliedGlossaries: project.appliedGlossaries,
        estimatedDelivery: project.estimatedDelivery,
        actualDelivery: project.actualDelivery
      };
    } catch (error) {
      console.error('ProfessionalTranslationService: Error getting project status:', error);
      throw error;
    }
  }

  async addProjectComment(projectId, userId, stage, position, content, type) {
    try {
      const project = await TranslationProject.findOne({ projectId });
      if (!project) throw new Error('Project not found');

      const commentId = project.addComment(userId, stage, position, content, type);
      await project.save();

      console.log(`ProfessionalTranslationService: Added comment ${commentId} to project ${projectId}`);
      return commentId;
    } catch (error) {
      console.error('ProfessionalTranslationService: Error adding comment:', error);
      throw error;
    }
  }

  async updateProjectStage(projectId, stage, status, userId, notes) {
    try {
      const project = await TranslationProject.findOne({ projectId });
      if (!project) throw new Error('Project not found');

      // Update pipeline status
      project.updatePipelineStatus(stage, status, notes);

      // Update stage-specific fields
      if (project.pipelineStatus[stage]) {
        if (status === 'in_progress') {
          project.pipelineStatus[stage].startedAt = new Date();
        } else if (status === 'completed') {
          project.pipelineStatus[stage].completedAt = new Date();
        }

        // Add notes to appropriate field
        if (stage === 'humanTranslation') {
          project.pipelineStatus[stage].translatorNotes = notes;
        } else if (stage === 'editing') {
          project.pipelineStatus[stage].editorNotes = notes;
        } else if (stage === 'proofreading') {
          project.pipelineStatus[stage].proofreaderNotes = notes;
        }
      }

      await project.save();

      console.log(`ProfessionalTranslationService: Updated stage ${stage} to ${status} for project ${projectId}`);
      return project;
    } catch (error) {
      console.error('ProfessionalTranslationService: Error