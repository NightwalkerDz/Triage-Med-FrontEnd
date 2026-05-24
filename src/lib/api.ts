import axios from "axios";
import { clearAuth, getToken } from "./auth-storage";
import type {
  AuthUser,
  DashboardData,
  EvaluationResult,
  Medecin,
  MedecinFormData,
  PatientDetail,
  PatientFormData,
  PatientListItem,
  SymptomAdmin,
  SymptomFormData,
  TriageConfig,
  UrgencyLevel,
  UrgencyLevelFormData,
} from "./types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const isAuthRoute =
    config.url === "/login" || config.url?.endsWith("/login");
  if (!isAuthRoute) {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isLoginRoute = error.config?.url?.includes("/login");
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      !isLoginRoute
    ) {
      clearAuth();
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export async function login(
  identifiant: string,
  password: string
): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>("/login", {
    identifiant,
    password,
  });
  return data;
}

export async function logout(): Promise<void> {
  await api.post("/logout");
}

export async function fetchMe(): Promise<AuthUser> {
  const { data } = await api.get<AuthUser>("/me");
  return data;
}

export async function fetchDashboard(): Promise<DashboardData> {
  const { data } = await api.get<DashboardData>("/dashboard");
  return data;
}

export async function fetchMedecins(actifOnly = true): Promise<Medecin[]> {
  const { data } = await api.get<Medecin[]>("/medecins", {
    params: { actif_only: actifOnly },
  });
  return data;
}

export async function createMedecin(form: MedecinFormData): Promise<Medecin> {
  const { data } = await api.post<Medecin>("/medecins", form);
  return data;
}

export async function updateMedecin(
  id: number,
  form: Partial<MedecinFormData>
): Promise<Medecin> {
  const { data } = await api.put<Medecin>(`/medecins/${id}`, form);
  return data;
}

export async function deactivateMedecin(id: number): Promise<void> {
  await api.delete(`/medecins/${id}`);
}

export async function fetchTriageConfig(): Promise<TriageConfig> {
  const { data } = await api.get<TriageConfig>("/symptoms");
  return data;
}

export async function deletePatient(id: number): Promise<void> {
  await api.delete(`/patients/${id}`);
}

export async function deleteTriage(id: number): Promise<void> {
  await api.delete(`/triage/${id}`);
}

export async function evaluerTriage(
  symptomes: string[]
): Promise<EvaluationResult> {
  const { data } = await api.post<EvaluationResult>("/triage/evaluer", {
    symptomes,
  });
  return data;
}

export async function createPatient(
  patient: PatientFormData,
  symptomes: string[],
  niveau_urgence: string
): Promise<PatientDetail> {
  const { data } = await api.post<PatientDetail>("/patients", {
    ...patient,
    symptomes,
    niveau_urgence,
  });
  return data;
}

export async function fetchPatients(
  niveau_urgence?: string
): Promise<PatientListItem[]> {
  const { data } = await api.get<PatientListItem[]>("/patients", {
    params: niveau_urgence ? { niveau_urgence } : undefined,
  });
  return data;
}

export async function fetchPatient(id: string): Promise<PatientDetail> {
  const { data } = await api.get<PatientDetail>(`/patients/${id}`);
  return data;
}

export async function fetchAdminUrgencyLevels(): Promise<UrgencyLevel[]> {
  const { data } = await api.get<UrgencyLevel[]>("/admin/urgency-levels");
  return data;
}

export async function createUrgencyLevel(
  form: UrgencyLevelFormData
): Promise<UrgencyLevel> {
  const { data } = await api.post<UrgencyLevel>("/admin/urgency-levels", form);
  return data;
}

export async function updateUrgencyLevel(
  id: number,
  form: Partial<UrgencyLevelFormData>
): Promise<UrgencyLevel> {
  const { data } = await api.put<UrgencyLevel>(
    `/admin/urgency-levels/${id}`,
    form
  );
  return data;
}

export async function deleteUrgencyLevel(id: number): Promise<void> {
  await api.delete(`/admin/urgency-levels/${id}`);
}

export async function fetchAdminSymptoms(): Promise<SymptomAdmin[]> {
  const { data } = await api.get<SymptomAdmin[]>("/admin/symptoms");
  return data;
}

export async function createSymptom(
  form: SymptomFormData
): Promise<SymptomAdmin> {
  const { data } = await api.post<SymptomAdmin>("/admin/symptoms", form);
  return data;
}

export async function updateSymptom(
  id: number,
  form: Partial<SymptomFormData>
): Promise<SymptomAdmin> {
  const { data } = await api.put<SymptomAdmin>(`/admin/symptoms/${id}`, form);
  return data;
}

export async function deleteSymptom(id: number): Promise<void> {
  await api.delete(`/admin/symptoms/${id}`);
}
