/** Extract user-facing message from axios-style API errors (matches web `error.response.data.error`). */
export function parseApiError(e: unknown, fallback: string): string {
  const err = e as { response?: { data?: { error?: { message?: string; details?: { msg?: string }[] }; message?: string } } };
  const errorData = err?.response?.data?.error;
  let message = errorData?.message ?? err?.response?.data?.message ?? fallback;
  const details = errorData?.details;
  if (Array.isArray(details) && details.length > 0 && details[0]?.msg) {
    message = details[0].msg;
  }
  return message;
}
