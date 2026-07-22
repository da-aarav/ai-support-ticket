import type { ApiErrorBody } from './types';
import type { FieldErrors } from './validation';

/** Map backend zod `details` onto form field names; fall back to form-level message. */
export function mapApiErrors(err: ApiErrorBody): {
  formError: string | null;
  fieldErrors: FieldErrors;
} {
  const fieldErrors: FieldErrors = {};
  if (err.details?.length) {
    for (const d of err.details) {
      const key = d.path || '_form';
      fieldErrors[key] = d.message;
    }
  }

  const hasFields = Object.keys(fieldErrors).some((k) => k !== '_form');
  return {
    formError: hasFields ? null : err.message || 'Request failed',
    fieldErrors,
  };
}

export function networkOrApiMessage(err: unknown): string {
  const apiErr = err as ApiErrorBody;
  if (apiErr?.status == null && apiErr?.message) {
    // Axios network failures often look like "Network Error"
    if (/network/i.test(apiErr.message)) {
      return 'Unable to reach the API. Check that the backend is running and VITE_API_BASE_URL is correct.';
    }
    return apiErr.message;
  }
  return apiErr?.message || 'Unexpected error';
}
