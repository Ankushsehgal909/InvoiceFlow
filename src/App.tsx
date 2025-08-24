import React, { useState, useEffect } from 'react';
import { FileText, Upload, DollarSign, TrendingUp, CheckCircle, AlertCircle, Bell } from 'lucide-react';
import { InvoiceUpload } from './components/InvoiceUpload';
import { InvoiceReview } from './components/InvoiceReview';
import { Dashboard } from './components/Dashboard';
import { ExportData } from './components/ExportData';
import { SamplePDFGenerator } from './components/SamplePDFGenerator';
import { Invoice, ChartOfAccount, ProcessingStats } from './types/invoice';
import { chartOfAccounts } from './data/chartOfAccounts';
import { sampleInvoices } from './data/sampleInvoices';
import { mockOCRExtraction } from './utils/ocrService';
import { InvoiceStorage } from './utils/storage';

type View = 'dashboard' | 'upload' | 'review' | 'export' | 'samples';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [currentInvoice, setCurrentInvoice] = useState<Invoice | null>(null);
  const [notifications, setNotifications] = useState<Array<{id: string, message: string, type: 'success' | 'error' | 'info'}>>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStats, setProcessingStats] = useState<ProcessingStats>({
    totalProcessed: 0,
    accurateExtractions: 0,
    correctCategorizations: 0,
    timeSaved: 0
  });

  // Add notification function
  const addNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  // Load data on startup
  useEffect(() => {
    const savedInvoices = InvoiceStorage.getInvoices();
    if (savedInvoices.length === 0) {
      // Load sample data on first run
      const sampleData = sampleInvoices.map(invoice => ({
        ...invoice,
        processed: true,
        reviewedAt: new Date()
      }));
      InvoiceStorage.saveInvoices(sampleData);
      setInvoices(sampleData);
      addNotification('Welcome! Sample invoices loaded to get you started.', 'info');
    } else {
      setInvoices(savedInvoices);
    }
  }, []);

  // Update stats when invoices change
  useEffect(() => {
    const processed = invoices.filter(inv => inv.processed);
    const stats = {
      totalProcessed: processed.length,
      accurateExtractions: processed.filter(inv => inv.extractionAccuracy && inv.extractionAccuracy > 0.8).length,
      correctCategorizations: processed.filter(inv => inv.categorySuggestionAccuracy && inv.categorySuggestionAccuracy > 0.8).length,
      timeSaved: processed.length * 4.5 // 4.5 minutes saved per invoice
    };
    setProcessingStats(stats);
  }, [invoices]);

  const handleFileUpload = async (files: File[]) => {
    setIsProcessing(true);
    setCurrentView('review');
    addNotification(`Processing ${files.length} file${files.length > 1 ? 's' : ''}...`, 'info');
    
    for (const file of files) {
      try {
        const extractedData = await mockOCRExtraction(file);
        const newInvoice: Invoice = {
          id: `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          fileName: file.name,
          fileSize: file.size,
          uploadedAt: new Date(),
          extractedData,
          processed: false,
          extractionAccuracy: extractedData.confidence || 0.85,
          categorySuggestionAccuracy: extractedData.suggestedCategory ? 0.8 : 0
        };
        
        setCurrentInvoice(newInvoice);
        addNotification(`Successfully extracted data from ${file.name}`, 'success');
      } catch (error) {
        console.error('Error processing file:', error);
        addNotification(`Failed to process ${file.name}`, 'error');
      }
    }
    setIsProcessing(false);
  };

  const handleInvoiceReview = (invoice: Invoice) => {
    const updatedInvoice = {
      ...invoice,
      processed: true,
      reviewedAt: new Date()
    };

    const existingIndex = invoices.findIndex(inv => inv.id === invoice.id);
    let updatedInvoices;
    
    if (existingIndex >= 0) {
      updatedInvoices = [...invoices];
      updatedInvoices[existingIndex] = updatedInvoice;
    } else {
      updatedInvoices = [...invoices, updatedInvoice];
    }

    setInvoices(updatedInvoices);
    InvoiceStorage.saveInvoices(updatedInvoices);
    setCurrentInvoice(null);
    setCurrentView('dashboard');
    addNotification('Invoice saved successfully!', 'success');
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    const updatedInvoices = invoices.filter(inv => inv.id !== invoiceId);
    setInvoices(updatedInvoices);
    InvoiceStorage.saveInvoices(updatedInvoices);
    addNotification('Invoice deleted', 'info');
  };

  const handleBulkDelete = (invoiceIds: string[]) => {
    const updatedInvoices = invoices.filter(inv => !invoiceIds.includes(inv.id));
    setInvoices(updatedInvoices);
    InvoiceStorage.saveInvoices(updatedInvoices);
    addNotification(`${invoiceIds.length} invoices deleted`, 'info');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'upload', label: 'Upload', icon: Upload },
    { id: 'export', label: 'Export', icon: FileText },
    { id: 'samples', label: 'Samples', icon: FileText }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`px-4 py-3 rounded-lg shadow-lg border max-w-sm transform transition-all duration-300 ${
              notification.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800'
                : notification.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Bell className="w-4 h-4" />
              <p className="text-sm font-medium">{notification.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">InvoiceFlow</h1>
                <p className="text-xs text-gray-500">Smart Invoice Management</p>
              </div>
            </div>

            <nav className="hidden md:flex space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id as View)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      currentView === item.id
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center space-x-4">
              {isProcessing && (
                <div className="flex items-center space-x-2 text-blue-600">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm font-medium">Processing...</span>
                </div>
              )}
              <div className="hidden sm:flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>{processingStats.totalProcessed} processed</span>
                </div>
                <div className="flex items-center space-x-1">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>{Math.round(processingStats.timeSaved)}m saved</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <nav className="md:hidden bg-white border-b border-gray-200">
        <div className="flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as View)}
                className={`flex-1 flex flex-col items-center py-3 text-xs font-medium transition-colors ${
                  currentView === item.id
                    ? 'text-blue-700 bg-blue-50'
                    : 'text-gray-600'
                }`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'dashboard' && (
          <Dashboard 
            invoices={invoices} 
            stats={processingStats}
            onUploadClick={() => setCurrentView('upload')}
            onExportClick={() => setCurrentView('export')}
            onDeleteInvoice={handleDeleteInvoice}
            onBulkDelete={handleBulkDelete}
          />
        )}
        
        {currentView === 'upload' && (
          <InvoiceUpload 
            onFileUpload={handleFileUpload} 
            isProcessing={isProcessing}
          />
        )}
        
        {currentView === 'review' && currentInvoice && (
          <InvoiceReview 
            invoice={currentInvoice}
            chartOfAccounts={chartOfAccounts}
            onSave={handleInvoiceReview}
            onCancel={() => {
              setCurrentInvoice(null);
              setCurrentView('dashboard');
            }}
          />
        )}
        
        {currentView === 'export' && (
          <ExportData invoices={invoices.filter(inv => inv.processed)} />
        )}
        
        {currentView === 'samples' && (
          <SamplePDFGenerator onGenerateSample={(file) => handleFileUpload([file])} />
        )}
      </main>
    </div>
  );
} 

export default App;