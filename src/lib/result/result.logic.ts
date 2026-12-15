import type { Fail, Ok } from "./result.models"

export const ok = <T>(value: T): Ok<T> => ({ ok: true, value })

export const fail = <E>(error: E): Fail<E> => ({ ok: false, error })
