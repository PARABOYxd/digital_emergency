export interface Feature {
  id: string;
  title: string;
  icon: string;
  color: string;
  route: string;
  premium: boolean;
  description: string;
}

export const FEATURES: Feature[] = [
  { 
    id: 'qr-id',
    title: 'My QR ID', 
    icon: 'QrCode', 
    color: '#457B9D', 
    route: 'MyQr', 
    premium: false,
    description: 'View and download your emergency QR card.'
  },
  { 
    id: 'emergency-call',
    title: 'Emergency Call', 
    icon: 'Phone', 
    color: '#2ecc71', 
    route: 'EmergencyCall', 
    premium: false,
    description: 'Instantly dial emergency services (112).'
  },
  { 
    id: 'scanner',
    title: 'Scanner', 
    icon: 'QrCode', 
    color: '#E63946', 
    route: 'Scanner', 
    premium: false,
    description: 'Scan other LifeQR IDs to help in an emergency.'
  },
  { 
    id: 'medical-info',
    title: 'Medical info', 
    icon: 'Stethoscope', 
    color: '#2A9D8F', 
    route: 'MedicalInfo', 
    premium: false,
    description: 'Keep your vital medical data updated.'
  },
  { 
    id: 'contacts',
    title: 'Contacts', 
    icon: 'Users', 
    color: '#F4A261', 
    route: 'Contacts', 
    premium: false,
    description: 'Manage people to be notified in emergency.'
  },
  { 
    id: 'live-location',
    title: 'Live Location', 
    icon: 'MapPin', 
    color: '#3498db', 
    route: 'LiveLocation', 
    premium: true,
    description: 'Share your real-time location with family.'
  },
  { 
    id: 'accident-alert',
    title: 'Accident Alert', 
    icon: 'ShieldAlert', 
    color: '#e67e22', 
    route: 'AccidentDetection', 
    premium: true,
    description: 'Detect crashes and falls automatically.'
  },
  { 
    id: 'documents',
    title: 'Documents', 
    icon: 'FileText', 
    color: '#9b59b6', 
    route: 'Documents', 
    premium: true,
    description: 'Store reports and insurance docs safely.'
  },
  { 
    id: 'settings',
    title: 'Settings', 
    icon: 'Settings', 
    color: '#6C757D', 
    route: 'Settings', 
    premium: false,
    description: 'Configure your app preferences.'
  },
];
