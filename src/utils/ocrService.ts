import { ExtractedData } from '../types/invoice';
import { chartOfAccounts } from '../data/chartOfAccounts';

// Mock OCR service that simulates realistic extraction with varying accuracy
export const mockOCRExtraction = async (file: File): Promise<ExtractedData> => {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));

  // Generate realistic mock data based on filename patterns
  const fileName = file.name.toLowerCase();
  const fileContent = file.type === 'text/plain' ? await file.text() : '';
  
  // If it's a sample file, try to parse the content
  if (fileContent && fileContent.includes('INVOICE')) {
    return parseInvoiceContent(fileContent);
  }
  
  if (fileName.includes('amazon')) {
    return {
      vendor: 'Amazon.com',
      date: '2024-03-' + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0'),
      amount: Math.round((Math.random() * 200 + 50) * 100) / 100,
      currency: 'USD',
      confidence: 0.85 + Math.random() * 0.1,
      suggestedCategory: '5010',
      items: [
        {
          description: 'Office Supplies Item',
          quantity: 1,
          unitPrice: Math.round((Math.random() * 100 + 20) * 100) / 100,
          total: Math.round((Math.random() * 100 + 20) * 100) / 100
        }
      ]
    };
  }
  
  if (fileName.includes('restaurant') || fileName.includes('bistro') || fileName.includes('cafe')) {
    return {
      vendor: 'Restaurant Name',
      date: '2024-03-' + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0'),
      amount: Math.round((Math.random() * 150 + 25) * 100) / 100,
      currency: 'USD',
      confidence: 0.80 + Math.random() * 0.15,
      suggestedCategory: '5050',
      notes: 'Client meeting lunch',
      items: [
        {
          description: 'Meal Item',
          quantity: 1,
          unitPrice: Math.round((Math.random() * 30 + 15) * 100) / 100,
          total: Math.round((Math.random() * 30 + 15) * 100) / 100
        }
      ]
    };
  }
  
  if (fileName.includes('uber') || fileName.includes('lyft')) {
    return {
      vendor: 'Uber',
      date: '2024-03-' + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0'),
      amount: Math.round((Math.random() * 50 + 10) * 100) / 100,
      currency: 'USD',
      confidence: 0.90 + Math.random() * 0.08,
      suggestedCategory: '5040',
      items: [
        {
          description: 'Ride fare',
          quantity: 1,
          unitPrice: Math.round((Math.random() * 50 + 10) * 100) / 100,
          total: Math.round((Math.random() * 50 + 10) * 100) / 100
        }
      ]
    };
  }

  // Generic extraction for unknown files
  const vendors = ['Generic Vendor LLC', 'Business Supply Co.', 'Service Provider Inc.'];
  const amount = Math.round((Math.random() * 300 + 25) * 100) / 100;
  
  return {
    vendor: vendors[Math.floor(Math.random() * vendors.length)],
    date: '2024-03-' + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0'),
    amount,
    currency: 'USD',
    confidence: 0.70 + Math.random() * 0.2,
    suggestedCategory: suggestCategory('Generic item', amount),
    items: [
      {
        description: 'Service or Product',
        quantity: 1,
        unitPrice: amount,
        total: amount
      }
    ]
  };
};

// Parse invoice content from sample files
const parseInvoiceContent = (content: string): ExtractedData => {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line);
  
  let vendor = '';
  let date = '';
  let invoiceNumber = '';
  let total = 0;
  let tax = 0;
  let notes = '';
  const items: any[] = [];
  
  let inItemsSection = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Extract vendor (usually the second line after INVOICE)
    if (i === 1 && !vendor) {
      vendor = line;
    }
    
    // Extract invoice number
    if (line.startsWith('Invoice #:')) {
      invoiceNumber = line.replace('Invoice #:', '').trim();
    }
    
    // Extract date
    if (line.startsWith('Date:')) {
      const dateStr = line.replace('Date:', '').trim();
      date = new Date(dateStr).toISOString().split('T')[0];
    }
    
    // Start of items section
    if (line === 'ITEMS:') {
      inItemsSection = true;
      continue;
    }
    
    // End of items section
    if (line.startsWith('Subtotal:') || line.startsWith('Tax:') || line.startsWith('TOTAL:')) {
      inItemsSection = false;
    }
    
    // Parse items
    if (inItemsSection && line.includes('Qty:') && line.includes('$')) {
      const parts = line.split('Qty:');
      if (parts.length === 2) {
        const description = parts[0].trim();
        const rest = parts[1].trim();
        const qtyMatch = rest.match(/(\d+)/);
        const priceMatch = rest.match(/\$(\d+\.?\d*)/g);
        
        if (qtyMatch && priceMatch && priceMatch.length >= 2) {
          const quantity = parseInt(qtyMatch[1]);
          const unitPrice = parseFloat(priceMatch[0].replace('$', ''));
          const itemTotal = parseFloat(priceMatch[1].replace('$', ''));
          
          items.push({
            description,
            quantity,
            unitPrice,
            total: itemTotal
          });
        }
      }
    }
    
    // Extract totals
    if (line.startsWith('Tax:')) {
      const taxMatch = line.match(/\$(\d+\.?\d*)/);
      if (taxMatch) {
        tax = parseFloat(taxMatch[1]);
      }
    }
    
    if (line.startsWith('TOTAL:')) {
      const totalMatch = line.match(/\$(\d+\.?\d*)/);
      if (totalMatch) {
        total = parseFloat(totalMatch[1]);
      }
    }
    
    // Extract notes
    if (line.startsWith('Notes:')) {
      notes = line.replace('Notes:', '').trim();
    }
  }
  
  return {
    vendor: vendor || 'Unknown Vendor',
    date: date || new Date().toISOString().split('T')[0],
    amount: total,
    currency: 'USD',
    confidence: 0.92,
    suggestedCategory: suggestCategory(vendor, total),
    invoiceNumber: invoiceNumber || undefined,
    taxAmount: tax > 0 ? tax : undefined,
    notes: notes || undefined,
    items: items.length > 0 ? items : [
      {
        description: 'Parsed item',
        quantity: 1,
        unitPrice: total,
        total: total
      }
    ]
  };
};

// Intelligent category suggestion based on vendor and amount
export const suggestCategory = (vendor: string, amount: number): string => {
  const vendorLower = vendor.toLowerCase();
  
  // Find matching account based on keywords
  for (const account of chartOfAccounts) {
    for (const keyword of account.keywords) {
      if (vendorLower.includes(keyword.toLowerCase())) {
        return account.code;
      }
    }
  }
  
  // Fallback suggestions based on amount patterns
  if (amount < 50) {
    return '5010'; // Office Supplies
  } else if (amount < 200) {
    return '5050'; // Meals & Entertainment
  } else {
    return '5060'; // Professional Services
  }
};