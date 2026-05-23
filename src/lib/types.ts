export type UserRole = "admin" | "staff";

export type UrgencyTheme =
  | "red"
  | "orange"
  | "emerald"
  | "blue"
  | "purple"
  | "slate";

export interface UrgencyLevel {
  id: number;
  code: string;
  label: string;
  priority: number;
  emoji: string;
  theme: UrgencyTheme;
  regle_appliquee: string | null;
  actif: boolean;
  sort_order: number;
  symptoms_count?: number;
}

export type SymptomCatalog = Record<string, Record<string, string>>;

export interface TriageConfig {
  levels: UrgencyLevel[];
  catalog: SymptomCatalog;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface EvaluationResult {
  niveau_urgence: string;
  niveau_urgence_libelle: string;
  symptomes_declencheurs: Record<string, string>;
  regle_appliquee: string;
}

export interface Medecin {
  id: number;
  nom: string;
  prenom: string;
  nom_complet: string;
  specialite: string;
  email: string | null;
  telephone: string | null;
  actif: boolean;
  created_at?: string;
}

export interface MedecinFormData {
  nom: string;
  prenom: string;
  specialite: string;
  email: string;
  telephone: string;
  actif?: boolean;
}

export interface DashboardStats {
  total_patients: number;
  patients_aujourdhui: number;
  total_medecins: number;
  urgence_counts: Record<string, number>;
}

export interface DashboardRecentPatient {
  id: number;
  nom: string;
  prenom: string;
  niveau_urgence: string;
  niveau_urgence_libelle: string;
  heure_arrivee: string;
  medecin: string | null;
}

export interface DashboardData {
  stats: DashboardStats;
  urgency_levels: UrgencyLevel[];
  recent_patients: DashboardRecentPatient[];
}

export interface PatientFormData {
  nom: string;
  prenom: string;
  age: number;
  sexe: "M" | "F";
  telephone: string;
  antecedents_medicaux: string;
  medecin_traitant: string;
  medecin_id: number | null;
}

export interface PatientListItem {
  id: number;
  nom: string;
  prenom: string;
  age: number;
  sexe: "M" | "F";
  niveau_urgence: string;
  niveau_urgence_libelle: string;
  heure_arrivee: string;
  created_at: string;
}

export interface PatientDetail {
  id: number;
  nom: string;
  prenom: string;
  age: number;
  sexe: "M" | "F";
  telephone: string | null;
  antecedents_medicaux: string | null;
  medecin_traitant: string | null;
  medecin_id: number | null;
  medecin: {
    id: number;
    nom_complet: string;
    specialite: string;
  } | null;
  created_at: string;
  triage: {
    id: number;
    symptomes: string[];
    symptomes_libelles: Record<string, string>;
    niveau_urgence: string;
    niveau_urgence_libelle: string;
    symptomes_declencheurs: Record<string, string>;
    regle_appliquee: string;
    created_at: string;
  };
}

export interface SymptomAdmin {
  id: number;
  code: string;
  label: string;
  urgency_level_id: number;
  urgency_level: {
    id: number;
    code: string;
    label: string;
  } | null;
  actif: boolean;
  sort_order: number;
}

export interface UrgencyLevelFormData {
  code: string;
  label: string;
  priority: number;
  emoji: string;
  theme: UrgencyTheme;
  regle_appliquee: string;
  actif?: boolean;
  sort_order?: number;
}

export interface SymptomFormData {
  code: string;
  label: string;
  urgency_level_id: number;
  actif?: boolean;
  sort_order?: number;
}
