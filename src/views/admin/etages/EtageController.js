export class EtageController {
  constructor(app) {
    this.app = app;
    this.service = app.getService("etages");
    this.cache = { etages: null, lastUpdated: null };
  }

  async loadEtages(forceRefresh = false) {
    if (!forceRefresh && this.cache.etages && this.isCacheValid())
      return this.cache.etages;
    const etages = await this.service.getEtages();
    this.cache.etages = etages;
    this.cache.lastUpdated = Date.now();
    return etages;
  }

  async createEtage(data) {
    await this.service.createEtage(data);
    this.clearCache();
    this.app.services.notifications.show("Étage créé avec succès", "success");
    this.app.eventBus.publish("etages:updated");
  }

  async updateEtage(id, data) {
    await this.service.updateEtage(id, data);
    this.clearCache();
    this.app.services.notifications.show("Étage mis à jour", "success");
    this.app.eventBus.publish("etages:updated");
  }

  async deleteEtage(id) {
    await this.service.softDeleteEtage(id);
    this.clearCache();
    this.app.services.notifications.show("Étage désactivé", "success");
    this.app.eventBus.publish("etages:updated");
  }

  async restoreEtage(id) {
    await this.service.restoreEtage(id);
    this.clearCache();
    this.app.services.notifications.show("Étage restauré", "success");
    this.app.eventBus.publish("etages:updated");
  }

  clearCache() {
    this.cache.etages = null;
  }

  isCacheValid() {
    return (
      this.cache.lastUpdated &&
      Date.now() - this.cache.lastUpdated < 5 * 60 * 1000
    );
  }
}
