export class ModeleController {
  constructor(app) {
    this.app = app;
    this.service = app.getService("modeles");
    this.cache = { modeles: null, lastUpdated: null };
  }

  async loadModeles(forceRefresh = false) {
    if (!forceRefresh && this.cache.modeles && this.isCacheValid())
      return this.cache.modeles;
    const items = await this.service.getModeles();
    this.cache.modeles = items;
    this.cache.lastUpdated = Date.now();
    return items;
  }

  async createModele(data) {
    await this.service.createModele(data);
    this.clearCache();
    this.app.services.notifications.show("Modèle créé avec succès", "success");
    this.app.eventBus.publish("modeles:updated");
  }

  async updateModele(id, data) {
    await this.service.updateModele(id, data);
    this.clearCache();
    this.app.services.notifications.show("Modèle mis à jour", "success");
    this.app.eventBus.publish("modeles:updated");
  }

  async deleteModele(id) {
    await this.service.softDeleteModele(id);
    this.clearCache();
    this.app.services.notifications.show("Modèle désactivé", "success");
    this.app.eventBus.publish("modeles:updated");
  }

  async restoreModele(id) {
    await this.service.restoreModele(id);
    this.clearCache();
    this.app.services.notifications.show("Modèle restauré", "success");
    this.app.eventBus.publish("modeles:updated");
  }

  async setActif(id, actif) {
    await this.service.setActif(id, actif);
    this.clearCache();
    this.app.services.notifications.show(
      actif ? "Modèle activé" : "Modèle désactivé",
      "success"
    );
    this.app.eventBus.publish("modeles:updated");
  }

  buildPreview(modelLike) {
    // modelLike: {structure_parts, separator, prefix_*}
    const sep = modelLike?.separator || "-";
    const parts = modelLike?.structure_parts?.length
      ? modelLike.structure_parts
      : ["Bloc", "Etage", "Chambre"];

    const sampleNumbers = {
      Bloc: "1",
      Etage: "2",
      Chambre: "08",
    };

    const prefixes = {
      Bloc: modelLike?.prefix_bloc || "",
      Etage: modelLike?.prefix_etage || "",
      Chambre: modelLike?.prefix_chambre || "",
    };

    const tokens = parts.map((p) =>
      `${prefixes[p] || ""}${sampleNumbers[p]}`.trim()
    );
    return tokens.join(sep);
  }

  clearCache() {
    this.cache.modeles = null;
  }
  isCacheValid() {
    return (
      this.cache.lastUpdated &&
      Date.now() - this.cache.lastUpdated < 5 * 60 * 1000
    );
  }
}
