// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PrivacyProvider } from '@/lib/privacy-context';
import type { AccountValuation } from '@/lib/types';

const valuation = vi.hoisted(
  (): {
    data: AccountValuation;
    isLoading: boolean;
    isError: boolean;
    isFetching: boolean;
    refetch: () => void;
  } => ({
    data: {
      accountId: 'a1',
      reportingCurrency: 'AUD',
      valuationDate: '2026-11-22',
      checkedAt: '2026-11-22T06:00:00Z',
      methodologyVersion: 'aud-live-account-valuation-v1',
      completeness: 'INCOMPLETE',
      holdings: [
        {
          assetId: 'asset1',
          symbol: 'AAPL',
          quantity: '10',
          positionCount: 1,
          localCurrency: 'USD',
          unitPriceLocal: null,
          unitPriceSource: null,
          quoteObservation: null,
          fxRateToAud: null,
          fxSource: null,
          fxObservation: null,
          valueAud: null,
        },
        {
          assetId: 'asset2',
          symbol: 'MSFT',
          quantity: '3',
          positionCount: 1,
          localCurrency: 'USD',
          unitPriceLocal: '123.45',
          unitPriceSource: 'FMP',
          quoteObservation: null,
          fxRateToAud: '1.5',
          fxSource: 'RBA',
          fxObservation: null,
          valueAud: '555.525',
        },
      ],
      cash: [
        {
          currency: 'AUD',
          endingAmount: '250',
          fxRateToAud: '1',
          fxSource: 'IDENTITY',
          valueAud: '250',
          fxObservation: null,
        },
        {
          currency: 'USD',
          endingAmount: '20',
          fxRateToAud: null,
          fxSource: null,
          valueAud: null,
          fxObservation: {
            currency: 'USD',
            source: 'RBA',
            sourceUrl:
              'https://www.rba.gov.au/statistics/tables/csv/f11.1-data.csv',
            observationDate: '2026-11-16',
            retrievedAt: '2026-11-22T06:00:00Z',
            foreignUnitsPerAud: '0.6666',
            rateToAud: '1.500150015002',
            ageBusinessDays: 4,
            freshness: 'STALE',
            calendarVersion: 'rba-nsw-2026-2027-v1',
          },
        },
      ],
      totalHoldingsAud: null,
      totalCashAud: null,
      totalValueAud: null,
      issues: [
        {
          code: 'QUOTE_UNAVAILABLE',
          sourceId: 'asset1',
          message: 'A sourced quote is unavailable for AAPL.',
        },
      ],
      sourceFingerprint: 'a'.repeat(64),
    },
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  })
);

vi.mock('@/hooks/api', () => ({ useAccountValuation: () => valuation }));
const network = vi.hoisted(() => ({ online: true }));
vi.mock('@/hooks/useNetworkStatus', () => ({
  useNetworkStatus: () => network.online,
}));
import AccountValuationDialog from './AccountValuationDialog';

const originalCash = valuation.data.cash;
const originalHoldings = valuation.data.holdings;

afterEach(() => {
  cleanup();
  valuation.data.totalCashAud = null;
  valuation.data.cash = originalCash;
  valuation.data.holdings = originalHoldings;
  network.online = true;
  vi.clearAllMocks();
});

describe('AccountValuationDialog', () => {
  it('shows incomplete sourced valuation and missing quote issue', () => {
    render(
      <PrivacyProvider initialHidden={false}>
        <AccountValuationDialog
          accountId='a1'
          accountName='Brokerage'
          onHide={vi.fn()}
        />
      </PrivacyProvider>
    );

    expect(
      screen.getByText(
        'Incomplete valuation as at 22/11/2026; missing sources are listed below'
      )
    ).toBeTruthy();
    expect(screen.getByText(/A sourced quote is unavailable/)).toBeTruthy();
    expect(screen.getByText('AAPL')).toBeTruthy();
    expect(screen.getAllByText('Unavailable')).toHaveLength(3);
    expect(screen.getByText(/20 USD - AUD value unavailable/)).toBeTruthy();
    expect(screen.getByText(/RBA observation 16\/11\/2026/)).toBeTruthy();
    expect(screen.getByText(/Stale; not used/)).toBeTruthy();
    expect(screen.getByText(/retrieved 22\/11\/2026/)).toBeTruthy();
    expect(screen.queryByText(/1\.500150015002/)).toBeNull();
  });

  it('masks account values and quantities in privacy mode', () => {
    render(
      <PrivacyProvider>
        <AccountValuationDialog
          accountId='a1'
          accountName='Brokerage'
          onHide={vi.fn()}
        />
      </PrivacyProvider>
    );

    expect(screen.queryByText(/quantity 10/)).toBeNull();
    expect(screen.queryByText(/123\.45/)).toBeNull();
    expect(screen.queryByText(/555\.53/)).toBeNull();
    expect(screen.queryByText(/250/)).toBeNull();
    expect(screen.queryByText(/20 USD/)).toBeNull();
  });

  it('shows a complete cash subtotal without presenting incomplete holdings as a complete account total', () => {
    valuation.data.totalCashAud = '250';
    valuation.data.cash = originalCash.filter(
      balance => balance.currency === 'AUD'
    );
    render(
      <PrivacyProvider initialHidden={false}>
        <AccountValuationDialog
          accountId='a1'
          accountName='Brokerage'
          onHide={vi.fn()}
        />
      </PrivacyProvider>
    );
    expect(screen.getByText(/Incomplete valuation as at/)).toBeTruthy();
    expect(screen.getAllByText('Unavailable')).toHaveLength(2);
    expect(screen.getByText('Cash').nextElementSibling?.textContent).toContain(
      '250.00'
    );
    expect(screen.getByText('Total').nextElementSibling?.textContent).toBe(
      'Unavailable'
    );
  });

  it('discloses a rejected ASX close observation without exposing or using its price', () => {
    valuation.data.holdings = [
      {
        ...originalHoldings[0],
        symbol: 'BHP.AX',
        localCurrency: 'AUD',
        quoteObservation: {
          symbol: 'BHP.AX',
          currency: 'AUD',
          exchange: 'ASX',
          source: 'YAHOO',
          sourceUrl: 'https://finance.yahoo.com/quote/BHP.AX/',
          price: '42.125',
          observedAt: '2026-11-20T05:10:00Z',
          retrievedAt: '2026-11-22T06:00:00Z',
          sessionDate: '2026-11-20',
          providerMarketState: 'CLOSED',
          freshness: 'SESSION_CLOSE_UNVERIFIED',
          calendarVersion: 'asx-cash-2026-2027-v1',
        },
      },
    ];
    render(
      <PrivacyProvider initialHidden={false}>
        <AccountValuationDialog
          accountId='a1'
          accountName='Brokerage'
          onHide={vi.fn()}
        />
      </PrivacyProvider>
    );
    expect(
      screen.getByText(/Yahoo ASX observation 20\/11\/2026, 16:10:00 Sydney/)
    ).toBeTruthy();
    expect(screen.getByText(/Session close unverified; not used/)).toBeTruthy();
    expect(screen.queryByText(/42\.125/)).toBeNull();
    expect(screen.getByText('Total').nextElementSibling?.textContent).toBe(
      'Unavailable'
    );
  });

  it('marks cached valuation offline and prevents refresh until reconnected', () => {
    network.online = false;
    render(
      <PrivacyProvider initialHidden={false}>
        <AccountValuationDialog
          accountId='a1'
          accountName='Brokerage'
          onHide={vi.fn()}
        />
      </PrivacyProvider>
    );
    expect(
      screen.getByText(/Offline.*last loaded account valuation/)
    ).toBeTruthy();
    const refresh = screen.getByRole('button', { name: 'Refresh valuation' });
    expect(refresh.hasAttribute('disabled')).toBe(true);
    fireEvent.click(refresh);
    expect(valuation.refetch).not.toHaveBeenCalled();
  });

  it('discloses Kraken trade provenance and masks its value in privacy mode', () => {
    valuation.data.holdings = [
      {
        ...originalHoldings[0],
        symbol: 'BTC-AUD',
        localCurrency: 'AUD',
        unitPriceLocal: '71398.7',
        unitPriceSource: 'KRAKEN',
        valueAud: '71398.7',
        quoteObservation: {
          symbol: 'BTC-AUD',
          currency: 'AUD',
          exchange: 'KRAKEN',
          source: 'KRAKEN',
          sourceUrl: 'https://api.kraken.com/0/public/Trades',
          price: '71398.7',
          observedAt: '2026-11-20T05:10:00Z',
          retrievedAt: '2026-11-20T05:11:00Z',
          freshness: 'CURRENT',
        },
      },
    ];
    render(
      <PrivacyProvider>
        <AccountValuationDialog
          accountId='a1'
          accountName='Brokerage'
          onHide={vi.fn()}
        />
      </PrivacyProvider>
    );
    expect(
      screen.getByText(/Kraken observation 20\/11\/2026, 16:10:00 Sydney/)
    ).toBeTruthy();
    expect(screen.getByText(/Current at check/)).toBeTruthy();
    expect(screen.queryByText(/71398/)).toBeNull();
  });

  it('discloses stale FX for a USD trade without presenting an AUD value', () => {
    valuation.data.cash = [];
    valuation.data.holdings = [
      {
        ...originalHoldings[0],
        symbol: 'BTC-USD',
        unitPriceLocal: '70000',
        unitPriceSource: 'KRAKEN',
        fxObservation: originalCash[1].fxObservation,
        quoteObservation: {
          symbol: 'BTC-USD',
          currency: 'USD',
          exchange: 'KRAKEN',
          source: 'KRAKEN',
          sourceUrl: 'https://api.kraken.com/0/public/Trades',
          price: '70000',
          observedAt: '2026-11-20T05:10:00Z',
          retrievedAt: '2026-11-20T05:11:00Z',
          freshness: 'CURRENT',
        },
      },
    ];
    render(
      <PrivacyProvider initialHidden={false}>
        <AccountValuationDialog
          accountId='a1'
          accountName='Brokerage'
          onHide={vi.fn()}
        />
      </PrivacyProvider>
    );
    expect(
      screen.getByText(/70000 USD per unit via KRAKEN - AUD value unavailable/)
    ).toBeTruthy();
    expect(
      screen.getByText(/RBA observation 16\/11\/2026.*Stale; not used/)
    ).toBeTruthy();
    expect(screen.getByText('Total').nextElementSibling?.textContent).toBe(
      'Unavailable'
    );
  });
});
