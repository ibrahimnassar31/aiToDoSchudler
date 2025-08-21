export const validate = (schema, source = 'body') => (req, res, next) => {
  const input =
    source === 'body'   ? req.body   :
    source === 'query'  ? req.query  :
    source === 'params' ? req.params :
    undefined;

  const result = schema.safeParse(input);
  if (!result.success) {
    return res.status(400).json({
      error: 'Validation error',
      details: result.error.format()
    });
  }

  if (source === 'body') {
    req.body = result.data; 
  } else {
    for (const k of Object.keys(input)) delete input[k];
    Object.assign(input, result.data);
  }

  next();
};
