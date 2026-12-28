// How the app says what is going on: loading, done, wrong, empty.

export type { AiLabelProps } from "../ai-label/ai-label";
export { AiLabel } from "../ai-label/ai-label";
export type { BadgeProps } from "../badge/badge";
export { Badge } from "../badge/badge";
export type { BannerProps, OfflineBannerProps } from "../banner/banner";
export { Banner, OfflineBanner } from "../banner/banner";
export type { EmptyStateKind, EmptyStateProps } from "../empty-state/empty-state";
export { EmptyState, Plate } from "../empty-state/empty-state";
export type {
  ErrorBoundaryFallbackProps,
  ErrorBoundaryProps,
} from "../error-boundary/error-boundary";
export { ErrorBoundary } from "../error-boundary/error-boundary";
export type { ErrorPageKind, ErrorPageProps } from "../error-page/error-page";
export { ErrorPage } from "../error-page/error-page";
export type { FreshnessProps, SyncState, SyncStatusProps } from "../freshness/freshness";
export { Freshness, SyncStatus } from "../freshness/freshness";
export type { InlineMessageProps, InlineMessageState } from "../inline-message/inline-message";
export { InlineMessage } from "../inline-message/inline-message";
export type { LoadingBarProps } from "../loading-bar/loading-bar";
export { LoadingBar } from "../loading-bar/loading-bar";
export type { LozengeProps } from "../lozenge/lozenge";
export { Lozenge, lozengeStyles } from "../lozenge/lozenge";
export type { Priority, PriorityIndicatorProps } from "../priority-indicator/priority-indicator";
export { PriorityIndicator } from "../priority-indicator/priority-indicator";
export type { ProgressBarProps } from "../progress-bar/progress-bar";
export { ProgressBar } from "../progress-bar/progress-bar";
export type { ConflictField, EditConflictProps } from "../record-presence/edit-conflict";
export { EditConflict, mergeEdits } from "../record-presence/edit-conflict";
export type { PresentPerson, RecordPresenceProps } from "../record-presence/record-presence";
export { RecordPresence } from "../record-presence/record-presence";
export type { ResultProps, ResultStatus } from "../result/result";
export { Result } from "../result/result";
export type { SectionMessageProps } from "../section-message/section-message";
export { SectionMessage } from "../section-message/section-message";
export type {
  SkeletonGroupProps,
  SkeletonProps,
  SkeletonTextProps,
} from "../skeleton/skeleton";
export { Skeleton, SkeletonCircle, SkeletonGroup, SkeletonText } from "../skeleton/skeleton";
export type { SpinnerProps } from "../spinner/spinner";
export { Spinner } from "../spinner/spinner";
export type { Status, StatusIndicatorProps } from "../status-indicator/status-indicator";
export { StatusIndicator } from "../status-indicator/status-indicator";
export type { TagColor, TagProps } from "../tag/tag";
export { Tag, tagColorFor } from "../tag/tag";
export type { BackgroundTask, TaskStatus, TaskTrayProps } from "../task-tray/task-tray";
export { TaskTray } from "../task-tray/task-tray";
export type {
  TaskToast,
  ToastAction,
  Toaster,
  ToastOptions,
  ToastProviderProps,
  ToastTone,
} from "../toast/toast";
export { createToaster, ToastProvider, useToast } from "../toast/toast";
