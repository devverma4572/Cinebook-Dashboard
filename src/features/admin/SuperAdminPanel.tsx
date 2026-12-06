
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';

type ApprovalStatus = 'pending' | 'approved' | 'rejected';

type Theatre = {
  id: string;
  name: string;
  theatre_code: string;
  address: string | null;
  city: string | null;
  locality: string | null;
  contact_number: string | null;
  support_email: string | null;
  about: string | null;
  amenities: string[] | null;
  operating_hours: Record<string, unknown> | null;
  approval_status: ApprovalStatus;
  rejection_reason: string | null;
  created_by: string;
  created_at: string;
};

type Tab = 'pending' | 'approved' | 'rejected';

export default function SuperAdminPanel() {
  const navigate = useNavigate();

  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('pending');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [adminEmail, setAdminEmail] = useState('');

  const [selectedTheatre, setSelectedTheatre] =
    useState<Theatre | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const verifyAdmin = useCallback(async () => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      navigate('/login', { replace: true });
      return false;
    }

    const { data, error: adminError } = await supabase
      .from('platform_admins')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (adminError || !data) {
      await supabase.auth.signOut();
      navigate('/login', { replace: true });
      return false;
    }

    setAdminEmail(user.email ?? 'Super Admin');
    return true;
  }, [navigate]);

  const fetchTheatres = useCallback(async () => {
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('theatres')
      .select(`
        id,
        name,
        theatre_code,
        address,
        city,
        locality,
        contact_number,
        support_email,
        about,
        amenities,
        operating_hours,
        approval_status,
        rejection_reason,
        created_by,
        created_at
      `)
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setTheatres([]);
    } else {
      setTheatres((data ?? []) as Theatre[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      const isAdmin = await verifyAdmin();

      if (isAdmin && mounted) {
        await fetchTheatres();
      }
    };

    initialize();

    return () => {
      mounted = false;
    };
  }, [verifyAdmin, fetchTheatres]);

  const handleApprove = async (theatre: Theatre) => {
    const confirmed = window.confirm(
      `Are you sure you want to approve ${theatre.name}?`
    );

    if (!confirmed) return;

    setProcessingId(theatre.id);
    setError('');

    const { error: rpcError } = await supabase.rpc(
      'approve_theatre_registration',
      { p_theatre_id: theatre.id }
    );

    if (rpcError) {
      setError(rpcError.message);
    } else {
      await fetchTheatres();
    }

    setProcessingId(null);
  };

  const openRejectModal = (theatre: Theatre) => {
    setSelectedTheatre(theatre);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  const handleReject = async () => {
    if (!selectedTheatre || !rejectionReason.trim()) return;

    setProcessingId(selectedTheatre.id);
    setError('');

    const { error: rpcError } = await supabase.rpc(
      'reject_theatre_registration',
      {
        p_theatre_id: selectedTheatre.id,
        p_reason: rejectionReason.trim(),
      }
    );

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setShowRejectModal(false);
      setSelectedTheatre(null);
      setRejectionReason('');
      await fetchTheatres();
    }

    setProcessingId(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login', { replace: true });
  };

  const counts = {
    pending: theatres.filter(t => t.approval_status === 'pending').length,
    approved: theatres.filter(t => t.approval_status === 'approved').length,
    rejected: theatres.filter(t => t.approval_status === 'rejected').length,
  };

  const filteredTheatres = theatres.filter(
    theatre => theatre.approval_status === activeTab
  );

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (
    <div className="min-h-screen bg-[#080B12] text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#0D111B]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl">
              🎬
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">
                CineBook
              </h1>
              <p className="text-xs text-gray-400">
                Platform Administration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">Super Admin</p>
              <p className="text-xs text-gray-400">{adminEmail}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/10"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Theatre Approvals</h2>
            <p className="mt-2 text-sm text-gray-400">
              Review and manage theatre registration applications.
            </p>
          </div>

          <button
            onClick={fetchTheatres}
            disabled={loading}
            className="rounded-lg border border-white/15 px-4 py-2 text-sm transition hover:bg-white/10 disabled:opacity-50"
          >
            ↻ Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {([
            ['Pending Applications', counts.pending, 'text-amber-400'],
            ['Approved Theatres', counts.approved, 'text-emerald-400'],
            ['Rejected Applications', counts.rejected, 'text-rose-400'],
          ] as const).map(([label, count, color]) => (
            <div
              key={label}
              className="rounded-2xl border border-white/10 bg-[#111722] p-5"
            >
              <p className="text-sm text-gray-400">{label}</p>
              <p className={`mt-2 text-3xl font-bold ${color}`}>
                {count}
              </p>
            </div>
          ))}
        </div>

        {/* Application tabs */}
        <div className="mb-5 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {(['pending', 'approved', 'rejected'] as Tab[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-5 py-2.5 text-sm font-medium capitalize transition ${
                activeTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* Applications */}
        {loading ? (
          <div className="py-20 text-center text-gray-400">
            Loading theatre applications...
          </div>
        ) : filteredTheatres.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 py-20 text-center">
            <p className="text-lg font-semibold">No {activeTab} applications</p>
            <p className="mt-2 text-sm text-gray-400">
              Theatre applications will appear here when available.
            </p>
          </div>
        ) : (
          <div className="grid gap-5">
            {filteredTheatres.map(theatre => (
              <article
                key={theatre.id}
                className="rounded-2xl border border-white/10 bg-[#111722] p-5 transition hover:border-blue-500/40 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold">
                      {theatre.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-400">
                      {theatre.theatre_code}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      theatre.approval_status === 'pending'
                        ? 'bg-amber-500/15 text-amber-400'
                        : theatre.approval_status === 'approved'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    {theatre.approval_status}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="mt-1 text-gray-200">
                      {[theatre.locality, theatre.city]
                        .filter(Boolean)
                        .join(', ') || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Address</p>
                    <p className="mt-1 text-gray-200">
                      {theatre.address || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Contact</p>
                    <p className="mt-1 text-gray-200">
                      {theatre.contact_number || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Support email</p>
                    <p className="mt-1 break-all text-gray-200">
                      {theatre.support_email || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Submitted</p>
                    <p className="mt-1 text-gray-200">
                      {formatDate(theatre.created_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Owner user ID</p>
                    <p className="mt-1 break-all text-gray-400">
                      {theatre.created_by}
                    </p>
                  </div>
                </div>

                {theatre.about && (
                  <div className="mt-5">
                    <p className="text-xs text-gray-500">About</p>
                    <p className="mt-1 text-sm leading-relaxed text-gray-300">
                      {theatre.about}
                    </p>
                  </div>
                )}

                {theatre.amenities?.length ? (
                  <div className="mt-4">
                    <p className="mb-2 text-xs text-gray-500">Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {theatre.amenities.map(amenity => (
                        <span
                          key={amenity}
                          className="rounded-full bg-white/5 px-3 py-1 text-xs text-gray-300"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {theatre.rejection_reason && (
                  <div className="mt-5 rounded-lg border border-rose-500/20 bg-rose-500/5 p-3">
                    <p className="text-xs font-semibold text-rose-400">
                      Rejection reason
                    </p>
                    <p className="mt-1 text-sm text-gray-300">
                      {theatre.rejection_reason}
                    </p>
                  </div>
                )}

                {theatre.approval_status === 'pending' && (
                  <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                    <button
                      onClick={() => handleApprove(theatre)}
                      disabled={processingId === theatre.id}
                      className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-emerald-500 disabled:opacity-50"
                    >
                      {processingId === theatre.id
                        ? 'Processing...'
                        : '✓ Approve Theatre'}
                    </button>

                    <button
                      onClick={() => openRejectModal(theatre)}
                      disabled={processingId === theatre.id}
                      className="rounded-lg border border-rose-500/40 px-5 py-2.5 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10 disabled:opacity-50"
                    >
                      ✕ Reject Application
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Rejection modal */}
      {showRejectModal && selectedTheatre && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151B27] p-6 shadow-2xl">
            <h3 className="text-xl font-bold">Reject Application</h3>
            <p className="mt-2 text-sm text-gray-400">
              Provide a reason for rejecting {selectedTheatre.name}.
              The owner will be able to see this reason.
            </p>

            <textarea
              value={rejectionReason}
              onChange={event => setRejectionReason(event.target.value)}
              placeholder="Enter the rejection reason..."
              rows={4}
              className="mt-5 w-full resize-none rounded-lg border border-white/15 bg-[#0B1019] p-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedTheatre(null);
                }}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                onClick={handleReject}
                disabled={!rejectionReason.trim() || processingId !== null}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processingId === selectedTheatre.id
                  ? 'Rejecting...'
                  : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
