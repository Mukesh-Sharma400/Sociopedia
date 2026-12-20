import multer from "multer";
import mongoose from "mongoose";
import { discardUpload } from "./upload.js";

// The unused fourth parameter is how Express recognises an error handler.
export const errorHandler = async (err, req, res, next) => {
  await discardUpload(req);

  let status = err.status || 500;
  let message = err.message;
  if (err instanceof multer.MulterError) {
    status = 400;
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(" ");
  } else if (err instanceof mongoose.Error.CastError) {
    status = 404;
    message = "Not found";
  }

  if (status >= 500) {
    console.error(err);
    message = "Something went wrong. Please try again.";
  }
  res.status(status).json({ message });
};
