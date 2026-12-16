const yupResolver = (schema) => (values) => {
  try {
    schema.validateSync(values, { abortEarly: false });
    return {};
  } catch (err) {
    const errors = {};
    err.inner.forEach((error) => {
      if (error.path && !errors[error.path]) {
        errors[error.path] = error.message;
      }
    });
    return errors;
  }
};

export default yupResolver;
