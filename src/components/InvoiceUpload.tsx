import React, { useCallback, useState } from 'react';
import { Upload, FileText, Image, AlertCircle, CheckCircle, Loader } from 'lucide-react';

interface InvoiceUploadProps {
  onFileUpload: (files: File[]) => void;
  isProcessing?: boolean;
}

export const InvoiceUpload: React.FC<InvoiceUploadProps> = ({ onFileUpload, isProcessing = false }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type === 'application/pdf' || 
      file.type.startsWith('image/')
    );
    
    if (files.length > 0) {
      setUploadedFiles(files);
    }
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setUploadedFiles(files);
    }
  }, []);

  const handleProcessFiles = async () => {
    if (uploadedFiles.length === 0) return;
    
    // Simulate upload progress
    uploadedFiles.forEach((file, index) => {
      const fileKey = `${file.name}-${index}`;
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
        }
        setUploadProgress(prev => ({ ...prev, [fileKey]: progress }));
      }, 200);
    });

    try {
      await onFileUpload(uploadedFiles);
    } finally {
      setUploadedFiles([]);
      setUploadProgress({});
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(files => files.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return Math.round(bytes / (1024 * 1024)) + ' MB';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Invoices</h1>
        <p className="text-gray-600">
          Drag and drop your PDF or image files below, or click to browse. 
          Our AI will extract data and suggest categorizations automatically.
        </p>
      </div>

      {/* Upload Zone */}
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
          isDragOver
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400 bg-white'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          multiple
          accept=".pdf,image/*"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <Upload className="w-8 h-8 text-blue-600" />
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Drop files here or click to browse
            </h3>
            <p className="text-sm text-gray-500">
              Support for PDF, JPG, PNG up to 10MB each
            </p>
          </div>
        </div>
      </div>

      {/* File List */}
      {uploadedFiles.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Selected Files ({uploadedFiles.length})
          </h3>
          
          <div className="space-y-3">
            {uploadedFiles.map((file, index) => {
              const isImage = file.type.startsWith('image/');
              const isPDF = file.type === 'application/pdf';
              const fileKey = `${file.name}-${index}`;
              const progress = uploadProgress[fileKey] || 0;
              
              return (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      {isImage ? (
                        <Image className="w-5 h-5 text-gray-600" />
                      ) : isPDF ? (
                        <FileText className="w-5 h-5 text-red-600" />
                      ) : (
                        <FileText className="w-5 h-5 text-gray-600" />
                      )}
                    </div>
                    
                    <div>
                      <p className="font-medium text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                      {progress > 0 && progress < 100 && (
                        <div className="mt-1">
                          <div className="w-32 bg-gray-200 rounded-full h-1">
                            <div 
                              className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {progress === 100 ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : progress > 0 ? (
                      <Loader className="w-5 h-5 animate-spin text-blue-600" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                    <button
                      onClick={() => removeFile(index)}
                      disabled={isProcessing}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleProcessFiles}
              disabled={isProcessing}
              className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessing ? (
                <Loader className="w-5 h-5 animate-spin" />
              ) : (
                <CheckCircle className="w-5 h-5" />
              )}
              <span>
                {isProcessing ? 'Processing...' : `Process ${uploadedFiles.length} File${uploadedFiles.length > 1 ? 's' : ''}`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Real-time Processing Stats */}
      {isProcessing && (
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Loader className="w-5 h-5 animate-spin text-blue-600" />
            <h3 className="font-medium text-blue-900">Processing Your Invoices</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <p className="text-blue-600 font-semibold">OCR Extraction</p>
              <p className="text-blue-800">Analyzing document structure</p>
            </div>
            <div className="text-center">
              <p className="text-blue-600 font-semibold">Data Validation</p>
              <p className="text-blue-800">Verifying extracted information</p>
            </div>
            <div className="text-center">
              <p className="text-blue-600 font-semibold">Smart Categorization</p>
              <p className="text-blue-800">Suggesting account categories</p>
            </div>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900 mb-2">Processing Tips</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Ensure text is clear and readable for best OCR accuracy</li>
              <li>• PDFs generally provide better extraction results than images</li>
              <li>• The system learns from your corrections to improve future suggestions</li>
              <li>• Multiple pages are supported for complex invoices</li>
              <li>• Try the sample generator to test different invoice formats</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};