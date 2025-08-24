import React, { useState } from 'react';
import { FileText, Download, Upload, Zap, Building, Calendar, DollarSign } from 'lucide-react';

interface SamplePDFGeneratorProps {
  onGenerateSample: (file: File) => void;
}

interface SampleInvoiceData {
  vendor: string;
  date: string;
  amount: number;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  invoiceNumber?: string;
  taxAmount?: number;
  notes?: string;
}

export const SamplePDFGenerator: React.FC<SamplePDFGeneratorProps> = ({ onGenerateSample }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('amazon');
  const [customData, setCustomData] = useState<SampleInvoiceData>({
    vendor: 'Amazon.com',
    date: new Date().toISOString().split('T')[0],
    amount: 156.78,
    items: [
      { description: 'HP Ink Cartridge (2-pack)', quantity: 1, unitPrice: 67.99, total: 67.99 },
      { description: 'Wireless Mouse', quantity: 1, unitPrice: 24.99, total: 24.99 },
      { description: 'USB Cable', quantity: 2, unitPrice: 12.99, total: 25.98 }
    ],
    invoiceNumber: '111-7654321-9876543',
    taxAmount: 12.54,
    notes: 'Business supplies for office'
  });

  const templates = [
    {
      id: 'amazon',
      name: 'Amazon Invoice',
      description: 'E-commerce platform invoice with multiple items',
      icon: '📦',
      data: {
        vendor: 'Amazon.com',
        date: new Date().toISOString().split('T')[0],
        amount: 156.78,
        items: [
          { description: 'HP Ink Cartridge (2-pack)', quantity: 1, unitPrice: 67.99, total: 67.99 },
          { description: 'Wireless Mouse', quantity: 1, unitPrice: 24.99, total: 24.99 },
          { description: 'USB Cable', quantity: 2, unitPrice: 12.99, total: 25.98 }
        ],
        invoiceNumber: '111-7654321-9876543',
        taxAmount: 12.54,
        notes: 'Business supplies for office'
      }
    },
    {
      id: 'restaurant',
      name: 'Restaurant Receipt',
      description: 'Client lunch receipt with itemized bill',
      icon: '🍽️',
      data: {
        vendor: 'The Blue Door Bistro',
        date: new Date().toISOString().split('T')[0],
        amount: 87.04,
        items: [
          { description: 'Salmon Entree', quantity: 1, unitPrice: 32.00, total: 32.00 },
          { description: 'Chicken Pasta', quantity: 1, unitPrice: 28.00, total: 28.00 },
          { description: 'Coffee', quantity: 2, unitPrice: 4.00, total: 8.00 }
        ],
        taxAmount: 5.44,
        notes: 'Client lunch - Johnson Account'
      }
    },
    {
      id: 'software',
      name: 'Software Subscription',
      description: 'Monthly SaaS subscription invoice',
      icon: '💻',
      data: {
        vendor: 'Adobe Systems Inc.',
        date: new Date().toISOString().split('T')[0],
        amount: 52.99,
        items: [
          { description: 'Creative Cloud All Apps (Monthly)', quantity: 1, unitPrice: 52.99, total: 52.99 }
        ],
        invoiceNumber: 'INV-2024-03-001',
        notes: 'Design software subscription'
      }
    },
    {
      id: 'transportation',
      name: 'Uber Receipt',
      description: 'Ride-sharing service receipt',
      icon: '🚗',
      data: {
        vendor: 'Uber Technologies',
        date: new Date().toISOString().split('T')[0],
        amount: 24.67,
        items: [
          { description: 'UberX ride to client meeting', quantity: 1, unitPrice: 24.67, total: 24.67 }
        ],
        notes: 'Business trip to downtown office'
      }
    }
  ];

  const generatePDFContent = (data: SampleInvoiceData): string => {
    const subtotal = data.items.reduce((sum, item) => sum + item.total, 0);
    const tax = data.taxAmount || 0;
    const total = subtotal + tax;

    return `
INVOICE

${data.vendor}
${data.invoiceNumber ? `Invoice #: ${data.invoiceNumber}` : ''}
Date: ${new Date(data.date).toLocaleDateString()}

BILL TO:
Your Business Name
123 Business Street
City, State 12345

ITEMS:
${data.items.map(item => 
  `${item.description.padEnd(30)} Qty: ${item.quantity} @ $${item.unitPrice.toFixed(2)} = $${item.total.toFixed(2)}`
).join('\n')}

Subtotal: $${subtotal.toFixed(2)}
${tax > 0 ? `Tax: $${tax.toFixed(2)}` : ''}
TOTAL: $${total.toFixed(2)}

${data.notes ? `Notes: ${data.notes}` : ''}

Thank you for your business!
    `.trim();
  };

  const generateSampleFile = async (template: string) => {
    const templateData = templates.find(t => t.id === template)?.data || customData;
    const content = generatePDFContent(templateData);
    
    // Create a text file that simulates a PDF invoice
    const blob = new Blob([content], { type: 'text/plain' });
    const fileName = `${templateData.vendor.toLowerCase().replace(/[^a-z0-9]/g, '_')}_invoice_${Date.now()}.txt`;
    const file = new File([blob], fileName, { type: 'text/plain' });
    
    return file;
  };

  const handleGenerateAndProcess = async (template: string) => {
    const file = await generateSampleFile(template);
    onGenerateSample(file);
  };

  const handleDownloadSample = async (template: string) => {
    const file = await generateSampleFile(template);
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const updateCustomData = (field: string, value: any) => {
    setCustomData(prev => ({ ...prev, [field]: value }));
  };

  const addCustomItem = () => {
    setCustomData(prev => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, unitPrice: 0, total: 0 }]
    }));
  };

  const updateCustomItem = (index: number, field: string, value: any) => {
    setCustomData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          const updated = { ...item, [field]: value };
          if (field === 'quantity' || field === 'unitPrice') {
            updated.total = updated.quantity * updated.unitPrice;
          }
          return updated;
        }
        return item;
      })
    }));
  };

  const removeCustomItem = (index: number) => {
    setCustomData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sample Invoice Generator</h1>
        <p className="text-gray-600">
          Generate realistic sample invoices to test the system's OCR and categorization capabilities
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Template Selection */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Invoice Templates</h2>
            
            <div className="space-y-4">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedTemplate === template.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => {
                    setSelectedTemplate(template.id);
                    setCustomData(template.data);
                  }}
                >
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">{template.icon}</span>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                      <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                        <span>Amount: ${template.data.amount.toFixed(2)}</span>
                        <span>Items: {template.data.items.length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex space-x-3">
              <button
                onClick={() => handleGenerateAndProcess(selectedTemplate)}
                className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                <Zap className="w-4 h-4" />
                <span>Generate & Process</span>
              </button>
              <button
                onClick={() => handleDownloadSample(selectedTemplate)}
                className="flex items-center space-x-2 border border-gray-300 text-gray-700 px-4 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>

        {/* Custom Invoice Builder */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Custom Invoice Builder</h2>
            
            <div className="space-y-4">
              {/* Vendor */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Building className="w-4 h-4 mr-2" />
                  Vendor Name
                </label>
                <input
                  type="text"
                  value={customData.vendor}
                  onChange={(e) => updateCustomData('vendor', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Date */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 mr-2" />
                  Invoice Date
                </label>
                <input
                  type="date"
                  value={customData.date}
                  onChange={(e) => updateCustomData('date', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Invoice Number */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Invoice Number (Optional)
                </label>
                <input
                  type="text"
                  value={customData.invoiceNumber || ''}
                  onChange={(e) => updateCustomData('invoiceNumber', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Items */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Line Items</label>
                <div className="space-y-3">
                  {customData.items.map((item, index) => (
                    <div key={index} className="p-3 border border-gray-200 rounded-lg">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) => updateCustomItem(index, 'description', e.target.value)}
                          className="sm:col-span-2 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                        />
                        <input
                          type="number"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) => updateCustomItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                        />
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Price"
                          value={item.unitPrice}
                          onChange={(e) => updateCustomItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                          className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm font-medium text-gray-600">
                          Total: ${item.total.toFixed(2)}
                        </span>
                        <button
                          onClick={() => removeCustomItem(index)}
                          className="text-red-600 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  <button
                    onClick={addCustomItem}
                    className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors"
                  >
                    + Add Item
                  </button>
                </div>
              </div>

              {/* Tax Amount */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Tax Amount (Optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={customData.taxAmount || ''}
                  onChange={(e) => updateCustomData('taxAmount', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Notes (Optional)
                </label>
                <textarea
                  value={customData.notes || ''}
                  onChange={(e) => updateCustomData('notes', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="mt-6 flex space-x-3">
              <button
                onClick={() => handleGenerateAndProcess('custom')}
                className="flex-1 flex items-center justify-center space-x-2 bg-green-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Generate & Process Custom</span>
              </button>
              <button
                onClick={() => handleDownloadSample('custom')}
                className="flex items-center space-x-2 border border-gray-300 text-gray-700 px-4 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Invoice Preview</h3>
            <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm whitespace-pre-line">
              {generatePDFContent(customData)}
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-medium text-blue-900 mb-2">Sample Invoice Tips</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Use "Generate & Process" to immediately test the OCR extraction on your sample</li>
          <li>• Download samples to test file upload functionality</li>
          <li>• Try different vendor names to see how the AI categorizes expenses</li>
          <li>• Custom invoices help test edge cases and specific business scenarios</li>
        </ul>
      </div>
    </div>
  );
};