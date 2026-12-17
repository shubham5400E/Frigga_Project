import { useEffect, useState } from 'react';
import {
  createEntryRequest,
  deleteEntryRequest,
  updateEntryRequest,
} from '../api/entriesApi';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';
import EntryDetail from '../components/EntryDetail';
import EntryFilters from '../components/EntryFilters';
import EntryForm from '../components/EntryForm';
import EntryList from '../components/EntryList';
import Header from '../components/Header';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { useEntries } from '../hooks/useEntries';

export default function WorkspacePage() {
  const { user, logout } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 250);
  const [statusFilter, setStatusFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [page, setPage] = useState(1);

  const { entries, pagination, availableTags, isLoading, error, reload } = useEntries({
    q: debouncedSearch,
    status: statusFilter,
    tag: tagFilter,
    page,
    limit: 8,
  });

  const [selectedEntry, setSelectedEntry] = useState(null);
  const [mode, setMode] = useState('view'); // 'view' | 'create' | 'edit'
  const [mobileView, setMobileView] = useState('list'); // 'list' | 'detail'

  const [banner, setBanner] = useState(null);
  const [formError, setFormError] = useState('');
  const [formFieldErrors, setFormFieldErrors] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const hasActiveFilters = Boolean(searchInput.trim() || statusFilter || tagFilter);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, tagFilter]);

  useEffect(() => {
    if (mode !== 'view') return;
    if (entries.length === 0) {
      setSelectedEntry(null);
      return;
    }
    if (selectedEntry) {
      const match = entries.find((item) => item._id === selectedEntry._id);
      if (match) {
        setSelectedEntry(match);
        return;
      }
    }
    setSelectedEntry(entries[0]);
  }, [entries, mode]);

  function handleSelectEntry(entry) {
    setSelectedEntry(entry);
    setMode('view');
    setFormError('');
    setFormFieldErrors(null);
    setMobileView('detail');
  }

  function handleStartCreate() {
    setMode('create');
    setFormError('');
    setFormFieldErrors(null);
    setMobileView('detail');
  }

  function handleStartEdit() {
    if (!selectedEntry) return;
    setMode('edit');
    setFormError('');
    setFormFieldErrors(null);
    setMobileView('detail');
  }

  function handleCancelForm() {
    setMode('view');
    setFormError('');
    setFormFieldErrors(null);
    if (!selectedEntry) {
      setMobileView('list');
    }
  }

  function handleClearFilters() {
    setSearchInput('');
    setStatusFilter('');
    setTagFilter('');
    setPage(1);
  }

  async function handleSubmitEntry(payload) {
    setIsSubmitting(true);
    setFormError('');
    setFormFieldErrors(null);

    try {
      if (mode === 'create') {
        const data = await createEntryRequest(payload);
        setSelectedEntry(data.entry);
        setMode('view');
        setBanner({ variant: 'success', message: 'Entry created.' });
        setPage(1);
        reload();
      } else if (mode === 'edit' && selectedEntry) {
        const data = await updateEntryRequest(selectedEntry._id, payload);
        setSelectedEntry(data.entry);
        setMode('view');
        setBanner({ variant: 'success', message: 'Entry updated.' });
        reload();
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setFormError(err.message || 'Could not save entry.');
      if (err.details) {
        setFormFieldErrors(err.details);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      await deleteEntryRequest(deleteTarget._id);
      if (selectedEntry?._id === deleteTarget._id) {
        setSelectedEntry(null);
      }
      setDeleteTarget(null);
      setMode('view');
      setMobileView('list');
      setBanner({ variant: 'success', message: 'Entry deleted.' });
      if (entries.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        reload();
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setDeleteTarget(null);
      setBanner({ variant: 'error', message: err.message || 'Could not delete entry.' });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="app-shell">
      <Header user={user} onNewEntry={handleStartCreate} onLogout={logout} />

      <main className="workspace-container">
        {banner && (
          <AlertBanner
            variant={banner.variant}
            message={banner.message}
            onDismiss={() => setBanner(null)}
          />
        )}

        <div className="workspace-panes">
          <section
            aria-label="Bug entries list"
            className={`pane list-pane ${mobileView === 'detail' ? 'pane-hidden-mobile' : ''}`}
          >
            <EntryFilters
              searchInput={searchInput}
              onSearchChange={setSearchInput}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              tagFilter={tagFilter}
              onTagChange={setTagFilter}
              availableTags={availableTags}
              totalCount={pagination.total}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
            />

            <EntryList
              entries={entries}
              selectedId={mode === 'view' ? selectedEntry?._id : null}
              isLoading={isLoading}
              error={error}
              hasActiveFilters={hasActiveFilters}
              onSelect={handleSelectEntry}
              onRetry={reload}
              onClearFilters={handleClearFilters}
              onNewEntry={handleStartCreate}
            />

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={setPage}
            />
          </section>

          <section
            aria-label="Bug entry details"
            className={`pane detail-pane ${mobileView === 'list' ? 'pane-hidden-mobile' : ''}`}
          >
            {mode === 'create' || mode === 'edit' ? (
              <EntryForm
                initialEntry={mode === 'edit' ? selectedEntry : null}
                isSubmitting={isSubmitting}
                serverError={formError}
                serverFieldErrors={formFieldErrors}
                onSubmit={handleSubmitEntry}
                onCancel={handleCancelForm}
              />
            ) : (
              <EntryDetail
                entry={selectedEntry}
                onEdit={handleStartEdit}
                onRequestDelete={() => setDeleteTarget(selectedEntry)}
                onBackToList={() => setMobileView('list')}
              />
            )}
          </section>
        </div>
      </main>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete bug entry"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete entry"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
