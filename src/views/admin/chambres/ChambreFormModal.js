import { AbstractChambreModal } from "./AbstractChambreModal.js";

export class ChambreFormModal extends AbstractChambreModal {
  constructor(app) {
    super(app, { title: "Ajouter une chambre" });
  }

  getSubmitButtonText() {
    return "Enregistrer";
  }

  async processFormData(formData) {
    await this.controller.createChambre(formData);
    this.app.eventBus.publish("chambres:updated");
  }
}
