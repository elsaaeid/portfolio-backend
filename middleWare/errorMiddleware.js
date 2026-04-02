const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode ? res.statusCode : 500;

  const isDatabaseError =
    err.name === "MongoServerSelectionError" ||
    err.name === "MongooseServerSelectionError" ||
    err.name === "MongoNetworkError" ||
    err.name === "MongoNotConnectedError" ||
    /Mongo|Mongoose/i.test(err.message || "");

  if (req?.app && (isDatabaseError || statusCode >= 500)) {
    req.app.locals.maintenanceMode = true;
  }

  if (req?.app?.locals?.maintenanceMode) {
    if (req.path && req.path.startsWith("/api/")) {
      return res.status(503).json({
        maintenance: true,
        message: "Service temporarily under maintenance",
      });
    }

    return res.status(503).send("Service temporarily under maintenance");
  }

  res.status(statusCode);

  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === "development" ? err.stack : null,
  });
};

module.exports = errorHandler;
