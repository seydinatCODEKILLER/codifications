export class AdminController {
  constructor(app) {
    this.app = app;
    this.service = app.getService("admins");
    this.cache = {
      agents: null,
      lastUpdated: null,
    };
  }

  async getDashboardStatsAgents() {
    try {
      const rawStats = await this.service.getAllAgents();
      return rawStats.length;
    } catch (error) {
      console.error("AdminController > getDashboardStats failed:", error);
      throw error;
    }
  }

  async getDashboardStatsEtudiants() {
    try {
      const rawStats = await this.service.getAllEtudiants();
      return rawStats.length;
    } catch (error) {
      console.error("AdminController > getDashboardStats failed:", error);
      throw error;
    }
  }

  async getDashboardStatsChambres() {
    try {
      const rawStats = await this.service.getAllChambres();
      return rawStats.length;
    } catch (error) {
      console.error("AdminController > getDashboardStats failed:", error);
      throw error;
    }
  }

  async loadAgents(forceRefresh = false) {
    try {
      if (!forceRefresh && this.cache.agents && this.isCacheValid()) {
        return this.cache.agents;
      }

      const agents = await this.service.getAllAgents();
      console.log("AdminController > loadAgents:", agents);
      
      this.cache.agents = agents;
      this.cache.lastUpdated = Date.now();
      return agents;
    } catch (error) {
      this.app.services.notifications.show(
        "Impossible de charger les agents",
        "error"
      );
      throw error;
    }
  }

  async createAgent(formData) {
    try {
      const result = await this.service.createAgent(formData);
      this.clearCache();
      this.app.eventBus.publish("boutiquiers:updated");
      this.app.services.notifications.show("Boutiquier créé avec succès", "success");
      return result;
    } catch (error) {
      this.app.services.notifications.show(
        error.message || "Erreur lors de la création",
        "error"
      );
      throw error;
    }
  }

  async updateAgent(id, data) {
    try {
      const result = await this.service.updateAgent(id, data);
      this.clearCache();
      this.app.eventBus.publish("boutiquiers:updated");
      this.app.services.notifications.show("Boutiquier mis à jour avec succès", "success");
      return result;
    } catch (error) {
      this.app.services.notifications.show(
        error.message || "Erreur lors de la mise à jour",
        "error"
      );
      throw error;
    }
  }

  async deleteAgent(id) {
    try {
      await this.service.softDeleteAgent(id);
      this.clearCache();
      this.app.eventBus.publish("boutiquiers:updated");
    } catch (error) {
      this.app.services.notifications.show(
        error.message || "Erreur lors de la désactivation",
        "error"
      );
      throw error;
    }
  }

  async restoreAgent(id) {
    try {
      await this.service.restoreAgent(id);
      this.clearCache();
      this.app.eventBus.publish("boutiquiers:updated");
    } catch (error) {
      this.app.services.notifications.show(
        error.message || "Erreur lors de la restauration",
        "error"
      );
      throw error;
    }
  }

  clearCache() {
    this.cache.agents = null;
  }

  isCacheValid() {
    return (
      this.cache.lastUpdated &&
      Date.now() - this.cache.lastUpdated < 5 * 60 * 1000
    );
  }

}
