export interface ExtractedData {
  vendor: string;
  date: string;
  amount: number;
  currency: string;
  items: LineItem[];
  invoiceNumber?: string;
  taxAmount?: number;
  confidence?: number;
  suggestedCategory?: string;
  notes?: string;
}

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  category?: string;
}

export interface Invoice {
  id: string;
  fileName: string;
  fileSize: number;
  uploadedAt: Date;
  extractedData: ExtractedData;
  processed: boolean;
  reviewedAt?: Date;
  assignedAccount?: string;
  extractionAccuracy?: number;
  categorySuggestionAccuracy?: number;
  userCorrections?: UserCorrection[];
}

export interface UserCorrection {
  field: string;
  originalValue: string;
  correctedValue: string;
  timestamp: Date;
}

export interface ChartOfAccount {
  code: string;
  name: string;
  description: string;
  category: 'Assets' | 'Expenses' | 'Revenue' | 'Liabilities';
  keywords: string[];
}

export interface ProcessingStats {
  totalProcessed: number;
  accurateExtractions: number;
  correctCategorizations: number;
  timeSaved: number;
}