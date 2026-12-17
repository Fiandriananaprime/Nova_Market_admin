import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import SellerApplicationDetails from './SellerApplicationDetail';

const mocks = vi.hoisted(() => ({
  getSellerApplicationById: vi.fn(),
  updateSellerApplicationStatus: vi.fn(),
  toast: vi.fn(),
}));

vi.mock('@/api/admin/sellerApplication', () => ({
  getSellerApplicationById: mocks.getSellerApplicationById,
  updateSellerApplicationStatus: mocks.updateSellerApplicationStatus,
}));

vi.mock('@/api/errorMessage', () => ({
  getApiErrorMessage: (_error: unknown, fallback: string) => fallback,
}));

vi.mock('@/contexts/ToastContext', () => ({
  useToast: () => ({ toast: mocks.toast }),
}));

vi.mock('@/components/ui', () => ({
  Button: ({
    children,
    disabled,
    onClick,
    type = 'button',
  }: {
    children: React.ReactNode;
    disabled?: boolean;
    onClick?: () => void;
    type?: 'button' | 'submit' | 'reset';
  }) => (
    <button type={type} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  ),
}));

vi.mock('@/hook/format', () => ({
  formatDate: (date: string) => date,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const pendingApplication = {
  id: 'application-1',
  applicantUserId: 'seller-1',
  status: 'pending' as const,
  submittedAt: '2026-01-01T00:00:00.000Z',
  store: { name: 'Local shop', location: 'Antananarivo', businessType: 'company' as const },
};

const renderApplication = () =>
  render(
    <MemoryRouter initialEntries={['/admin/sellers/applications/application-1']}>
      <Routes>
        <Route
          path="/admin/sellers/applications/:id"
          element={<SellerApplicationDetails />}
        />
      </Routes>
    </MemoryRouter>,
  );

describe('admin seller application review', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.getSellerApplicationById.mockResolvedValue(pendingApplication);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('requires a rejection reason and preserves it when a failed review can be retried', async () => {
    mocks.updateSellerApplicationStatus
      .mockRejectedValueOnce(new Error('admin service unavailable'))
      .mockResolvedValueOnce({ ...pendingApplication, status: 'rejected' });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderApplication();

    fireEvent.click(
      await screen.findByRole('button', { name: /^Reject$/ }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reject application' }));
    expect(
      (screen.getByRole('button', {
        name: 'Reject application',
      }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(mocks.updateSellerApplicationStatus).not.toHaveBeenCalled();

    fireEvent.change(screen.getByRole('textbox', { name: /Reason/ }), {
      target: { value: 'Missing required registration documents' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reject application' }));

    expect(
      await screen.findByText(
        'Unable to update this seller application. Please try again.',
      ),
    ).toBeTruthy();
    expect(screen.getByRole('textbox', { name: /Reason/ })).toHaveProperty(
      'value',
      'Missing required registration documents',
    );
    expect(mocks.updateSellerApplicationStatus).toHaveBeenLastCalledWith(
      'application-1',
      {
        action: 'rejected',
        reason: 'Missing required registration documents',
      },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reject application' }));
    await waitFor(() =>
      expect(screen.getByText('Application reviewed')).toBeTruthy(),
    );
    expect(mocks.updateSellerApplicationStatus).toHaveBeenCalledTimes(2);
  });

  it('records an approval and removes review actions once the decision succeeds', async () => {
    mocks.updateSellerApplicationStatus.mockResolvedValue({
      ...pendingApplication,
      status: 'approved',
    });
    renderApplication();

    fireEvent.click(
      await screen.findByRole('button', { name: /^Approve$/ }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Approve application' }));

    await waitFor(() => expect(screen.getByText('Application reviewed')).toBeTruthy());
    expect(mocks.updateSellerApplicationStatus).toHaveBeenCalledWith(
      'application-1',
      { action: 'approved', reason: undefined },
    );
    expect(
      screen.queryByRole('button', { name: 'Approve application' }),
    ).toBeNull();
  });
});
