import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { Candidate, CandidateDocument, CandidatePayload, DocumentPayload, Education, User, WorkExperience } from '../types/ats';
import { fileToBase64 } from '../utils/fileToBase64';
import { toDateInputValue, userDisplayName } from '../utils/format';
import {
  FieldErrors,
  hasErrors,
  validateCandidate,
  validateDocument,
  validateEducation,
  validateWorkExperience,
} from '../validation/candidateValidation';

type DraftEducation = Education & { isNew?: boolean };
type DraftWorkExperience = WorkExperience & { isNew?: boolean };
type DraftDocument = CandidateDocument & { isNew?: boolean; fileBase64?: string };

interface CandidateModalProps {
  candidate: Candidate | null;
  currentUser: User;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: SaveCandidatePayload) => Promise<void>;
  onError: (message: string) => void;
}

export interface SaveCandidatePayload {
  candidate: CandidatePayload;
  educationToCreate: { educationDescription: string }[];
  educationToDelete: string[];
  workExperienceToCreate: {
    company: string;
    jobTitle: string;
    startDate: string;
    endDate: string | null;
    description: string | null;
  }[];
  workExperienceToDelete: string[];
  documentsToCreate: DocumentPayload[];
  documentsToDelete: string[];
}

const emptyCandidate: CandidatePayload = {
  name: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
};

/**
 * Modal form used for creating and editing candidates plus nested resources.
 */
export function CandidateModal({ candidate, currentUser, saving, onCancel, onSave, onError }: CandidateModalProps) {
  const isEdit = Boolean(candidate);
  const [form, setForm] = useState<CandidatePayload>(
    candidate
      ? {
          name: candidate.name,
          lastName: candidate.lastName,
          email: candidate.email,
          phone: candidate.phone,
          address: candidate.address,
        }
      : emptyCandidate,
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<keyof CandidatePayload>>({});
  const [education, setEducation] = useState<DraftEducation[]>(candidate?.education ?? []);
  const [workExperience, setWorkExperience] = useState<DraftWorkExperience[]>(candidate?.workExperience ?? []);
  const [documents, setDocuments] = useState<DraftDocument[]>(candidate?.documents ?? []);
  const [deletedEducationIds, setDeletedEducationIds] = useState<string[]>([]);
  const [deletedWorkIds, setDeletedWorkIds] = useState<string[]>([]);
  const [deletedDocumentIds, setDeletedDocumentIds] = useState<string[]>([]);
  const [educationDraft, setEducationDraft] = useState('');
  const [educationError, setEducationError] = useState('');
  const [workDraft, setWorkDraft] = useState({
    company: '',
    jobTitle: '',
    startDate: '',
    endDate: '',
    description: '',
  });
  const [workErrors, setWorkErrors] = useState<FieldErrors>({});

  const modalTitle = isEdit ? 'Edit Candidate' : 'New Candidate';
  const createdBy = userDisplayName(currentUser);
  const visibleEducation = useMemo(() => education.filter((item) => !deletedEducationIds.includes(item.id)), [education, deletedEducationIds]);
  const visibleWork = useMemo(() => workExperience.filter((item) => !deletedWorkIds.includes(item.id)), [workExperience, deletedWorkIds]);
  const visibleDocuments = useMemo(() => documents.filter((item) => !deletedDocumentIds.includes(item.id)), [documents, deletedDocumentIds]);

  function updateField(field: keyof CandidatePayload, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function addEducation() {
    const errors = validateEducation({ educationDescription: educationDraft });
    if (errors.educationDescription) {
      setEducationError(errors.educationDescription);
      return;
    }
    setEducation((current) => [
      ...current,
      {
        id: `new-education-${Date.now()}`,
        candidateId: candidate?.id ?? 'new',
        educationDescription: educationDraft.trim(),
        isNew: true,
      },
    ]);
    setEducationDraft('');
    setEducationError('');
  }

  function removeEducation(item: DraftEducation) {
    if (!item.isNew) {
      setDeletedEducationIds((current) => [...current, item.id]);
    } else {
      setEducation((current) => current.filter((row) => row.id !== item.id));
    }
  }

  function addWorkExperience() {
    const payload = {
      company: workDraft.company,
      jobTitle: workDraft.jobTitle,
      startDate: workDraft.startDate,
      endDate: workDraft.endDate || null,
      description: workDraft.description || null,
    };
    const errors = validateWorkExperience(payload);
    setWorkErrors(errors);
    if (hasErrors(errors)) {
      return;
    }
    setWorkExperience((current) => [
      ...current,
      {
        id: `new-work-${Date.now()}`,
        candidateId: candidate?.id ?? 'new',
        ...payload,
        isNew: true,
      },
    ]);
    setWorkDraft({ company: '', jobTitle: '', startDate: '', endDate: '', description: '' });
  }

  function removeWorkExperience(item: DraftWorkExperience) {
    if (!item.isNew) {
      setDeletedWorkIds((current) => [...current, item.id]);
    } else {
      setWorkExperience((current) => current.filter((row) => row.id !== item.id));
    }
  }

  async function addDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    try {
      const fileBase64 = await fileToBase64(file);
      const errors = validateDocument({ fileName: file.name, fileBase64 });
      if (hasErrors(errors)) {
        onError(Object.values(errors).find(Boolean) ?? 'Document is not valid.');
        return;
      }
      setDocuments((current) => [
        ...current,
        {
          id: `new-document-${Date.now()}`,
          candidateId: candidate?.id ?? 'new',
          createdById: currentUser.id,
          fileName: file.name,
          fileBase64,
          isNew: true,
        },
      ]);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'The selected file could not be read.');
    }
  }

  function removeDocument(item: DraftDocument) {
    if (!item.isNew) {
      setDeletedDocumentIds((current) => [...current, item.id]);
    } else {
      setDocuments((current) => current.filter((row) => row.id !== item.id));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateCandidate(form);
    setFieldErrors(errors);
    if (hasErrors(errors)) {
      onError('Please correct the highlighted candidate fields.');
      return;
    }

    await onSave({
      candidate: {
        name: form.name.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      },
      educationToCreate: education.filter((item) => item.isNew).map((item) => ({ educationDescription: item.educationDescription })),
      educationToDelete: deletedEducationIds,
      workExperienceToCreate: workExperience
        .filter((item) => item.isNew)
        .map((item) => ({
          company: item.company,
          jobTitle: item.jobTitle,
          startDate: toDateInputValue(item.startDate),
          endDate: item.endDate ? toDateInputValue(item.endDate) : null,
          description: item.description,
        })),
      workExperienceToDelete: deletedWorkIds,
      documentsToCreate: documents
        .filter((item) => item.isNew && item.fileBase64)
        .map((item) => ({ fileName: item.fileName, fileBase64: item.fileBase64 ?? '' })),
      documentsToDelete: deletedDocumentIds,
    });
  }

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-ink/70 px-3 py-6 backdrop-blur-sm" role="dialog" aria-modal="true">
      <form className="mx-auto max-w-6xl rounded-lg bg-white shadow-soft" onSubmit={handleSubmit}>
        <div className="sticky top-0 z-10 border-b border-slate-200 bg-white px-5 py-4">
          <h2 className="text-center text-2xl font-black text-ink">{modalTitle}</h2>
        </div>

        <div className="space-y-8 p-5">
          <section>
            <h3 className="text-lg font-black text-ink">General data</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <TextField label="Name" value={form.name} error={fieldErrors.name} onChange={(value) => updateField('name', value)} />
              <TextField label="LastName" value={form.lastName} error={fieldErrors.lastName} onChange={(value) => updateField('lastName', value)} />
              <TextField label="Email" type="email" value={form.email} error={fieldErrors.email} onChange={(value) => updateField('email', value)} />
              <TextField label="Phone Number" value={form.phone} error={fieldErrors.phone} onChange={(value) => updateField('phone', value)} />
              <TextField label="Address" value={form.address} error={fieldErrors.address} onChange={(value) => updateField('address', value)} />
              <label className="block text-sm font-bold text-slate-700">
                CreatedBy
                <input className="mt-2 w-full rounded-md border border-slate-200 bg-slate-100 px-3 py-3 text-slate-600" value={createdBy} readOnly />
              </label>
            </div>
          </section>

          <section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-lg font-black text-ink">Documents</h3>
                <p className="text-sm text-slate-500">Upload CVs or supporting attachments up to 10 MiB.</p>
              </div>
              <label className="inline-flex cursor-pointer items-center justify-center rounded-md bg-ink px-4 py-3 text-sm font-black text-white hover:bg-slate-700">
                Add Document
                <input className="sr-only" type="file" onChange={addDocument} />
              </label>
            </div>
            <SimpleTable
              headers={['File name', 'Actions']}
              rows={visibleDocuments.map((doc) => [doc.fileName, <RemoveButton key={doc.id} onClick={() => removeDocument(doc)} />])}
              emptyLabel="No documents attached."
            />
          </section>

          <section>
            <h3 className="text-lg font-black text-ink">Education</h3>
            <div className="mt-3 flex flex-col gap-3 md:flex-row">
              <label className="flex-1 text-sm font-bold text-slate-700">
                Education information
                <input
                  className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3 outline-none focus:border-ocean"
                  value={educationDraft}
                  onChange={(event) => setEducationDraft(event.target.value)}
                />
                {educationError ? <span className="mt-1 block text-xs text-rose-600">{educationError}</span> : null}
              </label>
              <button className="rounded-md bg-ink px-4 py-3 text-sm font-black text-white md:self-end" type="button" onClick={addEducation}>
                Add Education
              </button>
            </div>
            <SimpleTable
              headers={['Description', 'Actions']}
              rows={visibleEducation.map((item) => [
                item.educationDescription,
                <RemoveButton key={item.id} onClick={() => removeEducation(item)} />,
              ])}
              emptyLabel="No education rows added."
            />
          </section>

          <section>
            <h3 className="text-lg font-black text-ink">Work experience</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              <TextField label="Company" value={workDraft.company} error={workErrors.company} onChange={(value) => setWorkDraft({ ...workDraft, company: value })} />
              <TextField label="Job title" value={workDraft.jobTitle} error={workErrors.jobTitle} onChange={(value) => setWorkDraft({ ...workDraft, jobTitle: value })} />
              <TextField label="Start date" type="date" value={workDraft.startDate} error={workErrors.startDate} onChange={(value) => setWorkDraft({ ...workDraft, startDate: value })} />
              <TextField label="End date" type="date" value={workDraft.endDate} error={workErrors.endDate} onChange={(value) => setWorkDraft({ ...workDraft, endDate: value })} />
              <TextField label="Description" value={workDraft.description} error={workErrors.description} onChange={(value) => setWorkDraft({ ...workDraft, description: value })} />
            </div>
            <button className="mt-3 rounded-md bg-ink px-4 py-3 text-sm font-black text-white" type="button" onClick={addWorkExperience}>
              Add Work Experience
            </button>
            <SimpleTable
              headers={['Company', 'Job title', 'Start date', 'End date', 'Description', 'Actions']}
              rows={visibleWork.map((item) => [
                item.company,
                item.jobTitle,
                toDateInputValue(item.startDate),
                item.endDate ? toDateInputValue(item.endDate) : 'Current',
                item.description ?? '',
                <RemoveButton key={item.id} onClick={() => removeWorkExperience(item)} />,
              ])}
              emptyLabel="No work experience rows added."
            />
          </section>
        </div>

        <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-white px-5 py-4">
          <button className="rounded-md border border-slate-300 px-5 py-3 font-bold text-ink hover:bg-slate-100" type="button" onClick={onCancel}>
            Cancel
          </button>
          <button className="rounded-md bg-ocean px-5 py-3 font-black text-white hover:bg-teal-800 disabled:opacity-60" type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  error?: string;
  type?: string;
  onChange: (value: string) => void;
}

/**
 * Labeled input with consistent validation rendering.
 */
function TextField({ label, value, error, type = 'text', onChange }: TextFieldProps) {
  return (
    <label className="block text-sm font-bold text-slate-700">
      {label}
      <input
        className={`mt-2 w-full rounded-md border px-3 py-3 outline-none ring-ocean/20 transition focus:border-ocean focus:ring-4 ${
          error ? 'border-rose-400 bg-rose-50' : 'border-slate-300'
        }`}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? <span className="mt-1 block text-xs text-rose-600">{error}</span> : null}
    </label>
  );
}

interface SimpleTableProps {
  headers: string[];
  rows: (string | JSX.Element)[][];
  emptyLabel: string;
}

/**
 * Compact table used for modal subresources.
 */
function SimpleTable({ headers, rows, emptyLabel }: SimpleTableProps) {
  if (rows.length === 0) {
    return <div className="mt-3 rounded-lg border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500">{emptyLabel}</div>;
  }

  return (
    <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-100 text-left text-xs uppercase tracking-wide text-slate-600">
          <tr>
            {headers.map((header) => (
              <th className="px-3 py-3" key={header}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td className="max-w-xs px-3 py-3 text-slate-700" key={cellIndex}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Small action button for removing staged or existing nested rows.
 */
function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="rounded-md border border-rose-200 px-3 py-2 text-xs font-black text-rose-700 hover:bg-rose-50" type="button" onClick={onClick}>
      Remove
    </button>
  );
}
