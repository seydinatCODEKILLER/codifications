import { AbstractChambreModal } from "./AbstractChambreModal.js";

export class ChambreEditModal extends AbstractChambreModal {
  constructor(app, chambre) {
    super(app, { title: "Modifier la chambre", chambre });
    this.chambre = chambre;
  }

  initForm() {
    if (!this.chambre) return;
    this.form.querySelector('[name="code"]').value = this.chambre.code || "";
    this.form.querySelector('[name="numero"]').value =
      this.chambre.numero || "";
    this.form.querySelector('[name="capacite"]').value =
      this.chambre.capacite || "";
    this.form.querySelector('[name="statut"]').value =
      this.chambre.statut || "libre";
    if (this.chambre.id_etage) {
      const select = this.form.querySelector('[name="id_etage"]');
      select.value = this.chambre.id_etage;
    }
  }

  getSubmitButtonText() {
    return "Mettre à jour";
  }

  async processFormData(formData) {
    await this.controller.updateChambre(this.chambre.id, formData);
  }
}
