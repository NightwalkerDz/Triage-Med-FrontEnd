import { TriageForm } from "@/components/TriageForm";

export default function NouveauTriagePage() {
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-900">Nouveau triage</h1>
      <p className="mb-6 text-slate-600">
        Saisissez les informations du patient et cochez les symptômes pour
        déterminer le niveau d&apos;urgence.
      </p>
      <TriageForm />
    </div>
  );
}
