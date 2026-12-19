import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Bug,
  CloudSun,
  FlaskConical,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Sprout,
  Trash2,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import {
  createKnowledgeRecord,
  deleteKnowledgeRecord,
  fetchCrops,
  fetchKnowledge,
  languageBadgeLabel,
  updateKnowledgeRecord,
} from '../services/api';
import { CropRecord, KnowledgeCategory, LanguageCode } from '../types';

interface FieldSpec {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'crop' | 'checkbox';
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
}

const TABS: Array<{
  id: KnowledgeCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'crop', label: 'Crops', icon: Sprout },
  { id: 'disease', label: 'Diseases & Symptoms', icon: Bug },
  { id: 'fertilizer', label: 'Fertilizers', icon: FlaskConical },
  { id: 'pest', label: 'Pests', icon: ShieldAlert },
  { id: 'weather', label: 'Weather Guidance', icon: CloudSun },
  { id: 'recommendation', label: 'Recommendations', icon: BookOpenCheck },
];

const LANG_OPTIONS = [
  { value: 'en', label: 'English (en)' },
  { value: 'hi', label: 'Hindi (hi)' },
  { value: 'mr', label: 'Marathi (mr)' },
];

const VERIFICATION_OPTIONS = [
  { value: 'needs_review', label: 'Needs Review' },
  { value: 'sample', label: 'Sample' },
  { value: 'verified', label: 'Verified' },
];

const FORM_SCHEMAS: Record<KnowledgeCategory, FieldSpec[]> = {
  crop: [
    { name: 'crop_name', label: 'Crop Name', type: 'text', required: true, placeholder: 'e.g., Onion' },
    { name: 'local_name_hi', label: 'Hindi Name', type: 'text', placeholder: 'e.g., प्याज' },
    { name: 'local_name_mr', label: 'Marathi Name', type: 'text', placeholder: 'e.g., कांदा' },
    { name: 'scientific_name', label: 'Scientific Name', type: 'text', placeholder: 'e.g., Allium cepa' },
    { name: 'season', label: 'Season', type: 'text', required: true, placeholder: 'e.g., Rabi / Kharif' },
    { name: 'soil_type', label: 'Soil Type', type: 'text', placeholder: 'Well-drained loamy soil' },
    { name: 'water_requirement', label: 'Water Requirement', type: 'text' },
    { name: 'growing_duration_days', label: 'Growing Duration', type: 'text', placeholder: '100-150 days' },
    { name: 'description', label: 'Description', type: 'textarea', required: true },
    { name: 'language_code', label: 'Record Language', type: 'select', options: LANG_OPTIONS },
    { name: 'verification_status', label: 'Verification Status', type: 'select', options: VERIFICATION_OPTIONS },
  ],
  disease: [
    { name: 'crop_id', label: 'Crop', type: 'crop' },
    { name: 'disease_name', label: 'Disease Name', type: 'text', required: true },
    {
      name: 'disease_type',
      label: 'Disease Type',
      type: 'select',
      options: [
        { value: 'fungal', label: 'Fungal' },
        { value: 'bacterial', label: 'Bacterial' },
        { value: 'viral', label: 'Viral' },
        { value: 'physiological', label: 'Physiological' },
        { value: 'nutrient_deficiency', label: 'Nutrient Deficiency' },
        { value: 'other', label: 'Other' },
      ],
    },
    {
      name: 'severity',
      label: 'Severity',
      type: 'select',
      options: [
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' },
      ],
    },
    { name: 'symptoms', label: 'Symptoms', type: 'textarea', required: true },
    { name: 'causes', label: 'Causes', type: 'textarea' },
    { name: 'prevention', label: 'Prevention', type: 'textarea' },
    {
      name: 'treatment_guidance',
      label: 'Safe Treatment Guidance (No unverified chemical doses)',
      type: 'textarea',
      required: true,
    },
    { name: 'expert_verification_required', label: 'Requires Expert / KVK Verification', type: 'checkbox' },
    { name: 'language_code', label: 'Record Language', type: 'select', options: LANG_OPTIONS },
    { name: 'verification_status', label: 'Verification Status', type: 'select', options: VERIFICATION_OPTIONS },
  ],
  fertilizer: [
    { name: 'crop_id', label: 'Crop', type: 'crop' },
    { name: 'fertilizer_name', label: 'Fertilizer Name', type: 'text', required: true },
    {
      name: 'fertilizer_type',
      label: 'Type',
      type: 'select',
      options: [
        { value: 'organic', label: 'Organic' },
        { value: 'bio', label: 'Bio-Fertilizer' },
        { value: 'mineral', label: 'Mineral' },
        { value: 'micronutrient', label: 'Micronutrient' },
        { value: 'soil_amendment', label: 'Soil Amendment' },
      ],
    },
    { name: 'primary_nutrients', label: 'Primary Nutrients', type: 'text', required: true, placeholder: 'e.g., N, P, K' },
    { name: 'application_stage', label: 'Application Stage', type: 'text' },
    { name: 'application_method', label: 'Application Method', type: 'textarea' },
    { name: 'safety_notes', label: 'Safety Notes', type: 'textarea' },
    { name: 'notes', label: 'Additional Notes', type: 'textarea' },
    { name: 'language_code', label: 'Record Language', type: 'select', options: LANG_OPTIONS },
    { name: 'verification_status', label: 'Verification Status', type: 'select', options: VERIFICATION_OPTIONS },
  ],
  pest: [
    { name: 'crop_id', label: 'Crop', type: 'crop' },
    { name: 'pest_name', label: 'Pest Name', type: 'text', required: true },
    { name: 'symptoms', label: 'Symptoms & Damage', type: 'textarea', required: true },
    { name: 'identification_notes', label: 'Identification Notes', type: 'textarea' },
    { name: 'cultural_control', label: 'Cultural Control', type: 'textarea' },
    { name: 'biological_control', label: 'Biological Control', type: 'textarea' },
    { name: 'monitoring_advice', label: 'Monitoring Advice', type: 'textarea' },
    { name: 'safety_warning', label: 'Safety Warning', type: 'textarea' },
    { name: 'language_code', label: 'Record Language', type: 'select', options: LANG_OPTIONS },
    { name: 'verification_status', label: 'Verification Status', type: 'select', options: VERIFICATION_OPTIONS },
  ],
  weather: [
    { name: 'crop_id', label: 'Crop', type: 'crop' },
    {
      name: 'condition_type',
      label: 'Weather Condition',
      type: 'select',
      options: [
        { value: 'heavy_rain', label: 'Heavy Rain' },
        { value: 'high_humidity', label: 'High Humidity' },
        { value: 'drought', label: 'Drought' },
        { value: 'heatwave', label: 'Heatwave' },
        { value: 'cold_wave', label: 'Cold Wave' },
        { value: 'frost', label: 'Frost' },
        { value: 'wind', label: 'Strong Wind' },
        { value: 'normal', label: 'Normal' },
      ],
    },
    { name: 'title', label: 'Advisory Title', type: 'text', required: true },
    { name: 'season', label: 'Season', type: 'text', placeholder: 'e.g., Kharif' },
    { name: 'advisory', label: 'Weather Advisory', type: 'textarea', required: true },
    { name: 'precautions', label: 'Precautions', type: 'textarea' },
    { name: 'language_code', label: 'Record Language', type: 'select', options: LANG_OPTIONS },
    { name: 'verification_status', label: 'Verification Status', type: 'select', options: VERIFICATION_OPTIONS },
  ],
  recommendation: [
    { name: 'crop_id', label: 'Crop', type: 'crop' },
    { name: 'problem_summary', label: 'Problem Summary', type: 'text', required: true },
    { name: 'recommendation_title', label: 'Recommendation Title', type: 'text', required: true },
    {
      name: 'category',
      label: 'Category',
      type: 'select',
      options: [
        { value: 'disease', label: 'Disease' },
        { value: 'pest', label: 'Pest' },
        { value: 'nutrient', label: 'Nutrient' },
        { value: 'irrigation', label: 'Irrigation' },
        { value: 'weather', label: 'Weather' },
        { value: 'soil', label: 'Soil' },
        { value: 'general', label: 'General' },
      ],
    },
    { name: 'recommendation_text', label: 'Recommendation Details', type: 'textarea', required: true },
    { name: 'confidence_note', label: 'Verification / Confidence Note', type: 'text' },
    { name: 'expert_consultation_required', label: 'Requires Expert Consultation', type: 'checkbox' },
    { name: 'language_code', label: 'Record Language', type: 'select', options: LANG_OPTIONS },
    { name: 'verification_status', label: 'Verification Status', type: 'select', options: VERIFICATION_OPTIONS },
  ],
};

function defaultValuesForCategory(category: KnowledgeCategory): Record<string, unknown> {
  const base: Record<string, unknown> = {
    language_code: 'en',
    verification_status: 'needs_review',
  };
  if (category === 'disease') {
    base.disease_type = 'fungal';
    base.severity = 'medium';
    base.expert_verification_required = true;
  } else if (category === 'fertilizer') {
    base.fertilizer_type = 'organic';
  } else if (category === 'weather') {
    base.condition_type = 'normal';
  } else if (category === 'recommendation') {
    base.category = 'general';
    base.expert_consultation_required = true;
  }
  return base;
}

function getRecordTitle(category: KnowledgeCategory, rec: Record<string, unknown>): string {
  switch (category) {
    case 'crop':
      return String(rec.crop_name || '');
    case 'disease':
      return String(rec.disease_name || '');
    case 'fertilizer':
      return String(rec.fertilizer_name || '');
    case 'pest':
      return String(rec.pest_name || '');
    case 'weather':
      return String(rec.title || '');
    case 'recommendation':
      return String(rec.recommendation_title || '');
  }
}

function getRecordSubtitle(category: KnowledgeCategory, rec: Record<string, unknown>): string {
  switch (category) {
    case 'crop':
      return String(rec.description || '');
    case 'disease':
      return String(rec.symptoms || '');
    case 'fertilizer':
      return `${String(rec.primary_nutrients || '')} — ${String(rec.application_stage || '')}`;
    case 'pest':
      return String(rec.symptoms || '');
    case 'weather':
      return String(rec.advisory || '');
    case 'recommendation':
      return String(rec.recommendation_text || '');
  }
}

export const KnowledgePage: React.FC = () => {
  const [category, setCategory] = useState<KnowledgeCategory>('disease');
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState<'' | LanguageCode>('');
  const [records, setRecords] = useState<Array<Record<string, unknown>>>([]);
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{ id: number; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, cropList] = await Promise.all([
        fetchKnowledge({
          category,
          search: search.trim() || undefined,
          language: langFilter || undefined,
        }),
        fetchCrops(),
      ]);
      setRecords(list);
      setCrops(cropList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load knowledge records.');
    } finally {
      setLoading(false);
    }
  }, [category, search, langFilter]);

  useEffect(() => {
    const timer = window.setTimeout(loadRecords, 180);
    return () => window.clearTimeout(timer);
  }, [loadRecords]);

  const openAddModal = () => {
    setEditingId(null);
    setFormValues(defaultValuesForCategory(category));
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (rec: Record<string, unknown>) => {
    setEditingId(Number(rec.id));
    const vals: Record<string, unknown> = { ...rec };
    if (category === 'disease') {
      vals.expert_verification_required = Boolean(rec.expert_verification_required);
    }
    if (category === 'recommendation') {
      vals.expert_consultation_required = Boolean(rec.expert_consultation_required);
    }
    setFormValues(vals);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      const schema = FORM_SCHEMAS[category];
      const payload: Record<string, unknown> = {};
      for (const field of schema) {
        const raw = formValues[field.name];
        if (field.type === 'crop') {
          payload[field.name] = raw ? Number(raw) : null;
        } else if (field.type === 'checkbox') {
          payload[field.name] = Boolean(raw);
        } else {
          payload[field.name] =
            raw === '' || raw === undefined ? (field.required ? '' : null) : String(raw).trim();
        }
      }

      if (editingId) {
        await updateKnowledgeRecord(editingId, { category, data: payload });
      } else {
        await createKnowledgeRecord({ category, data: payload });
      }
      setFormOpen(false);
      loadRecords();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save record via MCP database tool.'
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteKnowledgeRecord(deleteTarget.id, category);
      setDeleteTarget(null);
      loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete record.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const schemaFields = FORM_SCHEMAS[category];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Category Tabs (horizontal scroll on mobile, wrap on desktop) */}
      <div className="glass-card p-1.5 sm:p-2 flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 sm:gap-2 rounded-xl px-3 sm:px-3.5 py-2 text-xs font-medium whitespace-nowrap transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="glass-card p-3.5 sm:p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${category} records...`}
              className="glass-input pl-9"
            />
          </div>
          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value as '' | LanguageCode)}
            className="glass-input sm:w-44"
            aria-label="Filter by language"
          >
            <option value="">All Languages</option>
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="mr">मराठी (Marathi)</option>
          </select>
        </div>

        <button type="button" onClick={openAddModal} className="btn-primary w-full sm:w-auto shrink-0">
          <Plus className="h-4 w-4" />
          Add {TABS.find((t) => t.id === category)?.label.replace(/s$/, '')}
        </button>
      </div>

      {error && (
        <div className="glass-card flex items-center gap-2 border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Records List (Mobile cards + Desktop table) */}
      <div className="glass-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-5">
          <span className="text-xs font-semibold text-slate-700">
            {loading ? 'Loading records…' : `${records.length} record(s) found`}
          </span>
          <span className="hidden sm:inline text-[11px] text-slate-400">
            Writes execute through MCP validated tools
          </span>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {!loading && records.length === 0 && (
            <div className="px-4 py-10 text-center text-xs text-slate-400">
              No records match your search criteria.
            </div>
          )}
          {records.map((rec) => {
            const id = Number(rec.id);
            const title = getRecordTitle(category, rec);
            const subtitle = getRecordSubtitle(category, rec);
            const verStatus = String(rec.verification_status || 'sample');

            return (
              <div key={`m-${id}`} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-800 break-words">{title}</div>
                    <div className="mt-1 text-xs text-slate-500 line-clamp-2">{subtitle}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(rec)}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                      aria-label={`Edit ${title}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ id, title })}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                  {category !== 'crop' && (
                    <span className="rounded-lg bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                      {rec.crop_name ? String(rec.crop_name) : 'General'}
                    </span>
                  )}
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                    {languageBadgeLabel(String(rec.language_code || 'en'))}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold capitalize ${
                      verStatus === 'verified'
                        ? 'bg-emerald-100 text-emerald-800'
                        : verStatus === 'needs_review'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {verStatus.replace('_', ' ')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tablet & Desktop Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Title &amp; Details</th>
                {category !== 'crop' && <th className="px-4 py-3 font-semibold">Crop</th>}
                <th className="px-4 py-3 font-semibold">Language</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loading && records.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                    No records match your search criteria.
                  </td>
                </tr>
              )}
              {records.map((rec) => {
                const id = Number(rec.id);
                const title = getRecordTitle(category, rec);
                const subtitle = getRecordSubtitle(category, rec);
                const verStatus = String(rec.verification_status || 'sample');

                return (
                  <tr key={id} className="hover:bg-emerald-50/35 transition">
                    <td className="px-5 py-3.5 max-w-md">
                      <div className="font-semibold text-slate-800">{title}</div>
                      <div className="mt-0.5 text-[11.5px] text-slate-500 line-clamp-2">
                        {subtitle}
                      </div>
                    </td>
                    {category !== 'crop' && (
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          {rec.crop_name ? String(rec.crop_name) : 'General'}
                        </span>
                      </td>
                    )}
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-600 font-medium">
                      {languageBadgeLabel(String(rec.language_code || 'en'))}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize ${
                          verStatus === 'verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : verStatus === 'needs_review'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {verStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(rec)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 transition"
                          title="Edit record"
                          aria-label={`Edit ${title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id, title })}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                          title="Delete record"
                          aria-label={`Delete ${title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={`${editingId ? 'Edit' : 'Add'} ${TABS.find((t) => t.id === category)?.label.replace(/s$/, '')}`}
        subtitle="Validated via Zod inside the KrishiMitra MCP server before writing to MySQL."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {schemaFields.map((field) => {
              const isFull = field.type === 'textarea' || field.type === 'checkbox';
              return (
                <div key={field.name} className={isFull ? 'sm:col-span-2' : ''}>
                  {field.type === 'checkbox' ? (
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(formValues[field.name])}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            [field.name]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      {field.label}
                    </label>
                  ) : (
                    <>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {field.label}
                        {field.required && <span className="text-rose-500 ml-0.5">*</span>}
                      </label>

                      {field.type === 'textarea' ? (
                        <textarea
                          rows={3}
                          required={field.required}
                          value={String(formValues[field.name] ?? '')}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              [field.name]: e.target.value,
                            }))
                          }
                          placeholder={field.placeholder}
                          className="glass-input resize-y"
                        />
                      ) : field.type === 'select' ? (
                        <select
                          value={String(formValues[field.name] ?? field.options?.[0]?.value ?? '')}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              [field.name]: e.target.value,
                            }))
                          }
                          className="glass-input"
                        >
                          {field.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : field.type === 'crop' ? (
                        <select
                          value={formValues[field.name] ? String(formValues[field.name]) : ''}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              [field.name]: e.target.value ? Number(e.target.value) : null,
                            }))
                          }
                          className="glass-input"
                        >
                          <option value="">General / All Crops</option>
                          {crops.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.crop_name} ({c.language_code.toUpperCase()})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          required={field.required}
                          value={String(formValues[field.name] ?? '')}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              [field.name]: e.target.value,
                            }))
                          }
                          placeholder={field.placeholder}
                          className="glass-input"
                        />
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Knowledge Record?"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to permanently delete{' '}
          <strong className="text-slate-900">“{deleteTarget?.title}”</strong> from the{' '}
          <span className="capitalize font-medium">{category}</span> table? This action cannot be
          undone.
        </p>
        <div className="mt-6 grid grid-cols-2 sm:flex sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={deleting}
            className="btn-danger"
          >
            {deleting ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </Modal>
    </div>
  );
};
