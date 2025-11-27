export const formatValidationErrors = (errors) => {
    if (!errors || !errors.issues) return "Validation Failed";

    if(Array.isArray(errors.issues)) return errors.issues;    

    return errors.map(err => ({
        field: err.path.join('.'),
        message: err.message,
    }));
}