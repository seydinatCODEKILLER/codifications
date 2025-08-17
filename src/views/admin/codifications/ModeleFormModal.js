import { AbstractModeleModal } from "./AbstractModeleModal.js";

export class ModeleFormModal extends AbstractModeleModal {
  constructor(app) {
    super(app, { title: "Créer un modèle de codification" });
  }
  getSubmitButtonText() {
    return "Enregistrer";
  }
  async processFormData(formData) {
    await this.controller.createModele(formData);
    this.app.eventBus.publish("modeles:updated");
  }
}
