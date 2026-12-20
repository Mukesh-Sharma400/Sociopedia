/* Passes the errors of an async handler on to the error handler */
export const handler = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

/* Throw this to answer with a status and a message for the user */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
