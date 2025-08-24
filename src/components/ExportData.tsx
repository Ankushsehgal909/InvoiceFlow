import React, { useState } from 'react';
import { Download, FileText, Calendar, Filter, CheckCircle } from 'lucide-react';
import { Invoice } from '../types/invoice';
import { chartOfAccounts } from '../data/chartOfAccounts';

interface ExportDataProps {
  invoices: Invoice[];
}

export const ExportData: React.FC<ExportDataProps> = ({ invoices }) => {
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [exportFormat, setExportFormat] = useState('csv');

  const filteredInvoices = invoices.filter(invoice => {
    // Date filter
    if (dateRange.start && new Date(invoice.extractedData.date) < new Date(dateRange.start)) {
      return false;
    }
    if (dateRange.end && new Date(invoice.extractedData.date) > new Date(dateRange.end)) {
      return false;
    }
    
    // Category filter
    if (selectedCategory) {
      const assignedCategory = invoice.assignedAccount || invoice.extractedData.suggestedCategory;
      if (assignedCategory !== selectedCategory) {
        return false;
      }
    }
    
    // Amount filter
    if (minAmount && invoice.extractedData.amount < parseFloat(minAmount)) {
      return false;
    }
    if (maxAmount && invoice.extractedData.amount > parseFloat(maxAmount)) {
      return false;
    }
    
    return true;
  });

  const totalValue = filteredInvoices.reduce((sum, inv) => sum + inv.extractedData.amount, 0);

  const generateCSV = () => {
    const headers = [
      'Date',
      'Vendor',
      'Description',
      'Amount',
      'Currency',
      'Account Code',
      'Account Name',
      'Invoice Number',
      'Tax Amount',
      'Notes',
      'File Name'
    ];

    const rows = filteredInvoices.map(invoice => {
      const account = chartOfAccounts.find(acc => 
        acc.code === (invoice.assignedAccount || invoice.extractedData.suggestedCategory)
      );
      
      return [
        invoice.extractedData.date,
        invoice.extractedData.vendor,
        invoice.extractedData.items.map(item => item.description).join('; '),
        invoice.extractedData.amount.toFixed(2),
        invoice.extractedData.currency,
        invoice.assignedAccount || invoice.extractedData.suggestedCategory || '',
        account?.name || '',
        invoice.extractedData.invoiceNumber || '',
        invoice.extractedData.taxAmount?.toFixed(2) || '',
        invoice.extractedData.notes || '',
        invoice.fileName
      ];
    });

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    return csvContent;
  };

  const generateQuickBooksFormat = () => {
    // QuickBooks-compatible format
    const headers = [
      'Date',
      'Name',
      'Memo',
      'Account',
      'Amount',
      'Tax Code'
    ];

    const rows = filteredInvoices.map(invoice => {
      const account = chartOfAccounts.find(acc => 
        acc.code === (invoice.assignedAccount || invoice.extractedData.suggestedCategory)
      );
      
      return [
        invoice.extractedData.date,
        invoice.extractedData.vendor,
        invoice.extractedData.items.map(item => item.description).join('; '),
        account?.name || 'Uncategorized',
        invoice.extractedData.amount.toFixed(2),
        invoice.extractedData.taxAmount ? 'Tax' : ''
      ];
    });

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    return csvContent;
  };

  const handleExport = () => {
    let content = '';
    let filename = '';
    
    if (exportFormat === 'csv') {
      content = generateCSV();
      filename = `invoices_export_${new Date().toISOString().split('T')[0]}.csv`;
    } else if (exportFormat === 'quickbooks') {
      content = generateQuickBooksFormat();
      filename = `invoices_quickbooks_${new Date().toISOString().split('T')[0]}.csv`;
    }

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const resetFilters = () => {
    setDateRange({ start: '', end: '' });
    setSelectedCategory('');
    setMinAmount('');
    setMaxAmount('');
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Export Data</h1>
        <p className="text-gray-600">
          Filter and export your processed invoices for accounting software or analysis
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Filters */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
              <button
                onClick={resetFilters}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Reset
              </button>
            </div>

            <div className="space-y-4">
              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Range
                </label>
                <div className="space-y-2">
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Start date"
                  />
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="End date"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Categories</option>
                  {chartOfAccounts.map(account => (
                    <option key={account.code} value={account.code}>
                      {account.code} - {account.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount Range
                </label>
                <div className="space-y-2">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Min amount"
                    value={minAmount}
                    onChange={(e) => setMinAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Max amount"
                    value={maxAmount}
                    onChange={(e) => setMaxAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Export Format */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Export Format
                </label>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="csv">Standard CSV</option>
                  <option value="quickbooks">QuickBooks CSV</option>
                </select>
              </div>
            </div>

            {/* Export Summary */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Export Summary</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Invoices:</span>
                  <span className="font-medium">{filteredInvoices.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Value:</span>
                  <span className="font-medium">${totalValue.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Export Button */}
            <button
              onClick={handleExport}
              disabled={filteredInvoices.length === 0}
              className="w-full mt-4 flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export {filteredInvoices.length} Invoice{filteredInvoices.length !== 1 ? 's' : ''}</span>
            </button>
          </div>
        </div>

        {/* Invoice List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Filtered Results ({filteredInvoices.length})
                </h2>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Filter className="w-4 h-4" />
                  <span>Total: ${totalValue.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {filteredInvoices.length > 0 ? (
                <div className="divide-y divide-gray-200">
                  {filteredInvoices.map((invoice) => {
                    const account = chartOfAccounts.find(acc => 
                      acc.code === (invoice.assignedAccount || invoice.extractedData.suggestedCategory)
                    );
                    
                    return (
                      <div key={invoice.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                              <FileText className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{invoice.extractedData.vendor}</p>
                              <div className="flex items-center space-x-2 text-sm text-gray-500">
                                <Calendar className="w-3 h-3" />
                                <span>{new Date(invoice.extractedData.date).toLocaleDateString()}</span>
                                {account && (
                                  <>
                                    <span>•</span>
                                    <span>{account.name}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              ${invoice.extractedData.amount.toFixed(2)}
                            </p>
                            <div className="flex items-center text-sm text-green-600">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              <span>Processed</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">No invoices match your filters</p>
                  <p className="text-sm text-gray-500">Try adjusting your filter criteria</p>
                </div>
              )}
            </div>
          </div>

          {/* Export Formats Info */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-900 mb-2">Export Formats</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li><strong>Standard CSV:</strong> Complete data export with all fields for analysis</li>
              <li><strong>QuickBooks CSV:</strong> Optimized format for direct import into QuickBooks</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};