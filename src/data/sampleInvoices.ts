import { Invoice } from '../types/invoice';

export const sampleInvoices: Invoice[] = [
  {
    id: 'sample_1',
    fileName: 'amazon_office_supplies.pdf',
    fileSize: 245760,
    uploadedAt: new Date('2024-03-15T10:30:00'),
    extractedData: {
      vendor: 'Amazon.com',
      date: '2024-03-15',
      amount: 100.42,
      currency: 'USD',
      invoiceNumber: '111-7654321-9876543',
      taxAmount: 7.44,
      confidence: 0.95,
      suggestedCategory: '5010',
      items: [
        {
          description: 'HP Ink Cartridge (2-pack)',
          quantity: 1,
          unitPrice: 67.99,
          total: 67.99
        },
        {
          description: 'Wireless Mouse',
          quantity: 1,
          unitPrice: 24.99,
          total: 24.99
        }
      ]
    },
    processed: false,
    extractionAccuracy: 0.95,
    categorySuggestionAccuracy: 0.9
  },
  {
    id: 'sample_2',
    fileName: 'blue_door_bistro.jpg',
    fileSize: 189440,
    uploadedAt: new Date('2024-03-14T12:15:00'),
    extractedData: {
      vendor: 'The Blue Door Bistro',
      date: '2024-03-14',
      amount: 87.04,
      currency: 'USD',
      confidence: 0.88,
      suggestedCategory: '5050',
      notes: 'Client Lunch - Johnson Account',
      items: [
        {
          description: 'Salmon Entree',
          quantity: 1,
          unitPrice: 32.00,
          total: 32.00
        },
        {
          description: 'Chicken Pasta',
          quantity: 1,
          unitPrice: 28.00,
          total: 28.00
        },
        {
          description: 'Coffee',
          quantity: 2,
          unitPrice: 4.00,
          total: 8.00
        }
      ]
    },
    processed: false,
    extractionAccuracy: 0.88,
    categorySuggestionAccuracy: 0.85
  },
  {
    id: 'sample_3',
    fileName: 'uber_ride.png',
    fileSize: 156320,
    uploadedAt: new Date('2024-03-13T14:45:00'),
    extractedData: {
      vendor: 'Uber',
      date: '2024-03-13',
      amount: 24.67,
      currency: 'USD',
      confidence: 0.92,
      suggestedCategory: '5040',
      notes: 'Trip to client meeting downtown',
      items: [
        {
          description: 'UberX ride',
          quantity: 1,
          unitPrice: 24.67,
          total: 24.67
        }
      ]
    },
    processed: false,
    extractionAccuracy: 0.92,
    categorySuggestionAccuracy: 0.95
  },
  {
    id: 'sample_4',
    fileName: 'adobe_creative_suite.pdf',
    fileSize: 98304,
    uploadedAt: new Date('2024-03-01T09:00:00'),
    extractedData: {
      vendor: 'Adobe Systems',
      date: '2024-03-01',
      amount: 52.99,
      currency: 'USD',
      confidence: 0.97,
      suggestedCategory: '5020',
      invoiceNumber: 'INV-2024-03-001',
      items: [
        {
          description: 'Creative Cloud All Apps (Monthly)',
          quantity: 1,
          unitPrice: 52.99,
          total: 52.99
        }
      ]
    },
    processed: false,
    extractionAccuracy: 0.97,
    categorySuggestionAccuracy: 0.98
  },
  {
    id: 'sample_5',
    fileName: 'staples_supplies.pdf',
    fileSize: 134217,
    uploadedAt: new Date('2024-02-28T16:20:00'),
    extractedData: {
      vendor: 'Staples Inc.',
      date: '2024-02-28',
      amount: 156.78,
      currency: 'USD',
      confidence: 0.91,
      suggestedCategory: '5010',
      taxAmount: 12.54,
      items: [
        {
          description: 'Copy Paper (5 reams)',
          quantity: 5,
          unitPrice: 8.99,
          total: 44.95
        },
        {
          description: 'Desk Organizer Set',
          quantity: 2,
          unitPrice: 24.99,
          total: 49.98
        },
        {
          description: 'Whiteboard Markers (12-pack)',
          quantity: 4,
          unitPrice: 12.99,
          total: 51.96
        }
      ]
    },
    processed: false,
    extractionAccuracy: 0.91,
    categorySuggestionAccuracy: 0.87
  }
];