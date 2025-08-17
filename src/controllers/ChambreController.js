export class ChambreController {
  constructor(app) {
    this.app = app;
    this.service = app.getService("chambres");
    this.cache = { chambres: null, lastUpdated: null };
  }

  async loadChambres(forceRefresh = false) {
    if (!forceRefresh && this.cache.chambres && this.isCacheValid())
      return this.cache.chambres;
    const chambres = await this.service.getChambres();
    this.cache.chambres = chambres;
    this.cache.lastUpdated = Date.now();
    return chambres;
  }

  async createChambre(data) {
    await this.service.createChambre(data);
    this.clearCache();
    this.app.services.notifications.show("Chambre créée avec succès", "success");
    this.app.eventBus.publish("chambres:updated");
  }

  async updateChambre(id, data) {
    await this.service.updateChambre(id, data);
    this.clearCache();
    this.app.services.notifications.show("Chambre mise à jour", "success");
    this.app.eventBus.publish("chambres:updated");
  }

  async deleteChambre(id) {
    await this.service.softDeleteChambre(id);
    this.clearCache();
    this.app.services.notifications.show("Chambre désactivée", "success");
    this.app.eventBus.publish("chambres:updated");
  }

  async restoreChambre(id) {
    await this.service.restoreChambre(id);
    this.clearCache();
    this.app.services.notifications.show("Chambre restaurée", "success");
    this.app.eventBus.publish("chambres:updated");  
}

    isCacheValid() {
    const cacheDuration = 5 * 60 * 1000; // 5 minutes
    return (
      this.cache.lastUpdated &&
      Date.now() - this.cache.lastUpdated < cacheDuration
    );
    }
    clearCache() {
    this.cache.chambres = null;
    this.cache.lastUpdated = null;
    this.app.eventBus.publish("chambres:cacheCleared");
    }
}
