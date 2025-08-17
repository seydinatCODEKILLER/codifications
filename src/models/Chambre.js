export class Chambre {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.code = data.code || "";
    this.numero = data.numero || "";
    this.capacite = data.capacite || 0;
    this.statut = data.statut || "libre"; // libre | occuper
    this.id_etage = data.id_etage || "";
    this.deleted = data.deleted || false;
  }

  generateId() {
    return (
      "chambre_" +
      Date.now().toString(36) +
      Math.random().toString(36).substr(2, 5)
    );
  }

  toJSON() {
    return {
      id: this.id,
      code: this.code,
      numero: this.numero,
      capacite: this.capacite,
      statut: this.statut,
      id_etage: this.id_etage,
      deleted: Boolean(this.deleted),
    };
  }
}
