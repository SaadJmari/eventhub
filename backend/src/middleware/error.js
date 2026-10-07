export class HttpError extends Error {
    constructor(status, message) { super(message); this.status = status;}
}

export const notFound = (req, res) => res.status(404).json({message: "Route introuvable"});
export const errorHandler = (err, req, res, next) => {
    if(err.code === "23505") return res.status(409).json({message: "Valeur déja existante"});
    if(err.code === "22P02") return res.status(400).json({message: "identifiant invalide"});
    if(err.status) return res.status(err.status).json({message: err.message});
    console.error(err);
    res.status(500).json({message: "Erreur serveur"});
}