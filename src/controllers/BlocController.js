export class BlocController {
  constructor(app) {
    this.app = app;
    this.service = app.getService("blocs");

    this.cache = { blocs: null, lastUpdated: null };
  }

  async loadBlocs(forceRefresh = false) {
    if (!forceRefresh && this.cache.blocs && this.isCacheValid())
      return this.cache.blocs;

    const blocs = await this.service.getBlocs();
    this.cache.blocs = blocs;
    this.cache.lastUpdated = Date.now();
    return blocs;
  }

  async createBloc(data) {
    await this.service.createBloc(data);
    this.clearCache();
    this.app.services.notifications.show("Bloc créé avec succès", "success");
    this.app.eventBus.publish("blocs:updated");
  }

  async updateBloc(id, data) {
    await this.service.updateBloc(id, data);
    this.clearCache();
    this.app.services.notifications.show("Bloc mis à jour", "success");
    this.app.eventBus.publish("blocs:updated");
  }

  async deleteBloc(id) {
    await this.service.softDeleteBloc(id);
    this.clearCache();
    this.app.services.notifications.show("Bloc désactivé", "success");
    this.app.eventBus.publish("blocs:updated");
  }

  async restoreBloc(id) {
    await this.service.restoreBloc(id);
    this.clearCache();
    this.app.services.notifications.show("Bloc restauré", "success");
    this.app.eventBus.publish("blocs:updated");
  }

  clearCache() {
    this.cache.blocs = null;
  }

  isCacheValid() {
    return (
      this.cache.lastUpdated &&
      Date.now() - this.cache.lastUpdated < 5 * 60 * 1000
    );
  }
}
