export class ModeleCodification {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.nom_modele = data.nom_modele || '';
    this.description = data.description || '';

    // structure
    this.structure_parts = Array.isArray(data.structure_parts) && data.structure_parts.length
      ? data.structure_parts
      : ["Bloc","Etage","Chambre"]; // default

    this.separator = data.separator || '-';

    // prefixes (optionnels)
    this.prefix_bloc = data.prefix_bloc || '';
    this.prefix_etage = data.prefix_etage || '';
    this.prefix_chambre = data.prefix_chambre || '';

    this.actif = Boolean(data.actif) || false;
    this.deleted = Boolean(data.deleted) || false;
  }

  generateId() {
    return (
      "modele_" +
      Date.now().toString(36) +
      Math.random().toString(36).substr(2, 5)
    );
  }

  toJSON() {
    return {
      id: this.id,
      nom_modele: this.nom_modele,
      description: this.description,
      structure_parts: this.structure_parts,
      separator: this.separator,
      prefix_bloc: this.prefix_bloc,
      prefix_etage: this.prefix_etage,
      prefix_chambre: this.prefix_chambre,
      actif: !!this.actif,
      deleted: !!this.deleted,
    };
  }
}