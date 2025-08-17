import { AbstractService } from "../../../services/AbstractService.js";
import { Etage } from "../../../models/Etage.js";

export class EtageService extends AbstractService {
  constructor(app) {
    super(app);
  }

  async getEtages() {
    return await this.api.get("/etages");
  }

  async createEtage(data) {
    const idEtage = String(await this.generateId("/etages"));
    const etage = new Etage({ ...data, id: idEtage });
    return await this.api.post("/etages", etage.toJSON());
  }

  async codeExists(v) {
    const items = await this.api.get("/etages");
    return items.some((e) => e.code_etage?.toLowerCase() === v.toLowerCase());
  }

  async nameExists(v) {
    const items = await this.api.get("/etages");
    return items.some((e) => e.nom_etage?.toLowerCase() === v.toLowerCase());
  }

  async updateEtage(id, data) {
    return await this.api.patch(`/etages/${id}`, data);
  }

  async softDeleteEtage(id) {
    return await this.api.patch(`/etages/${id}`, { deleted: true });
  }

  async getById(id) {
    try {
      return await this.api.get(`/etages/${id}`);
    } catch (error) {
      throw error;
    }
  }

  async getBlocById(id) {
    try {
      return await this.api.get(`/blocs/${id}`);
    } catch (error) {
      throw error;
    }
  }

  async restoreEtage(id) {
    return await this.api.patch(`/etages/${id}`, { deleted: false });
  }
}
