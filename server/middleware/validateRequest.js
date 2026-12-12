
const validateRequest = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Request validation failed.",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }

    // Express 5: req.query is read-only.
    // Only update the request body.
    req.body = result.data.body ?? req.body;

    next();
  };
};

export default validateRequest;
