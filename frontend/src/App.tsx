import { useEffect, useState } from 'react';
import { ApiError, atsApi } from './api/atsApi';
import { Candidate, NoticeTone, User } from './types/ats';
import { CandidateModal, SaveCandidatePayload } from './components/CandidateModal';
import { CandidatesDashboard } from './components/CandidatesDashboard';
import { LoginPage } from './components/LoginPage';
import { Notification } from './components/Notification';
import './App.css';

interface Notice {
  message: string;
  tone: NoticeTone;
}

/**
 * Root application component that gates ATS candidate pages behind login.
 */
function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        const user = await atsApi.me();
        if (!mounted) return;
        setCurrentUser(user);
        await loadCandidates();
      } catch {
        if (mounted) {
          setCurrentUser(null);
        }
      } finally {
        if (mounted) {
          setBootstrapping(false);
        }
      }
    }

    loadSession();
    return () => {
      mounted = false;
    };
  }, []);

  /**
   * Refreshes the dashboard candidate table.
   */
  async function loadCandidates() {
    setLoadingCandidates(true);
    try {
      const rows = await atsApi.listCandidates();
      setCandidates(rows);
    } catch (error) {
      setNotice({ tone: 'error', message: getErrorMessage(error) });
    } finally {
      setLoadingCandidates(false);
    }
  }

  /**
   * Authenticates a user and loads protected candidate data.
   */
  async function handleLogin(email: string, password: string) {
    setAuthLoading(true);
    try {
      const user = await atsApi.login(email, password);
      setCurrentUser(user);
      setNotice({ tone: 'success', message: 'Welcome back. Candidate dashboard loaded.' });
      await loadCandidates();
    } catch (error) {
      setNotice({ tone: 'error', message: getErrorMessage(error) });
    } finally {
      setAuthLoading(false);
    }
  }

  /**
   * Ends the current session and returns to the login screen.
   */
  async function handleLogout() {
    try {
      await atsApi.logout();
    } catch {
      // The local session is cleared even if the server cannot destroy it.
    }
    setCurrentUser(null);
    setCandidates([]);
    setNotice({ tone: 'info', message: 'Session closed.' });
  }

  function openNewCandidate() {
    setEditingCandidate(null);
    setModalOpen(true);
  }

  function openEditCandidate(candidate: Candidate) {
    setEditingCandidate(candidate);
    setModalOpen(true);
  }

  /**
   * Persists the candidate and staged nested resources through the backend API.
   */
  async function handleSaveCandidate(payload: SaveCandidatePayload) {
    setSaving(true);
    try {
      const savedCandidate = editingCandidate
        ? await atsApi.updateCandidate(editingCandidate.id, payload.candidate)
        : await atsApi.createCandidate(payload.candidate);
      const candidateId = editingCandidate?.id ?? savedCandidate.id;

      await Promise.all([
        ...payload.documentsToDelete.map((documentId) => atsApi.deleteDocument(candidateId, documentId)),
        ...payload.educationToDelete.map((educationId) => atsApi.deleteEducation(candidateId, educationId)),
        ...payload.workExperienceToDelete.map((workExperienceId) => atsApi.deleteWorkExperience(candidateId, workExperienceId)),
      ]);

      await Promise.all([
        ...payload.educationToCreate.map((education) => atsApi.createEducation(candidateId, education)),
        ...payload.workExperienceToCreate.map((work) => atsApi.createWorkExperience(candidateId, work)),
        ...payload.documentsToCreate.map((document) => atsApi.createDocument(candidateId, document)),
      ]);

      setModalOpen(false);
      setEditingCandidate(null);
      setNotice({ tone: 'success', message: editingCandidate ? 'Candidate updated.' : 'Candidate created.' });
      await loadCandidates();
    } catch (error) {
      setNotice({ tone: 'error', message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  if (bootstrapping) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-100 font-bold text-ink">Loading ATS...</div>;
  }

  return (
    <>
      {notice ? <Notification message={notice.message} tone={notice.tone} onDismiss={() => setNotice(null)} /> : null}
      {!currentUser ? (
        <LoginPage loading={authLoading} onLogin={handleLogin} />
      ) : (
        <CandidatesDashboard
          candidates={candidates}
          currentUser={currentUser}
          loading={loadingCandidates}
          onAdd={openNewCandidate}
          onEdit={openEditCandidate}
          onRefresh={loadCandidates}
          onLogout={handleLogout}
        />
      )}
      {modalOpen && currentUser ? (
        <CandidateModal
          candidate={editingCandidate}
          currentUser={currentUser}
          saving={saving}
          onCancel={() => {
            setModalOpen(false);
            setEditingCandidate(null);
          }}
          onSave={handleSaveCandidate}
          onError={(message) => setNotice({ tone: 'error', message })}
        />
      ) : null}
    </>
  );
}

/**
 * Converts unknown frontend or backend failures into friendly UI copy.
 */
function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const fieldMessage = error.fields ? Object.values(error.fields).flat()[0] : undefined;
    return fieldMessage ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}

export default App;
