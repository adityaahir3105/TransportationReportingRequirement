export interface FieldDef {
  name: string;
  type: string;
  description: string;
  simpleDescription: string;
  required: boolean;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
  fkRef?: string;
  enumValues?: string[];
  defaultValue?: string;
}

export interface EntityDef {
  id: string;
  name: string;
  displayName: string;
  simpleDisplayName: string;
  category: "master" | "transactional" | "generated" | "system";
  description: string;
  simpleDescription: string;
  icon: string;
  fields: FieldDef[];
  questions: string[];
}

export { entitiesList as entities } from "./entitiesList.ts";

export const categoryLabels: Record<string, { label: string; simpleLabel: string; color: string; bg: string }> = {
  master: { label: "Master Data", simpleLabel: "Basic Setup", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  transactional: { label: "Transactional", simpleLabel: "Daily Work", color: "text-green-700", bg: "bg-green-50 border-green-200" },
  generated: { label: "Generated", simpleLabel: "Auto Reports", color: "text-purple-700", bg: "bg-purple-50 border-purple-200" },
  system: { label: "System", simpleLabel: "App Records", color: "text-slate-700", bg: "bg-slate-50 border-slate-200" },
};