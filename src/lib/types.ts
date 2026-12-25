export type ExchangeKey = string;
export type AssetType = 'EQUITY' | 'ETF' | 'CRYPTO';
export type CryptoQuote = 'AUD' | 'USD';

export interface KrakenMarket {
  base: string;
  name: string;
  quote: CryptoQuote;
  symbol: string;
  exchangeCode: string;
}

export interface EquityPoint {
  date: string; // ISO date
  equity: number;
}

export interface ExchangePortfolio {
  name: ExchangeKey;
  equitySeries: EquityPoint[];
  type?: 'crypto' | 'stocks' | 'mixed';
  baseCurrency?: string;
  description?: string;
}

export interface AvailableExchange {
  id: string;
  code: string;
  name: string;
  currency?: string;
  countryName?: string;
  countryCode?: string;
  symbolSuffix?: string;
  delay?: string;
  stocksCount?: number;
}

export type PositionOrigin = 'MANUAL' | 'IMPORT_TRADE' | 'STAKING_REWARD';

/** Row returned by GET /api/exchanges. */
export interface ExchangeSummary {
  code: string;
  name: string;
  currency: string;
  isCrypto: boolean;
}

export interface HoldingPosition {
  voidedAt?: string | null;
  assetId?: string;
  splitAdjustedInventory?: {
    remainingQuantity: number;
    remainingCostBasis: number;
    remainingBuyFees: number;
    averageUnitCost: number | null;
  };
  acquisitionCorrection?: LiveAcquisitionCorrectionMetadata;
  importedExecutionCorrection?: LiveImportedExecutionCorrectionMetadata;
  assetType?: AssetType;
  id?: string; // backend position ID (present when loaded from API)
  accountId?: string;
  accountName?: string;
  exchangeCode?: string;
  symbol: string;
  name: string;
  openDate: string; // ISO date string
  units: number;
  buyPrice: number;
  buyFee: number;
  stopLoss?: number; // undefined = no stop loss set
  stopLossReviewRequired?: boolean;
  priceHistoryReviewRequired?: boolean;
  industry: string;
  currentPrice: number;
  buyComments?: string;
  maxDrawdownPercent?: number; // Maximum percentage drop from entry price
  maxRunUpPercent?: number; // Peak percentage gain above entry price
  stopLossHitAt?: string; // ISO timestamp; set once the stop loss was reached, even if price recovered
  origin?: PositionOrigin;
  externalRef?: string; // Import source key, coordinated live-trade ID, or empty for legacy manual parcels.
}

export interface SplitStopLossReviewInput {
  stopLossPrice: number;
  reviewConfirmed: true;
}

export interface SplitStopLossReviewResult {
  stopLossPrice: number;
  stopLossSetAt: string;
}

export interface StockSearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
  countryCode: string | null;
}

export interface QuoteResult {
  symbol: string;
  price: number;
  change: number | null; // day change in base currency
  changePercent: number | null; // day change as a fraction (e.g. 0.015 = +1.5%)
  currency: string | null;
}

export interface TradingAccount {
  id: string;
  name: string;
  status?: 'ACTIVE' | 'CLOSED';
  closedAt?: string | null;
  /** Immutable practice-account flag (excluded from tax reports and "All accounts" aggregates). */
  isDemo?: boolean;
}

/** Internal retained valuation revision; not a public valuation response. */
export interface AccountValuationRevision {
  id: string;
  accountId: string;
  valuationDate: string;
  version: number;
  idempotencyKey: string;
  requestHash: string;
  inventoryHash: string;
  openingStatementId: string;
  sourceFingerprint: string;
  auditNumber: number;
  methodologyVersion: string;
  result: unknown;
  createdAt: string;
}

/** Retained split action mirror for internal accounting types. */
export interface AccountSplitAction {
  id: string;
  accountId: string;
  assetId: string;
  effectiveDate: string;
  newUnits: string;
  oldUnits: string;
  sourceReference: string;
  idempotencyKey: string;
  payloadHash: string;
  sourceFingerprint: string;
  methodology: string;
  request: unknown;
  recordedAt: string;
  auditNumber: number | null;
  previousFingerprint: string | null;
  nextFingerprint: string | null;
  reversal?: AccountSplitReversal | null;
}

export interface AccountSplitReversal {
  id: string;
  accountId: string;
  actionId: string;
  idempotencyKey: string;
  payloadHash: string;
  reason: string;
  request: unknown;
  auditNumber: number;
  previousFingerprint: string;
  nextFingerprint: string;
  recordedAt: string;
}

export interface AccountSplitParcelEffect {
  id: string;
  actionId: string;
  positionId: string;
  beforeQuantity: string;
  afterQuantity: string;
}

export interface ApiErrorResponse {
  error: string;
  message?: string;
  details?: unknown[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  baseCurrency: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateUserProfilePayload {
  name?: string;
  baseCurrency?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface TaxReportLineItem {
  positionId: string;
  symbol: string;
  assetType: string;
  exchangeCode: string;
  currency: string;
  accountId: string;
  accountName: string;
  quantity: number;
  acquireDate: string;
  disposeDate: string;
  holdingDays: number;
  discountEligible: boolean;
  proceedsForeign: number;
  costBaseForeign: number;
  proceedsAud: number;
  costBaseAud: number;
  capitalGainAud: number;
  fxRateAcquire: number;
  fxRateAcquireSource: 'RBA' | 'YAHOO_FALLBACK';
  fxRateDispose: number;
  fxRateDisposeSource: 'RBA' | 'YAHOO_FALLBACK';
}

export interface TaxReport {
  id: string;
  financialYearStartYear: number;
  financialYearLabel: string;
  accountIds: string[];
  // Reports are append-only: regenerating supersedes the previous revision
  // rather than overwriting it, so an already-lodged PDF stays downloadable.
  version: number;
  supersededAt: string | null;
  isCurrent: boolean;
  generatedAt: string;
  totalProceedsAud: number;
  totalCostBaseAud: number;
  totalCapitalGainGrossAud: number;
  totalCapitalLossAud: number;
  carriedForwardLossOpeningAud: number;
  discountAppliedAud: number;
  netCapitalGainAud: number;
  carriedForwardLossClosingAud: number;
  pdfSizeBytes: number;
  lineItems?: TaxReportLineItem[];
}

// Mirrors the backend `CloseReason` enum; absent = unknown (closed before it was tracked).
export type CloseReason = 'STOP_LOSS' | 'TARGET' | 'MANUAL' | 'OTHER';

// A closed (or partially closed) position, sourced from the server via
// GET /positions/close-events (see useClosedPositions / apiClient.getClosedPositions).
// The server is the single source of truth for closed trades — there is no
// local cache or offline store for this data.
export interface ClosedTrade {
  voidedAt?: string | null;
  id: string; // close event id (SELL transaction id)
  positionId?: string;
  accountId?: string;
  accountName?: string;
  symbol: string;
  name?: string;
  exchange?: string; // e.g., 'Binance'
  openDate: string; // ISO
  closeDate: string; // ISO
  unitsClosed: number;
  buyPrice: number;
  buyFee: number;
  splitAdjustedCostBasis?: number;
  sellPrice: number;
  sellFee: number;
  periodDays: number;
  buyComments?: string;
  sellComments?: string;
  closeReason?: CloseReason;
  baseCurrency?: string; // placeholder for future multi-currency support
  maxDrawdownPercent?: number; // worst intra-trade drawdown from entry price, in percent (positive number)
  maxRunUpPercent?: number; // best intra-trade peak gain above entry price, in percent (positive number)
  priceHistoryReviewRequired?: boolean;
  cashCorrection?: LiveSaleCorrectionMetadata;
  acquisitionCorrection?: LiveAcquisitionCorrectionMetadata;
  importedExecutionCorrection?: LiveImportedExecutionCorrectionMetadata;
  importedAcquisitionCorrection?: LiveImportedExecutionCorrectionMetadata;
}

export interface LiveSaleCorrectionMetadata {
  operationId: string;
  expectedRevisionId: string;
  expectedSourceFingerprint: string;
  effectiveDate: string;
  sequence: number;
}

export interface LiveImportedExecutionCorrectionMetadata extends LiveSaleCorrectionMetadata {
  eventId: string;
  transactionId: string;
  price: string;
  fees: string;
  currency: string;
}

export type LiveImportedExecutionCorrectionInput = DraftSaleCorrectionInput;

export interface LiveAcquisitionCorrectionMetadata extends LiveSaleCorrectionMetadata {
  transactionId: string;
  quantity: string;
  price: string;
  fees: string;
}

export interface ManualTradeVoidInput {
  idempotencyKey: string;
  expectedRevisionId: string;
  expectedSourceFingerprint: string;
  reason: string;
}

export interface ManualTradeVoidRecord {
  operationId: string;
  revisionId: string;
  transactionId: string;
  positionId: string;
  kind: 'BUY' | 'SELL';
  voidedAt: string;
  reason: string;
  before: DraftExecutionSnapshot;
}

export interface ManualTradeVoidsPage {
  items: ManualTradeVoidRecord[];
  total: number;
  limit: number;
  offset: number;
}

// Server-side scope for GET /positions/close-events. The close-date range bounds
// the payload; account/exchange slicing stays client-side over the returned page.
export interface ClosedTradesQuery {
  accountId?: string; // omit for "All accounts" (server excludes demo accounts)
  dateFrom?: string; // YYYY-MM-DD, inclusive
  dateTo?: string; // YYYY-MM-DD, inclusive
  limit?: number;
  offset?: number;
}

export interface ClosedTradesPage {
  trades: ClosedTrade[];
  total: number; // matching rows on the server, may exceed trades.length
}

// GET /tax-reports/position-usage — which generated reports already include a
// position, and whether that parcel changed after the report was generated.
export interface TaxReportUsage {
  reportId: string;
  financialYearLabel: string;
  generatedAt: string;
  stale: boolean;
}

export type TaxReportPositionUsage = Record<string, TaxReportUsage[]>;

export interface StatisticsFilters {
  accountIds?: string[];
  exchangeCodes?: string[];
  assetTypes?: Array<'EQUITY' | 'ETF' | 'CRYPTO'>;
  status?: Array<'OPEN' | 'PARTIAL' | 'CLOSED'>;
  dateFrom?: string;
  dateTo?: string;
}

export interface StatisticsSummary {
  totalTrades: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number | null;
  expectancyPerTrade: number;
  avgHoldingDays: number | null;
  realizedPnL: number;
  unrealizedPnL: number;
  totalPnL: number;
  metricDefinitionVersion: string;
  asOf: string;
}

export interface StatisticsTimeSeriesPoint {
  bucketStart: string;
  bucketEnd: string;
  value: number;
}

export interface StatisticsTimeSeries {
  points: StatisticsTimeSeriesPoint[];
  currency: string;
  asOf: string;
}

export interface StatisticsHistogramBucket {
  min: number;
  max: number;
  count: number;
}

export interface StatisticsDistributions {
  returnPctHistogram: StatisticsHistogramBucket[];
  pnlHistogram: StatisticsHistogramBucket[];
  holdingDaysHistogram: StatisticsHistogramBucket[];
  sampleSize: number;
}

export interface StatisticsRisk {
  volatilityAnnualized: number | null;
  sharpeRatio: number | null;
  maxDrawdownPct: number | null;
  methodology: 'SNAPSHOT_RETURNS_V1';
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
  sampleSize: number;
  fallbackReason?: string;
}

export type StatisticsBreakdownBy =
  | 'account'
  | 'exchange'
  | 'assetType'
  | 'industry';

export type StatisticsBreakdownMetric =
  | 'marketValue'
  | 'realizedPnL'
  | 'totalPnL';

export interface StatisticsBreakdownRow {
  key: string;
  label: string;
  value: number;
  weight: number;
  currency?: string; // ISO 4217 code; only set for `by=exchange` rows
}

export interface StatisticsBreakdownsResponse {
  rows: StatisticsBreakdownRow[];
  total: number;
}

export interface StatisticsClosedTradeRow {
  id: string;
  positionId: string;
  symbol: string;
  accountId: string;
  exchangeCode: string;
  currency: string;
  openDate: string;
  closeDate: string;
  unitsClosed: number;
  pnl: number;
  returnPct: number;
  holdingDays: number;
}

export type StatisticsClosedTradesSortBy =
  | 'closeDate'
  | 'pnl'
  | 'returnPct'
  | 'holdingDays';

export type StatisticsClosedTradesSortDir = 'asc' | 'desc';

export interface StatisticsClosedTradesResponse {
  rows: StatisticsClosedTradeRow[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

// Screener & Watchlists — see piggy-api's context/api-surface.md for /screener, /watchlists

export interface ScreenerResult {
  symbol: string;
  name: string;
  exchange: string | null;
  sector: string | null;
  industry: string | null;
  marketCap: number | null;
  price: number | null;
  lastAnnualDividend: number | null;
  isEtf: boolean;
  country: string | null;
  alreadyTracked: boolean;
  inWatchlist: boolean;
}

export type ScreenerMode = 'symbol' | 'filter';

export interface ScreenerFilters {
  symbol?: string;
  marketCapMin?: number;
  marketCapMax?: number;
  dividendMin?: number;
  dividendMax?: number;
  sector?: string;
  industry?: string;
  exchange?: string;
  limit?: number;
  page?: number;
}

export interface UpcomingDividend {
  symbol: string;
  exDate: string;
  paymentDate: string | null;
  dividend: number;
  yield: number | null;
  frequency: string | null;
}

export interface SavedScreen {
  id: string;
  name: string;
  filters: ScreenerFilters;
  createdAt?: string;
  updatedAt?: string;
}

export interface Watchlist {
  id: string;
  name: string;
  itemCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface WatchlistItem {
  id: string;
  symbol: string;
  name: string;
  exchange: string;
  assetType: string;
  sector: string | null;
  industry: string | null;
  marketCap: number | null;
  addedAt?: string;
}

export interface WatchlistDetail extends Watchlist {
  items: WatchlistItem[];
}

export interface AddWatchlistItemPayload {
  symbol: string;
  exchangeCode: string;
  name?: string;
  assetType?: string;
  sector?: string;
  industry?: string;
  marketCap?: number;
}

// ─── Exchange imports (mirrors piggy-api src/lib/imports/types.ts) ──────────

export type ImportSource = 'KRAKEN';
export type ImportBatchStatus =
  | 'PENDING_REVIEW'
  | 'PARTIALLY_APPLIED'
  | 'COMMITTED'
  | 'DISCARDED'
  | 'FAILED';
export type ImportedEventStatus =
  | 'PENDING'
  | 'DEFERRED'
  | 'APPLIED'
  | 'SKIPPED'
  | 'DUPLICATE';
export type ImportQuoteCurrency = 'AUD' | 'USD';

export interface ImportBatch {
  id: string;
  accountId: string;
  source: ImportSource;
  method: 'CSV' | 'API';
  status: ImportBatchStatus;
  fileNames: string[];
  warnings: string[];
  createdAt: string;
  committedAt: string | null;
  eventCounts?: Partial<Record<ImportedEventStatus, number>>;
}

export interface ImportFilePayload {
  kind: 'trades' | 'ledgers';
  fileName: string;
  content: string;
}

export interface ImportPlannedParcel {
  ref: string;
  origin: 'IMPORT_TRADE' | 'STAKING_REWARD';
  externalRef: string;
  symbol: string;
  baseAsset: string;
  quoteCurrency: ImportQuoteCurrency;
  exchangeCode: string;
  openDate: string;
  quantity: string;
  entryPrice: string;
  totalBuyValue: string;
  buyFees: string;
  notes: string;
}

export interface ImportPlannedAllocation {
  positionRef: string;
  quantity: string;
  price: string;
  totalValue: string;
  fees: string;
  notes: string | null;
}

export interface ImportEligibleParcel {
  positionRef: string;
  remaining: string;
  acquiredAt: string;
  currency: string;
}

export type ImportCloseReason = CloseReason;

export interface ImportPlannedSell {
  eventId: string;
  externalId: string;
  occurredAt: string;
  sellDate: string;
  baseAsset: string;
  quoteCurrency: ImportQuoteCurrency;
  quantity: string;
  orderType: string | null;
  closeReason: ImportCloseReason | null;
  allocations: ImportPlannedAllocation[];
  userOverridden: boolean;
  dustIgnored: string | null;
  resolved: boolean;
  eligible: ImportEligibleParcel[];
}

export interface ImportStakingMonth {
  key: string;
  baseAsset: string;
  month: string;
  eventIds: string[];
  quantity: string;
  fmvAud: string;
  status: 'APPLY' | 'DUST' | 'DEFERRED' | 'BLOCKED';
}

export type ImportIssueType =
  | 'INSUFFICIENT_HOLDINGS'
  | 'DUST_SHORTFALL'
  | 'INVALID_ALLOCATION'
  | 'MISSING_FMV'
  | 'MISSING_FX';

export interface ImportPlanIssue {
  type: ImportIssueType;
  blocking: boolean;
  eventId: string;
  externalId: string;
  message: string;
}

export interface ImportReconciliation {
  reconciled: boolean;
  rows: Array<{
    asset: string;
    expected: string;
    simulated: string;
    difference: string;
  }>;
}

export interface ImportPlan {
  newPositions: ImportPlannedParcel[];
  sells: ImportPlannedSell[];
  staking: ImportStakingMonth[];
  unsupported: Array<{ eventId: string; externalId: string; reason: string }>;
  skipped: Array<{ eventId: string; externalId: string; reason: string }>;
  issues: ImportPlanIssue[];
  reconciliation: ImportReconciliation | null;
  summary: {
    buys: number;
    sells: number;
    stakingMonthsApplied: number;
    stakingMonthsDust: number;
    stakingMonthsDeferred: number;
    dustTotalAud: string;
    unsupported: number;
    skipped: number;
    blockingIssues: number;
  };
}

export interface ImportDetail {
  batch: ImportBatch;
  plan: ImportPlan;
  eventCounts: Partial<Record<ImportedEventStatus, number>>;
}

export interface ImportUploadResult {
  /** null when no new events need storing; existing events may still need review. */
  batch: ImportBatch | null;
  plan: ImportPlan | null;
  duplicates: number;
  warnings: string[];
  existingBatches: Array<{
    id: string;
    accountId: string;
    accountName: string;
    status: ImportBatchStatus;
    eventCount: number;
  }>;
}

export interface ImportEventResolution {
  skip?: boolean;
  /** null clears an override and restores the FIFO suggestion. */
  allocations?: Array<{ positionRef: string; quantity: string }> | null;
  closeReason?: ImportCloseReason | null;
  fmvAud?: string;
}

export interface ImportCommitResult {
  createdPositionIds: string[];
  appliedEvents: number;
}
export interface OpeningPreviewInput {
  openingDate: string;
  cashBalances: { currency: string; amount: string }[];
}

export interface OpeningStatement {
  id: string;
  accountId: string;
  version: number;
  openingDate: string;
  timezone: 'Australia/Sydney';
  state: 'DRAFT' | 'CONFIRMED';
  sourceFingerprint: string;
  createdAt: string;
  cashBalances: { currency: string; amount: string }[];
  parcelCount: number;
  draftOperationCount: number;
  confirmation: {
    confirmedByUserId: string | null;
    confirmedAt: string | null;
    audit: unknown;
  } | null;
}

export interface OpeningStatementPage {
  statements: OpeningStatement[];
  nextBeforeVersion: number | null;
}

export interface SaveOpeningStatementInput extends OpeningPreviewInput {
  sourceFingerprint: string;
}

export interface SaveOpeningStatementResult {
  statement: OpeningStatement;
  created: boolean;
}

export interface OpeningConfirmationInput {
  idempotencyKey: string;
  expectedSourceFingerprint: string;
  acknowledgements: {
    openingBalancesReviewed: true;
    cashEvidenceUserAttested: true;
    priorDraftActivityExcluded: true;
    returnsUnavailableWithoutValuations: true;
  };
}

export interface OpeningConfirmationResult {
  accountId: string;
  statementId: string;
  openingDate: string;
  ledgerState: 'ACTIVE';
  confirmedAt: string | null;
  confirmedByUserId: string | null;
  confirmationAudit: unknown;
  created: boolean;
}

export type DraftCashEvidenceReason =
  | 'UNRECORDED_OPERATION'
  | 'TIMING_DIFFERENCE'
  | 'SOURCE_CORRECTION_REQUIRED'
  | 'OTHER';

export interface DraftCashEvidenceInput {
  idempotencyKey: string;
  asOfDate: string;
  source: string;
  reference: string;
  attested: true;
  cashBalances: { currency: string; amount: string }[];
  decisions: {
    currency: string;
    reason: DraftCashEvidenceReason;
    note: string;
  }[];
}

export interface DraftCashFlowInput {
  idempotencyKey: string;
  effectiveDate: string;
  sequence: number;
  kind: 'DEPOSIT' | 'WITHDRAWAL';
  currency: string;
  amount: string;
  sourceReference: string;
}

export interface DraftCashFlowResult {
  operationId: string;
  state: 'DRAFT';
  created: boolean;
  replay: DraftCashReplay;
}

export interface DraftCashCorrectionInput {
  idempotencyKey: string;
  expectedRevisionId: string;
  reason: string;
  replacement: {
    effectiveDate: string;
    sequence: number;
    amount: string;
  } | null;
}

export interface DraftCashCorrectionResult extends DraftCashFlowResult {
  revisionId: string;
}

export interface DraftImportedCashCorrectionInput {
  idempotencyKey: string;
  expectedRevisionId: string;
  reason: string;
  sequence: number;
}

export interface DraftImportedExecutionInput {
  sequence: number;
}

export interface DraftImportedExecution {
  eventId: string;
  batchId: string;
  externalId: string;
  kind: 'BUY' | 'SELL';
  occurredAt: string;
  effectiveDate: string;
  quoteCurrency: string | null;
  grossValue: string | null;
  fee: string;
  feeCurrency: string | null;
  transactionIds: string[];
  positionIds: string[];
  stageable: boolean;
  reason:
    | 'ALREADY_STAGED'
    | 'ON_OR_BEFORE_BOUNDARY'
    | 'AFTER_OBSERVATION_DATE'
    | 'TRANSACTION_ALREADY_LINKED'
    | 'UNSUPPORTED_EXECUTION'
    | 'MISSING_TRANSACTION_LINK'
    | 'INCOMPATIBLE_OPENING_SALE'
    | 'STALE_OPENING_SOURCE'
    | 'ACCOUNT_NOT_ELIGIBLE'
    | null;
  operationId: string | null;
}

export interface DraftCashReplay {
  accountId: string;
  openingDate: string;
  funded: boolean;
  balances: {
    currency: string;
    openingAmount: string;
    endingAmount: string;
    minimumAmount: string;
    netExternalContribution: string;
  }[];
  activity: {
    idempotencyKey: string;
    effectiveDate: string;
    sequence: number;
    kind: string;
    changes: { currency: string; amount: string; balanceAfter: string }[];
  }[];
  fundingIssues: {
    currency: string;
    idempotencyKey: string;
    effectiveDate: string;
    sequence: number;
    balance: string;
  }[];
}

export type AccountTradeInput = {
  idempotencyKey: string;
  effectiveDate: string;
  sequence: number;
  quantity: string;
  price: string;
  fees: string;
} & (
  | {
      kind: 'BUY';
      assetId: string;
      symbol?: never;
      exchangeCode?: never;
      assetName?: never;
      assetType?: never;
      industry?: never;
      openReason?: never;
      stopLossPrice?: never;
    }
  | {
      kind: 'BUY';
      assetId?: never;
      symbol: string;
      exchangeCode: string;
      assetName?: string;
      assetType?: AssetType;
      industry?: string;
      openReason?: string;
      stopLossPrice?: string | null;
    }
  | {
      kind: 'SELL';
      positionId: string;
      closeReason?: CloseReason;
      notes?: string;
    }
);

export interface AccountTradeCapability {
  accountId: string;
  mode: 'LIVE_LEDGER' | 'LEGACY' | 'DEMO' | 'ARCHIVED' | 'BLOCKED';
  reason: string | null;
  openingDate: string | null;
  effectiveDate: string;
  nextSequence: number | null;
}

export interface AccountTradeResult {
  operationId: string;
  transactionId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface LiveSaleCorrectionResult {
  operationId: string;
  revisionId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface LiveExecutionCorrectionResponse {
  success: boolean;
  data: LiveSaleCorrectionResult;
}

export interface AccountTradeResponse {
  success: boolean;
  data: AccountTradeResult;
}

export interface AccountCapitalFlowInput {
  kind: 'DEPOSIT' | 'WITHDRAWAL';
  idempotencyKey: string;
  effectiveDate: string;
  sequence: number;
  currency: string;
  amount: string;
  sourceReference: string;
}

export interface AccountCapitalFlowResult {
  operationId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface AccountCashTransferInput {
  toAccountId: string;
  idempotencyKey: string;
  effectiveDate: string;
  sourceSequence: number;
  destinationSequence: number;
  currency: string;
  amount: string;
  fee: string;
  sourceReference: string;
}

export interface AccountCashTransferResult {
  sourceOperationId: string;
  destinationOperationId: string;
  created: boolean;
  sourceReplay: DraftCashReplay;
  destinationReplay: DraftCashReplay;
}

export interface AccountCashTransferResponse {
  success: boolean;
  data: AccountCashTransferResult;
}

export interface TransferRevisionHead {
  revisionId: string;
  auditNumber: number;
  sourceFingerprint: string;
}

export interface TransferReplacement {
  effectiveDate: string;
  sourceSequence: number;
  destinationSequence: number;
  amount: string;
  fee: string;
}

export interface AccountCashTransferCorrectionInput {
  idempotencyKey: string;
  reason: string;
  sourceHead: TransferRevisionHead;
  destinationHead: TransferRevisionHead;
  replacement: TransferReplacement | null;
}

export interface LiveCashTransferReview {
  sourceAccountId: string;
  destinationAccountId: string;
  sourceOperationId: string;
  destinationOperationId: string;
  currency: string;
  sourceReference: string;
  sourceHead: TransferRevisionHead;
  destinationHead: TransferRevisionHead;
  current: TransferReplacement | null;
}

export interface AccountCashTransferCorrectionResult extends AccountCashTransferResult {
  sourceRevisionId: string;
  destinationRevisionId: string;
}

export interface AccountCashTransferCorrectionResponse {
  success: boolean;
  data: AccountCashTransferCorrectionResult;
}

export interface AccountIncomeReceiptInput {
  idempotencyKey: string;
  assetId: string;
  entitlementDate: string;
  paymentDate: string;
  sequence: number;
  currency: string;
  grossAmount: string;
  withholdingAmount: string;
  frankedAmount: string;
  unfrankedAmount: string;
  frankingCreditAud: string;
  sourceReference: string;
}

export interface AccountIncomeReceiptResult {
  operationId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface AccountReinvestmentInput {
  idempotencyKey: string;
  income: Omit<AccountIncomeReceiptInput, 'idempotencyKey'>;
  acquisition: {
    effectiveDate: string;
    sequence: number;
    quantity: string;
    price: string;
    fees: string;
  };
  residualAmount: string;
  residualDisposition: 'ACCOUNT_CASH';
  statementConfirmed: true;
}

export interface AccountReinvestmentResult {
  incomeOperationId: string;
  acquisitionOperationId: string;
  positionId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface AccountReinvestmentResponse {
  success: boolean;
  data: AccountReinvestmentResult;
}

export interface ReinvestmentCorrectionInput {
  idempotencyKey: string;
  expectedIncomeRevisionId: string;
  expectedAcquisitionRevisionId: string;
  expectedAuditNumber: number;
  expectedSourceFingerprint: string;
  reason: string;
  replacement: Omit<AccountReinvestmentInput, 'idempotencyKey'> | null;
}

export interface LiveReinvestmentReview {
  accountId: string;
  incomeOperationId: string;
  acquisitionOperationId: string;
  positionId: string;
  expectedIncomeRevisionId: string;
  expectedAcquisitionRevisionId: string;
  expectedAuditNumber: number;
  expectedSourceFingerprint: string;
  current: Omit<AccountReinvestmentInput, 'idempotencyKey'> | null;
  hasEffectiveSales: boolean;
}

export interface ReinvestmentCorrectionResult {
  incomeOperationId: string;
  acquisitionOperationId: string;
  incomeRevisionId: string;
  acquisitionRevisionId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface ReinvestmentCorrectionResponse {
  success: boolean;
  data: ReinvestmentCorrectionResult;
}

export interface AccountIncomeReceiptResponse {
  success: boolean;
  data: AccountIncomeReceiptResult;
}

export interface AccountIncomeReceiptCorrectionReplacement {
  entitlementDate: string;
  paymentDate: string;
  sequence: number;
  grossAmount: string;
  withholdingAmount: string;
  frankedAmount: string;
  unfrankedAmount: string;
  frankingCreditAud: string;
}

export interface AccountIncomeReceiptCorrectionInput {
  idempotencyKey: string;
  expectedRevisionId: string;
  expectedAuditNumber: number;
  expectedSourceFingerprint: string;
  reason: string;
  replacement: AccountIncomeReceiptCorrectionReplacement | null;
}

export interface AccountIncomeReceiptCorrectionResult {
  operationId: string;
  revisionId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface AccountIncomeReceiptCorrectionResponse {
  success: boolean;
  data: AccountIncomeReceiptCorrectionResult;
}

export interface LiveCapitalOperationAmount {
  effectiveDate: string;
  sequence: number;
  amount: string;
}

export interface LiveCapitalOperationRevision {
  revisionId: string;
  auditNumber: number;
  reason: string;
  recordedAt: string;
  before: LiveCapitalOperationAmount;
  replacement: LiveCapitalOperationAmount | null;
  postings: {
    phase: 'REVERSAL' | 'REPLACEMENT';
    currency: string;
    amount: string;
  }[];
}

export interface LiveCapitalOperation {
  operationId: string;
  kind: 'DEPOSIT' | 'WITHDRAWAL';
  currency: string;
  sourceReference: string;
  expectedRevisionId: string;
  original: LiveCapitalOperationAmount;
  current: LiveCapitalOperationAmount | null;
  revisions: LiveCapitalOperationRevision[];
}

export interface LiveCashCommandSummary {
  from?: { currency: string; amount: string };
  to?: { currency: string; amount: string };
  effectiveDate: string;
  sequence: number;
  kind: string;
  source: { origin: 'MANUAL' | 'IMPORT'; reference: string };
  cash?: { currency: string; amount: string };
  transfer?: { fromAccountId: string; toAccountId: string };
  fee?: string;
  consideration?: { currency: string; amount: string };
  fees?: { currency: string; amount: string }[];
  income?: {
    assetId: string;
    entitlementDate: string;
    grossAmount: string;
    withholdingAmount: string;
    frankedAmount: string;
    unfrankedAmount: string;
    frankingCreditAud: string;
  };
}

export interface AccountFxConversionInput {
  idempotencyKey: string;
  effectiveDate: string;
  sequence: number;
  from: { currency: string; amount: string };
  to: { currency: string; amount: string };
  fees: { currency: string; amount: string }[];
  sourceReference: string;
}

export interface AccountFxConversionResult {
  operationId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface AccountFxConversionResponse {
  success: boolean;
  data: AccountFxConversionResult;
}

export interface FxRevisionReplacement {
  effectiveDate: string;
  sequence: number;
  fromAmount: string;
  toAmount: string;
  fees: { currency: string; amount: string }[];
}

export interface AccountFxCorrectionInput {
  idempotencyKey: string;
  expectedRevisionId: string;
  expectedAuditNumber: number;
  expectedSourceFingerprint: string;
  reason: string;
  replacement: FxRevisionReplacement | null;
}

export interface LiveFxConversionReview {
  operationId: string;
  accountId: string;
  fromCurrency: string;
  toCurrency: string;
  sourceReference: string;
  expectedRevisionId: string;
  auditNumber: number;
  sourceFingerprint: string;
  current: FxRevisionReplacement | null;
}

export interface AccountFxCorrectionResult {
  operationId: string;
  revisionId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface AccountFxCorrectionResponse {
  success: boolean;
  data: AccountFxCorrectionResult;
}

export interface LiveCashReviewEvidence {
  id: string;
  asOfDate: string;
  source: string;
  reference: string;
  attested: boolean;
  recordedAt: string;
  statementBalances: { currency: string; amount: string }[];
  decisions: DraftCashEvidenceInput['decisions'];
  currentComparison: DraftCashEvidenceComparison;
}

export interface LiveIncomeReceiptSummary {
  assetId: string;
  assetSymbol: string;
  entitlementDate: string;
  paymentDate: string;
  currency: string;
  grossAmount: string;
  withholdingAmount: string;
  netAmount: string;
  frankedAmount: string;
  unfrankedAmount: string;
  frankingCreditAud: string;
}

export interface LiveCashReviewOperation {
  operationId: string;
  auditNumber: number;
  recordedAt: string;
  expectedRevisionId: string;
  transactionId: string | null;
  importedEventId: string | null;
  incomeReceipt?: LiveIncomeReceiptSummary | null;
  reinvestment?: {
    request: AccountReinvestmentInput;
    incomeOperationId: string;
    acquisitionOperationId: string;
    positionId: string;
  } | null;
  currentIncomeReceipt: LiveIncomeReceiptSummary | null;
  original: LiveCashCommandSummary;
  current: LiveCashCommandSummary | null;
  revisions: {
    revisionId: string;
    revisionNumber: number;
    auditNumber: number;
    reason: string;
    recordedAt: string;
    replacement: LiveCashCommandSummary | null;
    incomeBefore: LiveCashCommandSummary | null;
    incomeReplacement: LiveCashCommandSummary | null;
    postings: {
      phase: 'REVERSAL' | 'REPLACEMENT';
      currency: string;
      amount: string;
      role: string;
    }[];
  }[];
}

export interface LiveCapitalOperationsPage {
  items: LiveCapitalOperation[];
  total: number;
  limit: number;
  offset: number;
  activity: {
    idempotencyKey: string;
    effectiveDate: string;
    sequence: number;
    kind: string;
    changes: { currency: string; amount: string; balanceAfter: string }[];
    operationId: string;
    auditNumber: number | null;
    recordedAt: string;
    sourceOrigin: 'MANUAL' | 'IMPORT';
    sourceReference: string;
  }[];
  activityTotal: number;
  auditOperations: LiveCashReviewOperation[];
  auditTotal: number;
  accountStatus: 'ACTIVE' | 'CLOSED';
  ledgerState: string;
  openingBoundary: {
    date: string;
    timezone: 'Australia/Sydney';
    type: 'END_OF_DAY';
  };
  reviewedAsOfDate: string;
  checkedAt: string;
  sourceFreshness: {
    status: 'CURRENT' | 'STALE' | 'NOT_REVALIDATED';
    acceptedFingerprint: string;
    currentFingerprint: string | null;
  };
  cashCompleteness: 'COMPLETE' | 'INCOMPLETE';
  unsupportedEvents: {
    code: string;
    sourceId: string | null;
    effectiveDate?: string;
    message?: string;
  }[];
  sourceReviewIssues: {
    code: string;
    severity: 'BLOCKING' | 'WARNING';
    message: string;
    sourceId: string | null;
  }[];
  evidence: LiveCashReviewEvidence[];
  evidenceStatus: 'MATCHES_REPLAY' | 'VARIANCE' | 'NO_ATTESTATION';
  auditNumber: number;
  sourceFingerprint: string;
  replay: DraftCashReplay;
}

export interface AccountCapitalCorrectionInput {
  idempotencyKey: string;
  expectedRevisionId: string;
  expectedAuditNumber: number;
  expectedSourceFingerprint: string;
  reason: string;
  replacement: LiveCapitalOperationAmount | null;
}

export interface AccountCapitalCorrectionResult {
  operationId: string;
  revisionId: string;
  created: boolean;
  replay: DraftCashReplay;
}

export interface AccountSplitInput {
  idempotencyKey: string;
  assetId: string;
  effectiveDate: string;
  newUnits: string;
  oldUnits: string;
  sourceReference: string;
  statementConfirmed: true;
}

export interface AccountSplitResult {
  created: boolean;
  actionId: string;
  auditNumber: number;
  sourceFingerprint: string;
  affectedParcels: number;
  reversed?: boolean;
}

export interface AccountSplitHistoryItem {
  actionId: string;
  assetId: string;
  effectiveDate: string;
  newUnits: string;
  oldUnits: string;
  sourceReference: string;
  auditNumber: number | null;
  sourceFingerprint: string | null;
  recordedAt: string;
  affectedParcelCount: number;
  reversal: {
    reversalId: string;
    auditNumber: number;
    reason: string;
    recordedAt: string;
  } | null;
}

export interface AccountSplitHistory {
  accountId: string;
  accountStatus: string;
  total: number;
  limit: number;
  offset: number;
  items: AccountSplitHistoryItem[];
}

export interface AccountSplitReversalInput {
  idempotencyKey: string;
  actionId: string;
  expectedAuditNumber: number;
  expectedSourceFingerprint: string;
  reason: string;
  reversalConfirmed: true;
}

export interface AccountSplitReversalResult {
  created: boolean;
  actionId: string;
  auditNumber: number;
  sourceFingerprint: string;
}

export interface AccountValuationIssue {
  code:
    | 'CASH_NOT_FUNDED'
    | 'QUOTE_UNAVAILABLE'
    | 'FX_UNAVAILABLE'
    | 'FX_STALE'
    | 'FX_CALENDAR_UNAVAILABLE';
  sourceId: string | null;
  message: string;
}

export interface AccountValuationHolding {
  assetId: string;
  symbol: string;
  quantity: string;
  positionCount: number;
  localCurrency: string;
  unitPriceLocal: string | null;
  unitPriceSource:
    | 'FMP'
    | 'YAHOO'
    | 'KRAKEN'
    | 'YAHOO_FALLBACK'
    | 'CRYPTO_PROVIDERS'
    | null;
  quoteObservation: AsxQuoteObservation | KrakenQuoteObservation | null;
  fxRateToAud: string | null;
  fxSource: 'IDENTITY' | 'RBA' | 'FMP_FALLBACK' | 'YAHOO_FALLBACK' | null;
  fxObservation: ValuationFxObservation | null;
  valueAud: string | null;
}

export interface AsxQuoteObservation {
  symbol: string;
  currency: 'AUD';
  exchange: 'ASX';
  source: 'YAHOO';
  sourceUrl: string;
  price: string;
  observedAt: string;
  retrievedAt: string;
  sessionDate: string;
  providerMarketState: string;
  freshness:
    | 'CURRENT'
    | 'STALE'
    | 'SESSION_CLOSE_UNVERIFIED'
    | 'MARKET_TRANSITION'
    | 'CALENDAR_UNAVAILABLE';
  calendarVersion: 'asx-cash-2026-2027-v1';
}

export interface KrakenQuoteObservation {
  symbol: string;
  currency: 'AUD' | 'USD';
  exchange: 'KRAKEN';
  source: 'KRAKEN';
  sourceUrl: string;
  price: string;
  observedAt: string;
  retrievedAt: string;
  freshness: 'CURRENT' | 'STALE';
}

export interface ValuationFxObservation {
  currency: string;
  source: 'RBA';
  sourceUrl: string;
  observationDate: string;
  retrievedAt: string;
  foreignUnitsPerAud: string;
  rateToAud: string;
  ageBusinessDays: number | null;
  freshness: 'CURRENT' | 'STALE' | 'CALENDAR_UNAVAILABLE';
  calendarVersion: 'rba-nsw-2026-2027-v1';
}

export interface AccountValuationCash {
  currency: string;
  endingAmount: string;
  fxRateToAud: string | null;
  fxSource: 'IDENTITY' | 'RBA' | 'FMP_FALLBACK' | 'YAHOO_FALLBACK' | null;
  valueAud: string | null;
  fxObservation: ValuationFxObservation | null;
}

export interface AccountValuation {
  accountId: string;
  reportingCurrency: 'AUD';
  valuationDate: string;
  checkedAt: string;
  methodologyVersion: 'aud-live-account-valuation-v1';
  completeness: 'COMPLETE' | 'INCOMPLETE';
  holdings: AccountValuationHolding[];
  cash: AccountValuationCash[];
  totalHoldingsAud: string | null;
  totalCashAud: string | null;
  totalValueAud: string | null;
  issues: AccountValuationIssue[];
  sourceFingerprint: string;
}

export interface DraftCashEvidenceComparison {
  matchesReplay: boolean;
  variances: {
    currency: string;
    expectedAmount: string;
    statementAmount: string;
    difference: string;
  }[];
  decisions: DraftCashEvidenceInput['decisions'];
}

export interface DraftCashEvidenceRecord {
  id: string;
  asOfDate: string;
  source: string;
  reference: string;
  attested: boolean;
  recordedAt: string;
  statementBalances: DraftCashEvidenceInput['cashBalances'];
  decisions: DraftCashEvidenceInput['decisions'];
  currentComparison: DraftCashEvidenceComparison;
  fundedAtEvidenceDate: boolean;
}

export interface DraftSaleCorrectionInput {
  idempotencyKey: string;
  expectedRevisionId: string;
  expectedSourceFingerprint: string;
  reason: string;
  effectiveDate: string;
  sequence: number;
  price: string;
  fees: string;
}

export interface DraftAcquisitionCorrectionInput extends DraftSaleCorrectionInput {
  quantity: string;
}

export interface DraftExecutionSnapshot {
  transactionId: string;
  positionId: string;
  date: string;
  quantity: string;
  price: string;
  totalValue: string;
  fees: string;
  currency: string;
}

export interface DraftExecutionAudit {
  kind?: 'BUY';
  number: number;
  previousFingerprint: string;
  nextFingerprint: string;
  input: DraftSaleCorrectionInput | DraftAcquisitionCorrectionInput;
  before: DraftExecutionSnapshot;
  after: DraftExecutionSnapshot;
}

export interface DraftOpeningReconciliation {
  mode: 'RECONCILIATION_ONLY';
  state: 'DRAFT';
  accountingActive: false;
  activationReady: false;
  statementId: string;
  accountId: string;
  openingDate: string;
  asOfDate: string;
  source: {
    reviewedAsOfDate: string;
    savedFingerprint: string;
    acceptedFingerprint: string;
    correctionCount: number;
    currentFingerprint: string;
    changed: boolean;
  };
  cash: DraftCashReplay & { verification: 'UNVERIFIED' };
  cashImportExecutions: DraftImportedExecution[];
  cashManualExecutions: {
    transactionId: string;
    positionId: string;
    kind: string;
    quantity: string;
    effectiveDate: string;
    currency: string;
    grossValue: string;
    fee: string;
    price: string;
    occurredAt: string;
    stageable: boolean;
    reason:
      | 'ALREADY_LINKED'
      | 'ON_OR_BEFORE_BOUNDARY'
      | 'AFTER_OBSERVATION_DATE'
      | 'STALE_OPENING_SOURCE'
      | 'ACCOUNT_NOT_ELIGIBLE'
      | 'INCOMPATIBLE_OPENING_SALE'
      | 'UNSUPPORTED_EXECUTION'
      | null;
    operationId: string | null;
  }[];
  cashOperations: {
    operationId: string;
    currentRevisionId: string;
    idempotencyKey: string;
    kind: 'BUY' | 'SELL' | 'DEPOSIT' | 'WITHDRAWAL';
    effectiveDate: string;
    sequence: number;
    sourceOrigin: 'MANUAL' | 'IMPORT';
    sourceReference: string;
    cash: { currency: string; amount: string } | null;
    revisions: {
      revisionId: string;
      reason: string;
      replacement: boolean;
      executionAudit: DraftExecutionAudit | null;
    }[];
    status: 'EFFECTIVE' | 'CORRECTED' | 'REVERSED';
  }[];
  cashEvidence: DraftCashEvidenceRecord[];
  inventory: {
    positionId: string;
    openingParcelKey: string | null;
    openingQuantity: string | null;
    liveOpeningQuantity: string | null;
    openingDifference: string | null;
    proposedRemaining: string | null;
    liveExpectedRemaining: string | null;
    liveRecordedRemaining: string | null;
    scenarioDifference: string | null;
  }[];
  proposedParcels: {
    parcelKey: string;
    assetId: string | null;
    positionId?: string;
    symbol?: string;
    currency: string;
    acquired: string;
    remaining: string;
  }[];
  tradeSources: {
    transactionId: string;
    positionId: string;
    kind: string;
    effectiveDate: string;
    quantity: string;
    operationId: string | null;
    linkage: 'LINKED' | 'UNLINKED' | 'REVERSED';
    potentialOverlapOperationIds: string[];
  }[];
  excludedLinkedSources: {
    transactionId: string;
    operationId: string;
    reason:
      | 'MISSING_SOURCE'
      | 'ON_OR_BEFORE_BOUNDARY'
      | 'AFTER_OBSERVATION_DATE';
  }[];
  previewIssues: OpeningPreview['issues'];
  confirmationReview: {
    eligible: boolean;
    blockers: string[];
    excludedDraftActivity: {
      statementId: string;
      version: number;
      operationCount: number;
    }[];
  };
  reviewReasons: string[];
}

export interface DraftCashEvidencePreview {
  asOfDate: string;
  replay: DraftCashReplay;
  comparison: DraftCashEvidenceComparison;
}

export interface DraftCashEvidenceResult {
  evidenceId: string;
  created: boolean;
  replay: DraftCashReplay;
  comparison: DraftCashEvidenceComparison;
}

/** Persistence mirror; these records are inactive and never represent spendable cash. */
export interface AccountOpeningStatement {
  id: string;
  accountId: string;
  version: number;
  openingDate: string;
  timezone: string;
  state: string;
  sourceFingerprint: string;
  inputHash: string;
  previewSnapshot: unknown;
  createdAt: string;
}

export interface DraftCashEvidence {
  id: string;
  statementId: string;
  idempotencyKey: string;
  payloadHash: string;
  asOfDate: string;
  source: string;
  reference: string;
  attested: boolean;
  recordedAt: string;
}

export interface DraftCashEvidenceBalance {
  id: string;
  evidenceId: string;
  currency: string;
  amount: string;
}

export interface DraftCashEvidenceDecision {
  id: string;
  evidenceId: string;
  currency: string;
  reason: DraftCashEvidenceReason;
  note: string;
  recordedAt: string;
}

export interface OpeningCashBalance {
  id: string;
  statementId: string;
  currency: string;
  amount: string;
}

export interface DraftCashOperation {
  id: string;
  statementId: string;
  state: string;
  methodology: string;
  idempotencyKey: string;
  payloadHash: string;
  kind: string;
  effectiveDate: string;
  sequence: string;
  sourceOrigin: string;
  sourceReference: string;
  command: unknown;
  recordedAt: string;
}

export interface DraftCashPosting {
  id: string;
  operationId: string;
  legIndex: number;
  currency: string;
  amount: string;
  role: string;
}

export interface DraftManualTrade {
  id: string;
  operationId: string;
  parcelKey: string;
  assetId: string;
  symbol: string;
  currency: string;
  quantity: string;
  price: string;
  fees: string;
  requestHash: string;
  request: unknown;
}

export interface DraftCashRevision {
  id: string;
  statementId: string;
  operationId: string;
  revisionNumber: number;
  previousRevisionId: string | null;
  idempotencyKey: string;
  payloadHash: string;
  reason: string;
  request: unknown;
  recordedAt: string;
}

export interface DraftCashRevisionPosting {
  id: string;
  revisionId: string;
  legIndex: number;
  phase: string;
  currency: string;
  amount: string;
  role: string;
}

export interface DraftOperationTradeLink {
  id: string;
  statementId: string;
  operationId: string;
  transactionId: string;
}

export interface OpeningParcelBalance {
  id: string;
  statementId: string;
  positionId: string;
  symbol: string;
  currency: string;
  quantity: string;
}

export interface OpeningPreview {
  accountId: string;
  openingDate: string;
  timezone: 'Australia/Sydney';
  boundary: 'END_OF_DAY';
  asOfDate: string;
  mode: 'PREVIEW_ONLY';
  sourceFingerprint: string;
  parcels: {
    positionId: string;
    symbol: string;
    currency: string;
    openingQuantity: string;
    expectedCurrentQuantity: string;
    recordedCurrentQuantity: string;
  }[];
  cashBalances: {
    currency: string;
    openingAmount: string;
    tradeOnlyEndingAmount: string;
    minimumTradeOnlyAmount: string;
  }[];
  issues: {
    code: string;
    severity: 'BLOCKING' | 'WARNING';
    message: string;
    sourceId: string | null;
  }[];
  counts: {
    parcels: number;
    postBoundaryTrades: number;
    blockingIssues: number;
  };
}
