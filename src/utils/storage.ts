import { Invoice } from '../types/invoice';

export class InvoiceStorage {
  private static STORAGE_KEY = 'invoiceflow_data';

  static saveInvoices(invoices: Invoice[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(invoices));
    } catch (error) {
      console.error('Error saving invoices:', error);
    }
  }

  static getInvoices(): Invoice[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];
      
      const invoices = JSON.parse(data);
      
      // Convert date strings back to Date objects
      return invoices.map((invoice: any) => ({
        ...invoice,
        uploadedAt: new Date(invoice.uploadedAt),
        reviewedAt: invoice.reviewedAt ? new Date(invoice.reviewedAt) : undefined,
        userCorrections: invoice.userCorrections?.map((correction: any) => ({
          ...correction,
          timestamp: new Date(correction.timestamp)
        })) || []
      }));
    } catch (error) {
      console.error('Error loading invoices:', error);
      return [];
    }
  }

  static clearAll(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing invoices:', error);
    }
  }
}