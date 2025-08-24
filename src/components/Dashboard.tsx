import React, { useEffect, useState } from 'react';
import { 
  Upload, 
  FileText, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  DollarSign,
  Calendar,
  BarChart3,
  Download,
  AlertCircle,
    X 
} from 'lucide-react';
import { Invoice, ProcessingStats } from '../types/invoice';
import { chartOfAccounts } from '../data/chartOfAccounts';

interface DashboardProps {
  invoices: Invoice[];
  stats: ProcessingStats;
  onUploadClick: () => void;
  onExportClick: () => void;
  onDeleteInvoice: (invoiceId: string) => void;
  onBulkDelete: (invoiceIds: string[]) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  invoices,
  stats,
  onUploadClick,
  onExportClick,
  onDeleteInvoice,
  onBulkDelete
}) => {
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'vendor'>('date');
  const [filterCategory, setFilterCategory] = useState<string>('');

  const processedInvoices = invoices.filter(inv => inv.processed);
  
  // Filter and sort invoices
  let filteredInvoices = processedInvoices;
  if (filterCategory) {
    filteredInvoices = processedInvoices.filter(inv => 
      (inv.assignedAccount || inv.extractedData.suggestedCategory) === filterCategory
    );
  }
  
  const sortedInvoices = [...filteredInvoices].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(b.extractedData.date).getTime() - new Date(a.extractedData.date).getTime();
      case 'amount':
        return b.extractedData.amount - a.extractedData.amount;
      case 'vendor':
        return a.extractedData.vendor.localeCompare(b.extractedData.vendor);
      default:
        return 0;
    }
  });
  
  const recentInvoices = sortedInvoices.slice(0, 10);
  
  // Calculate category breakdown
  const categoryBreakdown = processedInvoices.reduce((acc, invoice) => {
    const accountCode = invoice.assignedAccount || invoice.extractedData.suggestedCategory;
    if (accountCode) {
      const account = chartOfAccounts.find(acc => acc.code === accountCode);
      if (account) {
        acc[account.name] = (acc[account.name] || 0) + invoice.extractedData.amount;
      }
    }
    return acc;
  }, {} as Record<string, number>);

  const totalAmount = processedInvoices.reduce((sum, inv) => sum + inv.extractedData.amount, 0);
  const avgProcessingTime = processedInvoices.length > 0 ? stats.timeSaved / processedInvoices.length : 0;

  const handleSelectInvoice = (invoiceId: string) => {
    setSelectedInvoices(prev => 
      prev.includes(invoiceId) 
        ? prev.filter(id => id !== invoiceId)
        : [...prev, invoiceId]
    );
  };

  const handleSelectAll = () => {
    if (selectedInvoices.length === recentInvoices.length) {
      setSelectedInvoices([]);
    } else {
      setSelectedInvoices(recentInvoices.map(inv => inv.id));
    }
  };

  const handleBulkDelete = () => {
    onBulkDelete(selectedInvoices);
    setSelectedInvoices([]);
    setShowBulkActions(false);
  };

  useEffect(() => {
    setShowBulkActions(selectedInvoices.length > 0);
  }, [selectedInvoices]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">
            Overview of your invoice processing activity and efficiency metrics
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          {showBulkActions && (
            <div className="flex items-center space-x-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <span className="text-sm text-red-700">{selectedInvoices.length} selected</span>
              <button
                onClick={handleBulkDelete}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Delete
              </button>
            </div>
          )}
          <button
            onClick={onExportClick}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Data</span>
          </button>
          <button
            onClick={onUploadClick}
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Invoice</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Processed</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalProcessed}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
            <span className="text-sm text-green-600 font-medium">
              {processedInvoices.length > 0 ? '100%' : '0%'} completion rate
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">${totalAmount.toFixed(0)}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <Calendar className="w-4 h-4 text-blue-600 mr-1" />
            <span className="text-sm text-blue-600 font-medium">
              This month
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Accuracy Rate</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {stats.totalProcessed > 0 
                  ? Math.round((stats.accurateExtractions / stats.totalProcessed) * 100)
                  : 0}%
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <BarChart3 className="w-4 h-4 text-green-600 mr-1" />
            <span className="text-sm text-green-600 font-medium">
              High confidence
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Time Saved</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {Math.round(stats.timeSaved)}m
              </p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <Clock className="w-4 h-4 text-amber-600 mr-1" />
            <span className="text-sm text-amber-600 font-medium">
              {avgProcessingTime.toFixed(1)}m avg per invoice
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Invoices */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Invoices</h2>
            <div className="flex items-center space-x-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'amount' | 'vendor')}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="date">Sort by Date</option>
                <option value="amount">Sort by Amount</option>
                <option value="vendor">Sort by Vendor</option>
              </select>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="">All Categories</option>
                {chartOfAccounts.map(account => (
                  <option key={account.code} value={account.code}>
                    {account.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {recentInvoices.length > 0 ? (
            <div className="space-y-2">
              {recentInvoices.length > 1 && (
                <div className="flex items-center space-x-2 pb-2 border-b border-gray-200">
                  <input
                    type="checkbox"
                    checked={selectedInvoices.length === recentInvoices.length}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">Select All</span>
                </div>
              )}
              {recentInvoices.map((invoice) => {
                const account = chartOfAccounts.find(acc => 
                  acc.code === (invoice.assignedAccount || invoice.extractedData.suggestedCategory)
                );
                
                return (
                  <div key={invoice.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedInvoices.includes(invoice.id)}
                        onChange={() => handleSelectInvoice(invoice.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{invoice.extractedData.vendor}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(invoice.extractedData.date).toLocaleDateString()}
                          {account && ` • ${account.name}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex items-center space-x-2">
                      <div>
                      <p className="font-semibold text-gray-900">
                        ${invoice.extractedData.amount.toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500">{invoice.fileName}</p>
                      </div>
                      <button
                        onClick={() => onDeleteInvoice(invoice.id)}
                        className="text-red-600 hover:text-red-700 p-1"
                        title="Delete invoice"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">No invoices processed yet</p>
              <button
                onClick={onUploadClick}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Upload your first invoice
              </button>
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Spending by Category</h2>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          
          {Object.keys(categoryBreakdown).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(categoryBreakdown)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 6)
                .map(([category, amount]) => {
                  const percentage = totalAmount > 0 ? (amount / totalAmount) * 100 : 0;
                  
                  return (
                    <div key={category}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">{category}</span>
                        <span className="text-sm font-semibold text-gray-900">${amount.toFixed(0)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{percentage.toFixed(1)}%</div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <div className="text-center py-8">
              <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No category data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-blue-900 mb-1">Ready to process more invoices?</h3>
            <p className="text-blue-700">
              Upload multiple files at once and let our AI handle the heavy lifting
            </p>
          </div>
          <div className="flex items-center space-x-3 mt-4 sm:mt-0">
            <div className="flex items-center text-sm text-blue-700">
              <CheckCircle className="w-4 h-4 mr-1" />
              <span>90%+ accuracy</span>
            </div>
            <button
              onClick={onUploadClick}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Upload Invoices
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};