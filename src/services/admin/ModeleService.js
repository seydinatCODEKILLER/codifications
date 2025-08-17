import { AbstractService } from "../AbstractService.js";
import { ModeleCodification } from "../../models/ModeleCodification.js";

export class ModeleService extends AbstractService {
  constructor(app) {
    super(app);
  }

  async getModeles() {
    return await this.api.get("/modeles-codification");
  }

  async createModele(data) {
    const id = String(await this.generateId("/modeles-codification"));
    const modele = new ModeleCodification({ ...data, id });
    return await this.api.post("/modeles-codification", modele.toJSON());
  }

  async nameExists(v) {
    const items = await this.api.get("/modeles-codification");
    return items.some(
      (e) => e.nom_modele?.toLowerCase() === String(v).toLowerCase()
    );
  }

  async getActiveModele() {
    const modeles = await this.getModeles();
    const actif = modeles.find((m) => m.actif && !m.deleted);
    if (!actif) throw new Error("Aucun modèle de codification actif trouvé");
    return actif;
  }

  async updateModele(id, data) {
    return await this.api.patch(`/modeles-codification/${id}`, data);
  }

  async softDeleteModele(id) {
    return await this.api.patch(`/modeles-codification/${id}`, {
      deleted: true,
    });
  }

  async restoreModele(id) {
    return await this.api.patch(`/modeles-codification/${id}`, {
      deleted: false,
    });
  }

  async setActif(id, actif) {
    return await this.api.patch(`/modeles-codification/${id}`, {
      actif: !!actif,
    });
  }
}
