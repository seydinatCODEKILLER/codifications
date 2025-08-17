import { AbstractService } from "../AbstractService.js";
import { Chambre } from "../../models/Chambre.js";

export class ChambreService extends AbstractService {
  constructor(app) {
    super(app);
    this.etageService = app.getService("etages");
  }

  async getChambres() {
    const chambres = await this.api.get("/chambres");
    const etages = await this.etageService.getEtages();
    
    return chambres.map(chambre => {
      const etage = etages.find(e => e.id === chambre.id_etage);
      return {
        ...chambre,
        nom_etage: etage ? etage.nom_etage : 'Inconnu',
        code_etage: etage ? etage.code_etage : 'N/A'
      };
    });
  }

  async createChambre(data) {
    const idChambre = String(await this.generateId("/chambres"));
    const chambre = new Chambre({ ...data, id: idChambre });
    return await this.api.post("/chambres", chambre.toJSON());
  }

  async codeExists(v) {
    const items = await this.api.get("/chambres");
    return items.some((c) => c.code?.toLowerCase() === v.toLowerCase());
  }

  async numeroExists(v) {
    const items = await this.api.get("/chambres");
    return items.some((c) => c.numero === v);
  }

  async updateChambre(id, data) {
    return await this.api.patch(`/chambres/${id}`, data);
  }

  async softDeleteChambre(id) {
    return await this.api.patch(`/chambres/${id}`, { deleted: true });
  }

  async restoreChambre(id) {
    return await this.api.patch(`/chambres/${id}`, { deleted: false });
  }
}
