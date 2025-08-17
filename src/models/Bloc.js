export class Bloc {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.code_bloc = data.code_bloc || "";
    this.nom_bloc = data.nom_bloc || "";
    this.description = data.description || "";
    this.deleted = data.deleted || false;
  }

  generateId() {
    return (
      "bloc_" + // Préfixe spécifique pour les blocs
      Date.now().toString(36) +
      Math.random().toString(36).substr(2, 5)
    );
  }

  toJSON() {
    return {
      id: this.id,
      code_bloc: this.code_bloc,
      nom_bloc: this.nom_bloc,
      description: this.description,
      deleted: Boolean(this.deleted),
    };
  }
}
