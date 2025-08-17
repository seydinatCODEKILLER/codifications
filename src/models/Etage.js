export class Etage {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.code_etage = data.code_etage || "";
    this.nom_etage = data.nom_etage || "";
    this.id_bloc = data.id_bloc || ""; // 🔥 ajouté
    this.description = data.description || "";
    this.deleted = data.deleted || false;
  }

  generateId() {
    return (
      "etage_" +
      Date.now().toString(36) +
      Math.random().toString(36).substr(2, 5)
    );
  }

  toJSON() {
    return {
      id: this.id,
      code_etage: this.code_etage,
      nom_etage: this.nom_etage,
      id_bloc: this.id_bloc, // 🔥 ajouté
      description: this.description,
      deleted: Boolean(this.deleted),
    };
  }
}
