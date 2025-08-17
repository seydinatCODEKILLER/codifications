import { AbstractEtageModal } from "./AbstractEtageModal.js";

export class EtageEditModal extends AbstractEtageModal {
  constructor(app, etage) {
    super(app, { title: "Modifier l'étage", etage });
    this.etage = etage;
  }

  initForm() {
    if (!this.etage) return;

    this.form.querySelector('[name="code_etage"]').value =
      this.etage.code_etage || "";
    this.form.querySelector('[name="nom_etage"]').value =
      this.etage.nom_etage || "";
    this.form.querySelector('[name="description"]').value =
      this.etage.description || "";

    // Sélectionner le bon bloc après que les options soient chargées
    if (this.etage.id_bloc) {
      const select = this.form.querySelector('[name="id_bloc"]');
      select.value = this.etage.id_bloc;
    }
  }

  getSubmitButtonText() {
    return "Mettre à jour";
  }

  async processFormData(formData) {
    await this.controller.updateEtage(this.etage.id, formData);
  }
}
