export interface DocumentItem {
  id: string;
  name: string;
  client: string;
  type: string;
  status: 'Revisando' | 'Listo' | 'Procesando' | 'Firmado';
  date: string;
}

export interface InsightItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  severity: 'high' | 'medium' | 'low';
}

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  actionType: 'upload' | 'create' | 'analyze' | 'review';
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export type ViewState = 'dashboard' | 'research' | 'drafting' | 'analysis' | 'settings' | 'analytics' | 'intelligence' | 'cases' | 'litigation';

export interface TrustedResource {
  id: string;
  name: string;
  url: string;
  type: 'code' | 'website' | 'file';
}

export interface UserProfile {
  name: string;
  firmName: string;
  title: string; // e.g. Dr., Lic., Abg.
  licenseNumber: string; // Matrícula Profesional
  legalMailbox: string; // Casillero Judicial
  avatarUrl: string; // Base64 or URL
}

export interface UserSettings {
  jurisdiction: string;
  customSystemPrompt: string;
  trustedResources: TrustedResource[];
  profile: UserProfile;
}

export interface Case {
  id: string;
  title: string;
  client: string;
  area: string;
  status: 'Activo' | 'En Pausa' | 'Cerrado';
  lastUpdate: string;
  deadline: string;
}