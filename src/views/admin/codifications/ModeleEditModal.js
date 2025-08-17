import { AbstractModeleModal } from "./AbstractModeleModal.js";

export class ModeleEditModal extends AbstractModeleModal {
  constructor(app, modele) {
    super(app, { title: "Modifier le modèle", modele });
    this.modele = modele;
  }
  getSubmitButtonText() {
    return "Mettre à jour";
  }
  async processFormData(formData) {
    await this.controller.updateModele(this.modele.id, formData);
  }
}
