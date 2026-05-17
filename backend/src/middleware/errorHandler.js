// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, _req, res, _next) {
  console.error(err);
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: "Validation failed", details: err.errors });
  }
  res.status(500).json({ error: "Internal server error" });
};
