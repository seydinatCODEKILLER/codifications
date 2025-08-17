import { AbstractService } from "../AbstractService.js";
import { Boutiquier } from "../../models/Boutiquer.js";


export class AdminService extends AbstractService {
  constructor(app) {
    super(app);
  }

  async getAllAgents() {
    const users = await this.api.get("/utilisateurs");
    const agent = users.filter((u) => u.role === "agent");
    return agent;
  }

  async getAllEtudiants() {
    const users = await this.api.get("/utilisateurs");
    const etudiant = users.filter((u) => u.role === "etudiant");
    return etudiant;
  }

  async getAllChambres() {
    const chambres = await this.api.get("/chambres");
    return chambres;
  }

  async emailExists(email) {
    const users = await this.api.get("/utilisateurs");
    return users.some((u) => u.email?.toLowerCase() === email.toLowerCase());
  }

  async phoneExists(telephone) {
    if (!telephone) return false;
    const users = await this.api.get("/utilisateurs");
    return users.some((u) => u.telephone === telephone);
  }

  async createAgent(data) {
    try {
          if (await this.emailExists(data.email)) {
            throw new Error("Cet email est déjà utilisé");
          }

          if (await this.phoneExists(data.telephone)) {
            throw new Error("Ce numéro est déjà utilisé");
          }

      const idUtilisateur = String(await this.generateId("/utilisateurs"));
      const idBoutiquier = String(await this.generateId("/agents"));

      const boutiquier = new Boutiquier({ ...data, id: idUtilisateur });
      const userData = boutiquier.toJSON();

      const [userResponse, _] = await Promise.all([
        this.api.post("/utilisateurs", {
          id: idUtilisateur,
          ...userData,
        }),
        this.api.post("/agents", {
          id: idBoutiquier,
          id_utilisateur: idUtilisateur,
        }),
      ]);

      return userResponse;
    } catch (error) {
      throw error;
    }
  }

  async updateAgent(id, data) {
    try {
      const userResponse = await this.api.patch(`/utilisateurs/${id}`, data);
      return userResponse;
    } catch (error) {
      throw error;
    }
  }

  async getAgent(id) {
    try {
      return await this.api.get(`/utilisateurs/${id}`);
    } catch (error) {
      throw error;
    }
  }

  async softDeleteAgent(id) {
    try {
      const response = await this.api.patch(`/utilisateurs/${id}`, {
        deleted: true,
      });
      return response;
    } catch (error) {
      throw error;
    }
  }

  async restoreAgent(id) {
    try {
      return await this.api.patch(`/utilisateurs/${id}`, {
        deleted: false,
      });
    } catch (error) {
      throw error;
    }
  }
}
