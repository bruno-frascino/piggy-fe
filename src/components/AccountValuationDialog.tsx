'use client';

import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import AppDialog from './AppDialog';
import QueryFeedback from './QueryFeedback';
import { useAccountValuation } from '@/hooks/api';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { formatDateDDMMYYYY } from '@/lib/date';
import { formatCurrency } from '@/lib/format';
import { usePrivacy } from '@/lib/privacy-context';
import type { AsxQuoteObservation, ValuationFxObservation } from '@/lib/types';

const quoteStatus: Record<AsxQuoteObservation['freshness'], string> = {
  CURRENT: 'Current at check',
  STALE: 'Stale; not used',
  SESSION_CLOSE_UNVERIFIED: 'Session close unverified; not used',
  MARKET_TRANSITION: 'Auction or market transition; not used',
  CALENDAR_UNAVAILABLE: 'Calendar unavailable; not used',
};

function observationTime(value: string): string {
  return `${new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Australia/Sydney',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(value))} Sydney`;
}

function FxProvenance({
  observation,
}: {
  observation: ValuationFxObservation;
}) {
  return (
    <div className='text-sm mt-1'>
      RBA observation {formatDateDDMMYYYY(observation.observationDate)}
      {' - '}
      {observation.freshness === 'CURRENT'
        ? 'Current'
        : observation.freshness === 'STALE'
          ? 'Stale; not used'
          : 'Calendar unavailable; not used'}
      {' - '}retrieved {formatDateDDMMYYYY(observation.retrievedAt)}
      {observation.ageBusinessDays !== null &&
        ` - ${observation.ageBusinessDays} NSW publication business days old`}
    </div>
  );
}

export default function AccountValuationDialog({
  accountId,
  accountName,
  onHide,
}: {
  accountId: string;
  accountName: string;
  onHide: () => void;
}) {
  const valuation = useAccountValuation(accountId);
  const online = useNetworkStatus();
  const { mask } = usePrivacy();
  const data = valuation.data;

  return (
    <AppDialog
      header={`Live AUD valuation - ${accountName}`}
      visible
      modal
      blockScroll
      style={{ width: '52rem', maxWidth: '95vw' }}
      onHide={onHide}
      footer={<Button label='Close' text onClick={onHide} />}
    >
      {valuation.isLoading && <p>Calculating valuation...</p>}
      <QueryFeedback
        label='Account valuation'
        isError={valuation.isError}
        isFetching={valuation.isFetching}
        hasData={Boolean(data)}
        onRetry={() => void valuation.refetch()}
      />
      {data && (
        <>
          <p className='text-sm'>
            Checked {observationTime(data.checkedAt)}. Freshness describes this
            check, not a streaming price.
          </p>
          <Button
            label='Refresh valuation'
            text
            disabled={!online || valuation.isFetching}
            onClick={() => void valuation.refetch()}
          />
          <Message
            severity={data.completeness === 'COMPLETE' ? 'success' : 'warn'}
            text={
              data.completeness === 'COMPLETE'
                ? `Complete live valuation as at ${formatDateDDMMYYYY(data.valuationDate)}`
                : `Incomplete valuation as at ${formatDateDDMMYYYY(data.valuationDate)}; missing sources are listed below`
            }
            className='w-full mb-3'
          />
          <div className='grid'>
            <div className='col-12 md:col-4'>
              <strong>Holdings</strong>
              <div>
                {data.totalHoldingsAud !== null
                  ? mask(formatCurrency(Number(data.totalHoldingsAud), 'AUD'))
                  : 'Unavailable'}
              </div>
            </div>
            <div className='col-12 md:col-4'>
              <strong>Cash</strong>
              <div>
                {data.totalCashAud !== null
                  ? mask(formatCurrency(Number(data.totalCashAud), 'AUD'))
                  : 'Unavailable'}
              </div>
            </div>
            <div className='col-12 md:col-4'>
              <strong>Total</strong>
              <div>
                {data.completeness === 'COMPLETE' && data.totalValueAud !== null
                  ? mask(formatCurrency(Number(data.totalValueAud), 'AUD'))
                  : 'Unavailable'}
              </div>
            </div>
          </div>

          <h3 className='mt-4'>Holdings</h3>
          {data.holdings.length === 0 && <p>No open holdings.</p>}
          {data.holdings.map(holding => (
            <div
              key={holding.assetId}
              className='surface-border border-1 border-round p-3 mb-2'
            >
              <div>
                <strong>{holding.symbol}</strong> - quantity{' '}
                {mask(holding.quantity)}
              </div>
              {holding.unitPriceLocal ? (
                <div className='text-sm mt-1'>
                  {mask(holding.unitPriceLocal)} {holding.localCurrency} per
                  unit via {holding.unitPriceSource}
                  {holding.valueAud
                    ? ` - ${mask(formatCurrency(Number(holding.valueAud), 'AUD'))}`
                    : ' - AUD value unavailable'}
                </div>
              ) : (
                <div className='text-sm mt-1'>Quote unavailable</div>
              )}
              {holding.quoteObservation && (
                <div className='text-sm mt-1'>
                  {holding.quoteObservation.source === 'KRAKEN'
                    ? 'Kraken'
                    : 'Yahoo ASX'}{' '}
                  observation{' '}
                  {observationTime(holding.quoteObservation.observedAt)}
                  {' - '}
                  {quoteStatus[holding.quoteObservation.freshness]}
                  {' - '}retrieved{' '}
                  {observationTime(holding.quoteObservation.retrievedAt)}
                </div>
              )}
              {holding.fxObservation && (
                <FxProvenance observation={holding.fxObservation} />
              )}
            </div>
          ))}

          <h3 className='mt-4'>Cash replay</h3>
          {data.cash.length === 0 && <p>No available cash balances.</p>}
          {data.cash.map(balance => (
            <div
              key={balance.currency}
              className='surface-border border-1 border-round p-3 mb-2'
            >
              {mask(balance.endingAmount)} {balance.currency}
              {balance.valueAud !== null
                ? ` via ${balance.fxSource} - ${mask(formatCurrency(Number(balance.valueAud), 'AUD'))}`
                : ' - AUD value unavailable'}
              {balance.fxObservation && (
                <FxProvenance observation={balance.fxObservation} />
              )}
            </div>
          ))}

          {data.issues.length > 0 && (
            <>
              <h3 className='mt-4'>Incomplete valuation issues</h3>
              {data.issues.map((issue, index) => (
                <Message
                  key={`${issue.code}:${issue.sourceId ?? index}`}
                  severity='warn'
                  text={issue.message}
                  className='w-full mb-2'
                />
              ))}
            </>
          )}
        </>
      )}
    </AppDialog>
  );
}
