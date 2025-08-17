import { AbstractEtageModal } from "./AbstractEtageModal.js";

export class EtageFormModal extends AbstractEtageModal {
  constructor(app) {
    super(app, { title: "Ajouter un étage" });
  }

  getSubmitButtonText() {
    return "Enregistrer";
  }

  async processFormData(formData) {
    await this.controller.createEtage(formData);
    this.app.eventBus.publish("etages:updated");
  }
}
