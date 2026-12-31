/**
 * Form checks for login, sign-up and password reset. They mirror the API's rules
 * (server/app/schemas/auth.py), so most mistakes show before a request is sent.
 * The API still validates everything.
 */

export const NAME_MAX = 50;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 15;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailError(email: string): string | undefined {
  if (!email.trim()) return "Enter your email";
  if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address";
}

export function validateLogin(values: { email: string; password: string }) {
  const errors: FieldErrors<"email" | "password"> = {};
  const email = emailError(values.email);
  if (email) errors.email = email;
  if (!values.password) errors.password = "Enter your password";
  return errors;
}

export function validateSignup(values: { name: string; email: string; password: string }) {
  const errors: FieldErrors<"name" | "email" | "password"> = {};
  const name = values.name.trim();
  if (!name) errors.name = "Enter your name";
  else if (name.length > NAME_MAX) errors.name = `Use at most ${NAME_MAX} characters`;

  const email = emailError(values.email);
  if (email) errors.email = email;

  if (values.password.length < PASSWORD_MIN || values.password.length > PASSWORD_MAX) {
    errors.password = `Use ${PASSWORD_MIN}–${PASSWORD_MAX} characters`;
  }
  return errors;
}

export function validateForgotPassword(values: { email: string }) {
  const errors: FieldErrors<"email"> = {};
  const email = emailError(values.email);
  if (email) errors.email = email;
  return errors;
}

export function validateResetPassword(values: { password: string; confirm: string }) {
  const errors: FieldErrors<"password" | "confirm"> = {};
  if (values.password.length < PASSWORD_MIN || values.password.length > PASSWORD_MAX) {
    errors.password = `Use ${PASSWORD_MIN}–${PASSWORD_MAX} characters`;
  }
  if (!values.confirm) errors.confirm = "Enter the new password again";
  else if (values.confirm !== values.password) errors.confirm = "The passwords don't match";
  return errors;
}
