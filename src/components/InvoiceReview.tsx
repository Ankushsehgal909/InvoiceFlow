import React, { useState, useEffect } from 'react';
import { Save, X, AlertTriangle, CheckCircle, Edit3, DollarSign, Calendar, Building, FileText } from 'lucide-react';
import { Invoice, ChartOfAccount, ExtractedData } from '../types/invoice';

interface InvoiceReviewProps {
  invoice: Invoice;
  chartOfAccounts: ChartOfAccount[];
  onSave: (invoice: Invoice) => void;
  onCancel: () => void;
}

export const InvoiceReview: React.FC<InvoiceReviewProps> = ({
  invoice,
  chartOfAccounts,
  onSave,
  onCancel
}) => {
  const [extractedData, setExtractedData] = useState<ExtractedData>(invoice.extractedData);
  const [selectedAccount, setSelectedAccount] = useState<string>(
    invoice.assignedAccount || invoice.extractedData.suggestedCategory || ''
  );
  const [isEditing, setIsEditing] = useState<Record<string, boolean>>({});

  const suggestedAccount = chartOfAccounts.find(acc => acc.code === extractedData.suggestedCategory);
  const confidence = extractedData.confidence || 0;
  
  const getConfidenceColor = (conf: number) => {
    if (conf >= 0.9) return 'text-green-600 bg-green-50';
    if (conf >= 0.8) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  const getConfidenceText = (conf: number) => {
    if (conf >= 0.9) return 'High Confidence';
    if (conf >= 0.8) return 'Medium Confidence';
    return 'Low Confidence - Please Review';
  };

  const handleFieldEdit = (field: string, value: string | number) => {
    setExtractedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleItemEdit = (index: number, field: string, value: string | number) => {
    setExtractedData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const toggleEdit = (field: string) => {
    setIsEditing(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleSave = () => {
    const updatedInvoice = {
      ...invoice,
      extractedData,
      assignedAccount: selectedAccount
    };
    onSave(updatedInvoice);
  };

  const totalAmount = extractedData.items.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Review Invoice</h1>
            <p className="text-gray-600">
              Verify the extracted data and assign to the appropriate account category
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onCancel}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Invoice</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Extracted Data */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Extracted Data</h2>
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getConfidenceColor(confidence)}`}>
                <CheckCircle className="w-3 h-3 mr-1" />
                {getConfidenceText(confidence)} ({Math.round(confidence * 100)}%)
              </div>
            </div>

            <div className="space-y-4">
              {/* File Info */}
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <FileText className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="font-medium text-gray-900">{invoice.fileName}</p>
                  <p className="text-sm text-gray-500">
                    {(invoice.fileSize / 1024).toFixed(1)} KB • 
                    Uploaded {invoice.uploadedAt.toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Vendor */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Building className="w-4 h-4 mr-2" />
                  Vendor
                  <button
                    onClick={() => toggleEdit('vendor')}
                    className="ml-2 text-blue-600 hover:text-blue-700"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                </label>
                {isEditing.vendor ? (
                  <input
                    type="text"
                    value={extractedData.vendor}
                    onChange={(e) => handleFieldEdit('vendor', e.target.value)}
                    onBlur={() => toggleEdit('vendor')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    autoFocus
                  />
                ) : (
                  <p className="px-3 py-2 bg-gray-50 rounded-lg">{extractedData.vendor}</p>
                )}
              </div>

              {/* Date */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 mr-2" />
                  Date
                  <button
                    onClick={() => toggleEdit('date')}
                    className="ml-2 text-blue-600 hover:text-blue-700"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                </label>
                {isEditing.date ? (
                  <input
                    type="date"
                    value={extractedData.date}
                    onChange={(e) => handleFieldEdit('date', e.target.value)}
                    onBlur={() => toggleEdit('date')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    autoFocus
                  />
                ) : (
                  <p className="px-3 py-2 bg-gray-50 rounded-lg">
                    {new Date(extractedData.date).toLocaleDateString()}
                  </p>
                )}
              </div>

              {/* Amount */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Amount
                  <button
                    onClick={() => toggleEdit('amount')}
                    className="ml-2 text-blue-600 hover:text-blue-700"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                </label>
                {isEditing.amount ? (
                  <input
                    type="number"
                    step="0.01"
                    value={extractedData.amount}
                    onChange={(e) => handleFieldEdit('amount', parseFloat(e.target.value))}
                    onBlur={() => toggleEdit('amount')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    autoFocus
                  />
                ) : (
                  <p className="px-3 py-2 bg-gray-50 rounded-lg font-semibold">
                    ${extractedData.amount.toFixed(2)}
                  </p>
                )}
              </div>

              {/* Notes */}
              {extractedData.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Notes</label>
                  <p className="px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-sm">
                    {extractedData.notes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Line Items */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Line Items</h3>
            <div className="space-y-3">
              {extractedData.items.map((item, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-gray-900">{item.description}</p>
                    <p className="font-semibold text-gray-900">${item.total.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span>Qty: {item.quantity}</span>
                    <span className="mx-2">•</span>
                    <span>Unit Price: ${item.unitPrice.toFixed(2)}</span>
                  </div>
                </div>
              ))}
              
              {Math.abs(totalAmount - extractedData.amount) > 0.01 && (
                <div className="flex items-center space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <p className="text-sm text-amber-700">
                    Total mismatch: Items sum to ${totalAmount.toFixed(2)}, 
                    but invoice total is ${extractedData.amount.toFixed(2)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Account Assignment */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Assignment</h2>
            
            {/* Suggested Category */}
            {suggestedAccount && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900">AI Suggestion</p>
                    <p className="text-green-800 mt-1">
                      {suggestedAccount.code} - {suggestedAccount.name}
                    </p>
                    <p className="text-sm text-green-700 mt-1">{suggestedAccount.description}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Account Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Account Category
              </label>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">-- Select Account --</option>
                {chartOfAccounts.map((account) => (
                  <option key={account.code} value={account.code}>
                    {account.code} - {account.name}
                  </option>
                ))}
              </select>
              
              {selectedAccount && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    {chartOfAccounts.find(acc => acc.code === selectedAccount)?.description}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Processing Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Processing Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Extraction Confidence:</span>
                <span className={`font-medium ${confidence >= 0.8 ? 'text-green-600' : 'text-amber-600'}`}>
                  {Math.round(confidence * 100)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Items Extracted:</span>
                <span className="font-medium text-gray-900">{extractedData.items.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Amount:</span>
                <span className="font-medium text-gray-900">${extractedData.amount.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Time Saved:</span>
                <span className="font-medium text-green-600">~4.5 minutes</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};