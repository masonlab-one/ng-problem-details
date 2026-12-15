/** Options for {@link applyProblemToForm}. */
export interface ApplyProblemOptions {
  /** The key the messages are set under in each control's `errors`. Default `server`. */
  readonly errorKey?: string;
  /** Mark each control that got an error as touched, so templates that wait for `touched` show it. Default true. */
  readonly markAsTouched?: boolean;
}
