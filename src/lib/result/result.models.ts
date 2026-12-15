export type Ok<T> = { ok: true, value: T }
export type Fail<E> = { ok: false, error: E }

// E is the module's own error union, e.g. Result<User, "not_found" | "email_taken">
export type Result<T, E = string> = Ok<T> | Fail<E>
