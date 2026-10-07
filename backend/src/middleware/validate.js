export const validate = (schema, src = 'body') => (req, res, next) => {
    const result = schema.safeParse(req[src]);

    if(!result.success) return res.status(400).json({message: 'Validation échouée', erros: result.error.flatten().fieldErrors});
    req.data = result.data;
    next();
};